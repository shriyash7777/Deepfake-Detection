'use client'

import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createDetectionFinding, createScan, updateScanStatus } from '@/lib/firestore'
import { useAuth } from '@/lib/auth-context'
import { Timestamp } from 'firebase/firestore'
import type { DetectionResult } from '@/lib/detection-logic'
import { motion } from 'framer-motion'
import { AlertTriangle, FileImage, ScanLine, ShieldCheck, UploadCloud } from 'lucide-react'

export function FileUpload() {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isDragActive, setIsDragActive] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { user } = useAuth()
  const router = useRouter()

  const handleFile = async (file: File) => {
    if (!user) {
      setError('Please sign in to upload files')
      return
    }

    // Validate file type
    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
    if (!validTypes.includes(file.type)) {
      setError('Only image files are supported (JPG, PNG, WebP, GIF)')
      return
    }

    // Validate file size
    const maxSize = 50 * 1024 * 1024
    if (file.size > maxSize) {
      setError('File must be smaller than 50MB')
      return
    }

    setLoading(true)
    setError('')

    try {
      // Create scan record in Firestore
      const scanId = await createScan({
        userId: user.uid,
        fileName: file.name,
        fileSize: file.size,
        uploadedAt: Timestamp.now(),
        status: 'analyzing',
      })

      // Upload file to API
      const formData = new FormData()
      formData.append('file', file)

      const uploadResponse = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })

      if (!uploadResponse.ok) {
        throw new Error('Upload failed')
      }

      const uploadData = await uploadResponse.json()

      // Send for analysis
      const analysisResponse = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileBuffer: uploadData.buffer,
          fileName: file.name,
          fileSize: file.size,
          userId: user.uid,
          scanId,
        }),
      })

      if (!analysisResponse.ok) {
        throw new Error('Analysis failed')
      }

      const analysisData = await analysisResponse.json()
      const findings: DetectionResult[] = Array.isArray(analysisData.findings)
        ? analysisData.findings
        : []

      await Promise.all(
        findings.map((finding) =>
          createDetectionFinding({
            userId: user.uid,
            scanId,
            detectionType: finding.type,
            confidence: finding.confidence,
            severity: finding.severity,
            description: finding.description,
            details: finding.details ?? {},
            createdAt: Timestamp.now(),
          })
        )
      )

      await updateScanStatus(scanId, 'completed', analysisData.overallRiskScore ?? 0)

      // Redirect to results page
      router.push(`/results/${scanId}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
      console.error('Upload error:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragActive(e.type === 'dragenter' || e.type === 'dragover')
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0])
    }
  }

  return (
    <div className="w-full">
      {error && (
        <div className="mb-4 flex items-start gap-2 rounded-lg border border-red-400/30 bg-red-500/15 p-3 text-sm text-red-100">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          {error}
        </div>
      )}

      <motion.div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        whileHover={{ scale: loading ? 1 : 1.01 }}
        className={`relative overflow-hidden rounded-lg border border-dashed p-8 text-center transition sm:p-10 ${
          isDragActive
            ? 'border-cyan-300 bg-cyan-400/10'
            : 'border-blue-300/30 bg-slate-950/45 hover:border-cyan-300/60 hover:bg-white/[0.07]'
        } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        <div className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/70 to-transparent" />
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={(e) => e.target.files && handleFile(e.target.files[0])}
          disabled={loading}
          className="hidden"
        />

        {loading ? (
          <div className="space-y-4">
            <ScanLine className="mx-auto size-12 animate-pulse text-cyan-300" />
            <div>
              <p className="font-semibold text-white">Analyzing image integrity...</p>
              <p className="mt-1 text-sm text-slate-400">Running deepfake, AI-generation, metadata, and threat checks.</p>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="mx-auto flex size-16 items-center justify-center rounded-lg bg-blue-500/15 text-blue-200 ring-1 ring-blue-300/30">
              <UploadCloud className="size-8" />
            </div>
            <div>
              <p className="text-xl font-semibold text-white">Drop an image to start a secure scan</p>
              <p className="mt-2 text-sm text-slate-400">JPG, PNG, WebP, or GIF up to 50MB. Analysis begins immediately.</p>
            </div>
            <div className="flex flex-wrap justify-center gap-2 text-xs text-slate-300">
              <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-3 py-1">
                <FileImage className="size-3.5" />
                Image authenticity
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-3 py-1">
                <ShieldCheck className="size-3.5" />
                Threat inspection
              </span>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  )
}
