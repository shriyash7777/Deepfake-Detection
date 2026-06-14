'use client'

import { use, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { ResultsDisplay } from '@/components/results-display'
import { useAuth } from '@/lib/auth-context'
import { CyberShell } from '@/components/cyber/cyber-shell'

interface ResultsPageProps {
  params: Promise<{
    scanId: string
  }>
}

export default function ResultsPage({ params }: ResultsPageProps) {
  const { scanId } = use(params)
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
        <div className="size-12 animate-spin rounded-full border-2 border-blue-400 border-t-transparent" />
      </div>
    )
  }

  if (!user) return null

  return (
    <CyberShell>
      <div className="mb-6">
        <p className="text-sm uppercase tracking-[0.22em] text-cyan-300/80">Analysis Results</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">Threat Intelligence Report</h1>
        <p className="mt-2 max-w-2xl text-slate-400">
          Deepfake probability, AI-generation likelihood, authenticity scoring, and technical evidence for the selected scan.
        </p>
      </div>
      <ResultsDisplay scanId={scanId} />
    </CyberShell>
  )
}
