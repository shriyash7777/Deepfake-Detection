'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Download, FileText, Fingerprint, Microscope, ShieldAlert, ShieldCheck, Sparkles } from 'lucide-react'
import { getScan, getScanFindings, Scan } from '@/lib/firestore'
import { useAuth } from '@/lib/auth-context'
import { GlassCard, SeverityBadge, StatCard } from '@/components/cyber/ui'
import { ProbabilityBars, RiskGauge } from '@/components/cyber/charts'

interface DetectionResult {
  id?: string
  detectionType: 'deepfake' | 'ai_generated' | 'metadata_anomaly' | 'cyber_threat'
  confidence: number
  severity: 'critical' | 'high' | 'medium' | 'low'
  description: string
  details: Record<string, any>
}

interface ResultsDisplayProps {
  scanId: string
}

function getSeverityClass(severity: string) {
  switch (severity) {
    case 'critical':
      return 'border-red-400/30 bg-red-500/15 text-red-100'
    case 'high':
      return 'border-orange-400/30 bg-orange-500/15 text-orange-100'
    case 'medium':
      return 'border-yellow-400/30 bg-yellow-500/15 text-yellow-100'
    default:
      return 'border-emerald-400/30 bg-emerald-500/15 text-emerald-100'
  }
}

function FindingDetails({ finding }: { finding: DetectionResult }) {
  const [open, setOpen] = useState(false)

  return (
    <article className="rounded-lg border border-white/10 bg-white/[0.035] p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <span className="text-sm font-semibold capitalize text-slate-100">
          {finding.detectionType.replace(/_/g, ' ')} evidence
        </span>
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="inline-flex items-center justify-center rounded-lg border border-cyan-300/25 bg-cyan-400/10 px-3 py-2 text-sm font-semibold text-cyan-100 transition hover:bg-cyan-400/15"
        >
          {open ? 'Hide details' : 'Show details'}
        </button>
      </div>
      {open ? (
        <pre className="cyber-scrollbar mt-4 max-h-72 overflow-auto rounded-lg bg-slate-950/80 p-4 text-xs leading-5 text-slate-300">
          {JSON.stringify(finding.details, null, 2)}
        </pre>
      ) : null}
    </article>
  )
}

export function ResultsDisplay({ scanId }: ResultsDisplayProps) {
  const [scan, setScan] = useState<(Scan & { id: string }) | null>(null)
  const [findings, setFindings] = useState<DetectionResult[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const { user } = useAuth()

  useEffect(() => {
    const fetchResults = async () => {
      if (!user) return

      try {
        const scanData = await getScan(scanId)

        if (!scanData) {
          setError('Scan not found')
          return
        }

        const findingsData = await getScanFindings(scanId, user.uid)

        setScan(scanData)
        setFindings(findingsData)
      } catch (err) {
        setError('Failed to load results')
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    fetchResults()
  }, [scanId, user])

  const metrics = useMemo(() => {
    const risk = scan?.overallRiskScore ?? 0
    const deepfake = findings.find((finding) => finding.detectionType === 'deepfake')?.confidence ?? risk * 0.55
    const aiGenerated = findings.find((finding) => finding.detectionType === 'ai_generated')?.confidence ?? risk * 0.5
    const maxConfidence = findings.reduce((max, finding) => Math.max(max, finding.confidence), risk)
    return {
      risk,
      deepfake: Math.round(deepfake * 100),
      aiGenerated: Math.round(aiGenerated * 100),
      authenticity: Math.max(0, Math.round((1 - risk) * 100)),
      confidence: Math.round(maxConfidence * 100),
    }
  }, [findings, scan])

  if (loading) {
    return (
      <div className="grid gap-4 md:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <div key={item} className="h-40 animate-pulse rounded-lg border border-white/10 bg-white/[0.055]" />
        ))}
      </div>
    )
  }

  if (error) {
    return <div className="rounded-lg border border-red-400/30 bg-red-500/15 p-4 text-red-100">{error}</div>
  }

  if (!scan) {
    return <div className="text-center text-slate-200">Scan not found</div>
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 xl:grid-cols-[0.85fr_1.15fr]">
        <GlassCard className="p-5">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-white">Risk Assessment</h2>
            <SeverityBadge score={metrics.risk} />
          </div>
          <RiskGauge score={metrics.risk} />
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-white/10 bg-white/5 p-3">
              <p className="text-xs uppercase tracking-[0.18em] text-slate-500">File</p>
              <p className="mt-1 truncate text-sm font-medium text-slate-100">{scan.fileName}</p>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/5 p-3">
              <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Completed</p>
              <p className="mt-1 text-sm font-medium text-slate-100">
                {(scan.analysisCompletedAt ?? scan.uploadedAt).toDate().toLocaleString()}
              </p>
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-5">
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold text-white">Probability Breakdown</h2>
              <p className="mt-1 text-sm text-slate-400">Model probabilities normalized for analyst review.</p>
            </div>
            <button
              onClick={() => window.print()}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-cyan-300/30 bg-cyan-400/10 px-4 py-2 text-sm font-semibold text-cyan-100 transition hover:bg-cyan-400/15"
            >
              <Download className="size-4" />
              Download PDF Report
            </button>
          </div>
          <ProbabilityBars
            deepfake={metrics.deepfake}
            aiGenerated={metrics.aiGenerated}
            authenticity={metrics.authenticity}
            confidence={metrics.confidence}
          />
        </GlassCard>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="AI-Generated Probability" value={metrics.aiGenerated} suffix="%" detail="Synthetic content signal" icon={Sparkles} tone="purple" />
        <StatCard label="Deepfake Probability" value={metrics.deepfake} suffix="%" detail="Manipulation evidence" icon={Fingerprint} tone="red" />
        <StatCard label="Authenticity Score" value={metrics.authenticity} suffix="%" detail="Originality confidence" icon={ShieldCheck} tone="green" />
        <StatCard label="Confidence Score" value={metrics.confidence} suffix="%" detail="Highest model confidence" icon={Microscope} tone="cyan" />
      </div>

      <GlassCard className="p-5">
        <div className="mb-5 flex items-center gap-3">
          <ShieldAlert className="size-6 text-orange-300" />
          <div>
            <h2 className="text-xl font-semibold text-white">Findings Breakdown</h2>
            <p className="text-sm text-slate-400">{findings.length} evidence item{findings.length === 1 ? '' : 's'} detected in this scan.</p>
          </div>
        </div>

        {findings.length === 0 ? (
          <div className="rounded-lg border border-emerald-400/25 bg-emerald-400/10 p-5 text-emerald-100">
            No threats detected. Image appears authentic based on current analysis.
          </div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {findings.map((finding, index) => (
              <motion.article
                key={finding.id ?? index}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.06 }}
                className="rounded-lg border border-white/10 bg-slate-950/45 p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold capitalize text-white">{finding.detectionType.replace(/_/g, ' ')}</h3>
                    <p className="mt-2 text-sm leading-6 text-slate-400">{finding.description}</p>
                  </div>
                  <span className={`rounded-full border px-3 py-1 text-xs font-semibold uppercase ${getSeverityClass(finding.severity)}`}>
                    {finding.severity}
                  </span>
                </div>
                <div className="mt-4">
                  <div className="mb-2 flex justify-between text-xs text-slate-400">
                    <span>Confidence</span>
                    <span>{Math.round(finding.confidence * 100)}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-white/10">
                    <motion.div
                      className="h-full rounded-full bg-gradient-to-r from-blue-500 via-cyan-400 to-violet-500"
                      initial={{ width: 0 }}
                      animate={{ width: `${finding.confidence * 100}%` }}
                      transition={{ duration: 0.7 }}
                    />
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </GlassCard>

      <GlassCard className="p-5">
        <div className="mb-5 flex items-center gap-3">
          <FileText className="size-6 text-blue-300" />
          <div>
            <h2 className="text-xl font-semibold text-white">Technical Analysis</h2>
            <p className="text-sm text-slate-400">Raw evidence details for incident review and audit trails.</p>
          </div>
        </div>
        <div className="space-y-3">
          {findings.length === 0 ? (
            <p className="text-sm text-slate-400">No technical anomalies were reported by the analysis engine.</p>
          ) : (
            findings.map((finding, index) => (
              <FindingDetails key={finding.id ?? index} finding={finding} />
            ))
          )}
        </div>
      </GlassCard>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Link href="/history" className="inline-flex flex-1 items-center justify-center rounded-lg border border-white/10 bg-white/5 px-4 py-3 font-semibold text-slate-100 transition hover:bg-white/10">
          View History
        </Link>
        <Link href="/" className="inline-flex flex-1 items-center justify-center rounded-lg bg-blue-500 px-4 py-3 font-semibold text-white transition hover:bg-blue-400">
          Analyze Another
        </Link>
      </div>
    </div>
  )
}
