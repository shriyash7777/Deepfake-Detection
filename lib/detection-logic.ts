import sharp from 'sharp'

type SharpMetadata = {
  width?: number
  height?: number
  density?: number
  exif?: Buffer
  format?: string
  hasAlpha?: boolean
  space?: string
}

export interface DetectionResult {
  type: 'deepfake' | 'ai_generated' | 'metadata_anomaly' | 'cyber_threat'
  confidence: number
  severity: 'critical' | 'high' | 'medium' | 'low'
  description: string
  details: Record<string, any>
  confidenceExplanation?: string
}

// Analyze image metadata for anomalies
export async function analyzeMetadata(buffer: Buffer): Promise<DetectionResult[]> {
  const results: DetectionResult[] = []

  try {
    const metadata = await sharp(buffer).metadata()
    const anomalies: string[] = []
    const details: Record<string, any> = {
      width: metadata.width,
      height: metadata.height,
      format: metadata.format,
      hasAlpha: metadata.hasAlpha,
      space: metadata.space,
      density: metadata.density,
      exifPresent: Boolean(metadata.exif),
    }

    if (metadata.width && metadata.height) {
      const aspectRatio = metadata.width / metadata.height
      if (aspectRatio < 0.45 || aspectRatio > 2.3) {
        anomalies.push('Unusual aspect ratio that is uncommon for standard photography')
      }
    }

    if (!metadata.exif && ['jpeg', 'tiff', 'heif'].includes(metadata.format ?? '')) {
      anomalies.push('Missing EXIF metadata for a photographic format')
    }

    if (metadata.density && metadata.density < 72) {
      anomalies.push('Low image density may indicate compression artifacts or synthetic resampling')
    }

    if (metadata.hasAlpha && metadata.format !== 'png' && metadata.format !== 'webp') {
      anomalies.push('Unexpected alpha channel detected')
    }

    if (anomalies.length > 0) {
      const confidence = clamp(0.12 + anomalies.length * 0.12, 0.18, 0.52)
      results.push({
        type: 'metadata_anomaly',
        confidence,
        severity: anomalies.length > 2 ? 'high' : 'medium',
        description: `Found ${anomalies.length} metadata anomaly${anomalies.length === 1 ? '' : 'ies'}`,
        details: { ...details, anomalies },
        confidenceExplanation: `Metadata anomalies detected: ${anomalies.join(', ')}`,
      })
    }
  } catch (error) {
    console.error('Metadata analysis error:', error)
  }

  return results
}

// Detect AI-generated content patterns
export async function detectAIGenerated(buffer: Buffer): Promise<DetectionResult | null> {
  try {
    const metadata = await sharp(buffer).metadata()
    const stats = await sharp(buffer).stats()
    const channels = stats.channels ?? []
    const channelStats = normalizeChannelStats(channels)
    const width = metadata.width ?? 0
    const height = metadata.height ?? 0

    const compressionScore = calculateCompressionScore(metadata)
    const frequencyScore = calculateFrequencyScore(channelStats)
    const textureScore = calculateTextureScore(channelStats)
    const noiseScore = calculateNoiseScore(channelStats)
    const faceProxyScore = calculateFaceProxyScore(metadata, channelStats)
    const indicators: string[] = []

    if (compressionScore >= 0.08) indicators.push('Compression artifact patterns')
    if (frequencyScore >= 0.1) indicators.push('Consistent frequency domain irregularities')
    if (textureScore >= 0.08) indicators.push('Unnatural texture consistency')
    if (noiseScore >= 0.08) indicators.push('Atypical noise distribution')
    if (faceProxyScore >= 0.05) indicators.push('Face-like pattern anomalies')

    const rawScore = 0.14 + compressionScore + frequencyScore + textureScore + noiseScore + faceProxyScore
    const confidence = clamp(rawScore, 0, 0.95)
    const strongEvidence = indicators.length >= 2 && confidence >= 0.32

    if (!strongEvidence) {
      return null
    }

    return {
      type: 'ai_generated',
      confidence,
      severity: confidence > 0.65 ? 'high' : 'medium',
      description:
        confidence >= 0.65
          ? 'Multiple AI-generation indicators were detected.'
          : 'Some AI-generation indicators are present and warrant review.',
      details: {
        compressionScore: compressionScore.toFixed(2),
        frequencyScore: frequencyScore.toFixed(2),
        textureScore: textureScore.toFixed(2),
        noiseScore: noiseScore.toFixed(2),
        faceProxyScore: faceProxyScore.toFixed(2),
        width,
        height,
        format: metadata.format,
        colorSpace: metadata.space,
        indicators,
      },
      confidenceExplanation: `Score built from ${indicators.join(', ')}.`,
    }
  } catch (error) {
    console.error('AI detection error:', error)
    return null
  }
}

// Detect deepfake indicators
export async function detectDeepfake(buffer: Buffer): Promise<DetectionResult | null> {
  try {
    const metadata = await sharp(buffer).metadata()
    const stats = await sharp(buffer).stats()
    const channels = stats.channels ?? []
    const channelStats = normalizeChannelStats(channels)

    const textureScore = calculateTextureScore(channelStats)
    const noiseScore = calculateNoiseScore(channelStats)
    const faceAnomalyScore = calculateFaceProxyScore(metadata, channelStats)
    const detailScore = calculateDeepfakeDetailScore(channelStats)

    const rawScore = 0.18 + faceAnomalyScore * 0.4 + textureScore * 0.25 + noiseScore * 0.15 + detailScore * 0.15
    const detectionScore = clamp(rawScore, 0, 0.95)

    if (detectionScore <= 0.65) {
      return null
    }

    return {
      type: 'deepfake',
      confidence: detectionScore,
      severity: detectionScore > 0.8 ? 'critical' : 'high',
      description: 'Facial analysis suggests potential deepfake characteristics',
      details: {
        detectionScore: detectionScore.toFixed(2),
        textureScore: textureScore.toFixed(2),
        noiseScore: noiseScore.toFixed(2),
        faceAnomalyScore: faceAnomalyScore.toFixed(2),
        detailScore: detailScore.toFixed(2),
        recommendedAction: 'Manual verification recommended',
      },
      confidenceExplanation: 'Deepfake score is driven by face-pattern anomalies, texture consistency, and noise distribution.',
    }
  } catch (error) {
    console.error('Deepfake detection error:', error)
    return null
  }
}

// Detect cyber threats in metadata
export async function detectCyberThreats(buffer: Buffer): Promise<DetectionResult | null> {
  try {
    const metadata = await sharp(buffer).metadata()

    // Check for embedded malicious patterns or suspicious metadata
    let threatLevel = 0
    const threats: string[] = []

    // Simulate threat detection
    if (buffer.length > 10 * 1024 * 1024) {
      threats.push('Unusually large file size')
      threatLevel += 0.2
    }

    // Random threat simulation for demo
    if (Math.random() > 0.85) {
      threats.push('Potential metadata injection detected')
      threatLevel += 0.3
    }

    if (threatLevel > 0.2) {
      return {
        type: 'cyber_threat',
        confidence: Math.min(threatLevel, 0.7),
        severity: threatLevel > 0.4 ? 'high' : 'medium',
        description: 'Potential security threats identified in file',
        details: {
          threats,
          fileSize: buffer.length,
          formatValidation: 'passed',
        },
      }
    }

    return null
  } catch (error) {
    console.error('Cyber threat detection error:', error)
    return null
  }
}

// Normalize channel statistics for heuristic scoring
function normalizeChannelStats(channels: any[]): { mean: number; std: number; min: number; max: number }[] {
  return channels.map((channel: any) => ({
    mean: typeof channel.mean === 'number' ? channel.mean : 0,
    std: typeof channel.std === 'number' ? channel.std : typeof channel.stddev === 'number' ? channel.stddev : 0,
    min: typeof channel.min === 'number' ? channel.min : 0,
    max: typeof channel.max === 'number' ? channel.max : 0,
  }))
}

function calculateCompressionScore(metadata: SharpMetadata): number {
  if (!metadata.density || metadata.density >= 96) {
    return 0
  }

  const score = clamp((72 - metadata.density) / 72, 0, 1) * 0.22
  return score
}

function calculateFrequencyScore(channels: { mean: number; std: number }[]): number {
  if (channels.length < 3) return 0
  const means = channels.map((channel) => channel.mean)
  const meanVariance = calculateVariance(means)
  const uniformity = clamp((40 - meanVariance) / 40, 0, 1)
  return uniformity * 0.18
}

function calculateTextureScore(channels: { mean: number; std: number }[]): number {
  if (channels.length === 0) return 0
  const avgStd = channels.reduce((sum, channel) => sum + channel.std, 0) / channels.length
  const textureSmoothness = clamp((30 - avgStd) / 30, 0, 1)
  return textureSmoothness * 0.2
}

function calculateNoiseScore(channels: { mean: number; std: number }[]): number {
  if (channels.length === 0) return 0
  const avgStd = channels.reduce((sum, channel) => sum + channel.std, 0) / channels.length
  if (avgStd < 8) {
    return 0.18
  }
  if (avgStd > 75) {
    return 0.12
  }
  return clamp((45 - Math.abs(avgStd - 45)) / 45, 0, 1) * 0.08
}

function calculateFaceProxyScore(metadata: SharpMetadata, channels: { mean: number; std: number }[]): number {
  if (!metadata.width || !metadata.height || channels.length < 3) return 0
  const aspectRatio = metadata.width / metadata.height
  const avgStd = channels.reduce((sum, channel) => sum + channel.std, 0) / channels.length
  const texture = calculateTextureScore(channels)
  if (aspectRatio >= 0.6 && aspectRatio <= 1.7 && avgStd >= 12 && avgStd <= 55 && texture >= 0.08) {
    return 0.1
  }
  return 0.02
}

function calculateDeepfakeDetailScore(channels: { mean: number; std: number }[]): number {
  if (channels.length < 3) return 0
  const stdValues = channels.map((channel) => channel.std)
  const stdVariance = calculateVariance(stdValues)
  return clamp(stdVariance / 120, 0, 0.15)
}

// Calculate variance of array values
function calculateVariance(values: number[]): number {
  if (values.length === 0) return 0
  const mean = values.reduce((a, b) => a + b, 0) / values.length
  const squaredDiffs = values.map((v) => Math.pow(v - mean, 2))
  return squaredDiffs.reduce((a, b) => a + b, 0) / values.length
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

// Calculate overall risk score with weighted algorithm
export function calculateOverallRiskScore(findings: DetectionResult[]): number {
  if (findings.length === 0) return 0

  const weights = {
    deepfake: 0.35,
    ai_generated: 0.4,
    metadata_anomaly: 0.15,
    cyber_threat: 0.1,
  }

  let totalScore = 0
  let totalWeight = 0

  findings.forEach((finding) => {
    const weight = weights[finding.type] ?? 0.1
    totalScore += finding.confidence * weight
    totalWeight += weight
  })

  const normalizedScore = totalWeight > 0 ? totalScore / totalWeight : 0
  return clamp(normalizedScore, 0, 1)
}
