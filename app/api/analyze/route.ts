import { NextRequest, NextResponse } from 'next/server'
import {
  DetectionResult,
  detectDeepfake,
  detectAIGenerated,
  analyzeMetadata,
  detectCyberThreats,
  calculateOverallRiskScore,
} from '@/lib/detection-logic'

export async function POST(request: NextRequest) {
  try {
    const { fileBuffer, fileName, fileSize, userId, scanId } = await request.json()

    if (!fileBuffer || !userId || !scanId) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Convert base64 buffer back to Buffer
    const buffer = Buffer.from(fileBuffer, 'base64')

    // Run all detection analyses
    const [deepfakeResult, aiGeneratedResult, metadataResults, cyberThreatResult] =
      await Promise.all([
        detectDeepfake(buffer),
        detectAIGenerated(buffer),
        analyzeMetadata(buffer),
        detectCyberThreats(buffer),
      ])

    // Compile all findings
    const findings: DetectionResult[] = [
      deepfakeResult,
      aiGeneratedResult,
      cyberThreatResult,
      ...metadataResults,
    ].filter((finding): finding is DetectionResult => Boolean(finding))

    // Calculate overall risk score
    const overallRiskScore = calculateOverallRiskScore(findings)

    return NextResponse.json({
      success: true,
      scanId,
      findings,
      overallRiskScore: Math.round(overallRiskScore * 100) / 100,
      analysisTimestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error('Analysis error:', error)
    return NextResponse.json(
      { error: 'Analysis failed', details: String(error) },
      { status: 500 }
    )
  }
}
