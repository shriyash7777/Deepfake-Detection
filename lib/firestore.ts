import { db } from '@/lib/firebase'
import { FirebaseError } from 'firebase/app'
import {
  collection,
  addDoc,
  getDocs,
  getDoc,
  query,
  where,
  orderBy,
  deleteDoc,
  doc,
  Timestamp,
  updateDoc,
} from 'firebase/firestore'

const LOCAL_SCANS_KEY = 'deepfake-detector-local-scans'
const LOCAL_FINDINGS_KEY = 'deepfake-detector-local-findings'

export interface Scan {
  id?: string
  userId: string
  fileName: string
  fileSize: number
  uploadedAt: Timestamp
  analysisCompletedAt?: Timestamp
  overallRiskScore?: number
  status: 'pending' | 'analyzing' | 'completed' | 'failed'
}

export interface DetectionFinding {
  id?: string
  userId: string
  scanId: string
  detectionType: 'deepfake' | 'ai_generated' | 'metadata_anomaly' | 'cyber_threat'
  confidence: number
  severity: 'critical' | 'high' | 'medium' | 'low'
  description: string
  details: Record<string, any>
  createdAt: Timestamp
}

function isMissingIndexError(error: unknown) {
  return (
    error instanceof FirebaseError &&
    error.code === 'failed-precondition' &&
    error.message.toLowerCase().includes('index')
  )
}

function timestampMillis(value: Timestamp | undefined) {
  return value?.toMillis?.() ?? 0
}

function isLocalUser(userId: string) {
  return userId.startsWith('local_')
}

function canUseLocalStorage() {
  return typeof window !== 'undefined'
}

function getLocalItems<T>(key: string): T[] {
  if (!canUseLocalStorage()) return []

  try {
    return JSON.parse(localStorage.getItem(key) ?? '[]')
  } catch {
    return []
  }
}

function setLocalItems<T>(key: string, items: T[]) {
  if (!canUseLocalStorage()) return
  localStorage.setItem(key, JSON.stringify(items))
}

function serializeTimestamp(value: Timestamp | undefined) {
  return value?.toMillis?.() ?? Date.now()
}

function hydrateScan(scan: any): Scan & { id: string } {
  return {
    ...scan,
    uploadedAt: Timestamp.fromMillis(scan.uploadedAt),
    analysisCompletedAt: scan.analysisCompletedAt
      ? Timestamp.fromMillis(scan.analysisCompletedAt)
      : undefined,
  }
}

function hydrateFinding(finding: any): DetectionFinding & { id: string } {
  return {
    ...finding,
    createdAt: Timestamp.fromMillis(finding.createdAt),
  }
}

function saveLocalScan(scan: Omit<Scan, 'id'>) {
  const scans = getLocalItems<any>(LOCAL_SCANS_KEY)
  const id = crypto.randomUUID()

  scans.push({
    ...scan,
    id,
    uploadedAt: serializeTimestamp(scan.uploadedAt),
    analysisCompletedAt: scan.analysisCompletedAt
      ? serializeTimestamp(scan.analysisCompletedAt)
      : undefined,
  })
  setLocalItems(LOCAL_SCANS_KEY, scans)

  return id
}

function getLocalScan(scanId: string) {
  const scan = getLocalItems<any>(LOCAL_SCANS_KEY).find((item) => item.id === scanId)
  return scan ? hydrateScan(scan) : null
}

function saveLocalFinding(finding: Omit<DetectionFinding, 'id'>) {
  const findings = getLocalItems<any>(LOCAL_FINDINGS_KEY)
  const id = crypto.randomUUID()

  findings.push({
    ...finding,
    id,
    createdAt: serializeTimestamp(finding.createdAt),
  })
  setLocalItems(LOCAL_FINDINGS_KEY, findings)

  return id
}

// Scan operations
export async function createScan(scan: Omit<Scan, 'id'>) {
  if (isLocalUser(scan.userId)) {
    return saveLocalScan(scan)
  }

  const docRef = await addDoc(collection(db, 'scans'), scan)
  return docRef.id
}

export async function getUserScans(userId: string) {
  if (isLocalUser(userId)) {
    return getLocalItems<any>(LOCAL_SCANS_KEY)
      .filter((scan) => scan.userId === userId)
      .map(hydrateScan)
      .sort((a, b) => timestampMillis(b.uploadedAt) - timestampMillis(a.uploadedAt))
  }

  let querySnapshot

  try {
    const q = query(
      collection(db, 'scans'),
      where('userId', '==', userId),
      orderBy('uploadedAt', 'desc')
    )
    querySnapshot = await getDocs(q)
  } catch (error) {
    if (!isMissingIndexError(error)) {
      throw error
    }

    const fallbackQuery = query(collection(db, 'scans'), where('userId', '==', userId))
    querySnapshot = await getDocs(fallbackQuery)
  }

  return querySnapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  } as Scan & { id: string })).sort((a, b) => timestampMillis(b.uploadedAt) - timestampMillis(a.uploadedAt))
}

export async function getScan(scanId: string) {
  const localScan = getLocalScan(scanId)
  if (localScan) return localScan

  const docRef = doc(db, 'scans', scanId)
  const docSnap = await getDoc(docRef)
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() } as Scan & { id: string }
  }
  return null
}

export async function updateScanStatus(scanId: string, status: Scan['status'], riskScore?: number) {
  const localScan = getLocalScan(scanId)
  if (localScan) {
    const scans = getLocalItems<any>(LOCAL_SCANS_KEY).map((scan) =>
      scan.id === scanId
        ? {
            ...scan,
            status,
            analysisCompletedAt: Date.now(),
            ...(riskScore !== undefined ? { overallRiskScore: riskScore } : {}),
          }
        : scan
    )
    setLocalItems(LOCAL_SCANS_KEY, scans)
    return
  }

  const docRef = doc(db, 'scans', scanId)
  const updateData: any = {
    status,
    analysisCompletedAt: Timestamp.now(),
  }
  if (riskScore !== undefined) {
    updateData.overallRiskScore = riskScore
  }
  await updateDoc(docRef, updateData)
}

export async function deleteScan(scanId: string, userId: string) {
  if (isLocalUser(userId)) {
    setLocalItems(
      LOCAL_FINDINGS_KEY,
      getLocalItems<any>(LOCAL_FINDINGS_KEY).filter(
        (finding) => finding.scanId !== scanId || finding.userId !== userId
      )
    )
    setLocalItems(
      LOCAL_SCANS_KEY,
      getLocalItems<any>(LOCAL_SCANS_KEY).filter(
        (scan) => scan.id !== scanId || scan.userId !== userId
      )
    )
    return
  }

  await deleteDetectionFindings(scanId, userId)
  await deleteDoc(doc(db, 'scans', scanId))
}

// Detection findings operations
export async function createDetectionFinding(finding: Omit<DetectionFinding, 'id'>) {
  if (isLocalUser(finding.userId)) {
    return saveLocalFinding(finding)
  }

  const docRef = await addDoc(collection(db, 'detectionFindings'), finding)
  return docRef.id
}

export async function getScanFindings(scanId: string, userId: string) {
  if (isLocalUser(userId)) {
    return getLocalItems<any>(LOCAL_FINDINGS_KEY)
      .filter((finding) => finding.scanId === scanId && finding.userId === userId)
      .map(hydrateFinding)
      .sort((a, b) => timestampMillis(b.createdAt) - timestampMillis(a.createdAt))
  }

  let querySnapshot

  try {
    const q = query(
      collection(db, 'detectionFindings'),
      where('scanId', '==', scanId),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    )
    querySnapshot = await getDocs(q)
  } catch (error) {
    if (!isMissingIndexError(error)) {
      throw error
    }

    const fallbackQuery = query(
      collection(db, 'detectionFindings'),
      where('scanId', '==', scanId),
      where('userId', '==', userId)
    )
    querySnapshot = await getDocs(fallbackQuery)
  }

  return querySnapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  } as DetectionFinding & { id: string })).sort((a, b) => timestampMillis(b.createdAt) - timestampMillis(a.createdAt))
}

export async function deleteDetectionFindings(scanId: string, userId: string) {
  const findings = await getScanFindings(scanId, userId)
  for (const finding of findings) {
    if (finding.id) {
      await deleteDoc(doc(db, 'detectionFindings', finding.id))
    }
  }
}
