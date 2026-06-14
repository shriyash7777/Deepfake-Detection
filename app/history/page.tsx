'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { ScanHistory } from '@/components/scan-history'
import { useAuth } from '@/lib/auth-context'
import { CyberShell } from '@/components/cyber/cyber-shell'

export default function HistoryPage() {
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
        <p className="text-sm uppercase tracking-[0.22em] text-cyan-300/80">Evidence Repository</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">Scan History</h1>
        <p className="mt-2 max-w-2xl text-slate-400">
          Review previous AI image authenticity scans, filter incident activity, and export analyst-ready records.
        </p>
      </div>
      <ScanHistory />
    </CyberShell>
  )
}
