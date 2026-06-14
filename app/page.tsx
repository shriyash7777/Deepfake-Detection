'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import {
  Activity,
  BrainCircuit,
  Cpu,
  DatabaseZap,
  Eye,
  FileSearch,
  Gauge,
  Layers3,
  LockKeyhole,
  Radar,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react'
import { useAuth } from '@/lib/auth-context'
import { FileUpload } from '@/components/file-upload'
import { CyberShell } from '@/components/cyber/cyber-shell'
import { GlassCard, StatCard } from '@/components/cyber/ui'
import { ThreatTrendChart } from '@/components/cyber/charts'

const stats = [
  { label: 'Images Analyzed', value: 12847, detail: 'Integrity checks completed', icon: FileSearch, tone: 'blue' as const },
  { label: 'Threats Detected', value: 936, detail: 'Deepfake and metadata risks', icon: ShieldAlert, tone: 'red' as const },
  { label: 'Detection Accuracy', value: 98, suffix: '%', detail: 'Confidence-weighted scoring', icon: Gauge, tone: 'green' as const },
  { label: 'Active Scans', value: 24, detail: 'Queued and processing now', icon: Activity, tone: 'cyan' as const },
]

const features = [
  { icon: BrainCircuit, title: 'AI Manipulation Detection', text: 'Flags synthetic media patterns, facial irregularities, and AI-generation signals.' },
  { icon: LockKeyhole, title: 'Cyber Threat Inspection', text: 'Reviews file structure, metadata anomalies, suspicious payload indicators, and risk markers.' },
  { icon: Radar, title: 'Real-Time Risk Scoring', text: 'Combines probability, confidence, severity, and evidence into an executive-ready score.' },
  { icon: Eye, title: 'Authenticity Verification', text: 'Summarizes whether visual evidence appears authentic, generated, altered, or risky.' },
]

const stack = ['Next.js 16', 'TypeScript', 'Tailwind CSS', 'Firebase', 'Recharts', 'Framer Motion', 'Sharp Analysis', 'Lucide Icons']

export default function Home() {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !user) {
      router.push('/signin')
    }
  }, [user, loading, router])

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-100">
        <div className="h-12 w-12 animate-spin rounded-full border-2 border-blue-400 border-t-transparent" />
      </div>
    )
  }

  if (!user) return null

  return (
    <CyberShell>
      <div className="space-y-8">
        <section className="relative overflow-hidden rounded-lg border border-white/10 bg-white/[0.045] p-5 shadow-2xl shadow-blue-950/30 backdrop-blur-xl sm:p-8 lg:p-10">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_85%_15%,rgba(6,182,212,0.16),transparent_30%),radial-gradient(circle_at_12%_90%,rgba(139,92,246,0.14),transparent_35%)]" />
          <div className="relative grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55 }}>
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/25 bg-cyan-300/10 px-3 py-1 text-xs font-medium uppercase tracking-[0.22em] text-cyan-200">
                <Sparkles className="size-3.5" />
                Enterprise AI Defense
              </div>
              <h1 className="mt-6 max-w-4xl text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
                Deepfake & Cyber Threat Detection
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-8 text-slate-300 sm:text-lg">
                Verify image authenticity with AI-driven deepfake analysis, synthetic media probability,
                metadata anomaly detection, and cyber threat scoring in one secure dashboard.
              </p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <a href="#secure-upload" className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-500 px-5 py-3 font-semibold text-white shadow-lg shadow-blue-500/25 transition hover:bg-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-300">
                  <Zap className="size-4" />
                  Start Secure Scan
                </a>
                <Link href="/history" className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/5 px-5 py-3 font-semibold text-slate-100 transition hover:border-cyan-300/40 hover:bg-white/10">
                  <DatabaseZap className="size-4" />
                  View Scan History
                </Link>
              </div>
            </motion.div>

            <GlassCard id="secure-upload" className="p-4 sm:p-5">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-white">Secure Image Intake</p>
                  <p className="text-xs text-slate-400">Encrypted local session · AI triage pipeline</p>
                </div>
                <span className="rounded-full border border-emerald-300/25 bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-200">
                  Online
                </span>
              </div>
              <FileUpload />
            </GlassCard>
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Security statistics">
          {stats.map((stat) => (
            <StatCard key={stat.label} {...stat} />
          ))}
        </section>

        <section className="grid gap-4 xl:grid-cols-[1.25fr_0.75fr]">
          <GlassCard className="p-5">
            <div className="mb-5 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-white">Threat Analytics</h2>
                <p className="mt-1 text-sm text-slate-400">Weekly scan volume and detected threat activity.</p>
              </div>
              <Layers3 className="size-5 text-cyan-300" />
            </div>
            <ThreatTrendChart />
          </GlassCard>

          <GlassCard className="p-5">
            <h2 className="text-xl font-semibold text-white">Detection Pipeline</h2>
            <div className="mt-5 space-y-4">
              {['Image normalization', 'AI artifact model', 'Metadata analysis', 'Risk scoring'].map((item, index) => (
                <div key={item} className="flex items-center gap-3">
                  <span className="flex size-8 items-center justify-center rounded-lg bg-blue-500/15 text-sm font-semibold text-blue-200 ring-1 ring-blue-300/25">
                    {index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-slate-100">{item}</p>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                      <motion.div
                        className="h-full rounded-full bg-gradient-to-r from-blue-500 via-cyan-400 to-violet-500"
                        initial={{ width: 0 }}
                        animate={{ width: `${82 + index * 4}%` }}
                        transition={{ duration: 0.8, delay: index * 0.08 }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        </section>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {features.map((feature) => {
            const Icon = feature.icon
            return (
              <GlassCard key={feature.title} className="p-5 transition hover:-translate-y-1 hover:border-cyan-300/30">
                <Icon className="size-8 text-cyan-300" />
                <h3 className="mt-5 text-lg font-semibold text-white">{feature.title}</h3>
                <p className="mt-3 text-sm leading-6 text-slate-400">{feature.text}</p>
              </GlassCard>
            )
          })}
        </section>

        <section className="grid gap-4 lg:grid-cols-[0.8fr_1.2fr]">
          <GlassCard className="p-5">
            <div className="flex items-center gap-3">
              <Cpu className="size-7 text-violet-300" />
              <div>
                <h2 className="text-xl font-semibold text-white">Technology Stack</h2>
                <p className="text-sm text-slate-400">Production-grade frontend and analysis tooling.</p>
              </div>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              {stack.map((item) => (
                <span key={item} className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-sm text-slate-300">
                  {item}
                </span>
              ))}
            </div>
          </GlassCard>

          <GlassCard className="flex flex-col justify-between gap-6 p-5 sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-2 text-sm font-medium text-emerald-200">
                <ShieldCheck className="size-4" />
                Ready for verification
              </div>
              <h2 className="mt-3 text-2xl font-semibold text-white">Analyze your next image with AI-backed cyber confidence.</h2>
              <p className="mt-2 text-sm leading-6 text-slate-400">Upload, score, review findings, and export a report-ready summary from the results page.</p>
            </div>
            <a href="#secure-upload" className="inline-flex shrink-0 items-center justify-center rounded-lg bg-cyan-400 px-5 py-3 font-semibold text-slate-950 transition hover:bg-cyan-300">
              Launch Scan
            </a>
          </GlassCard>
        </section>
      </div>
    </CyberShell>
  )
}
