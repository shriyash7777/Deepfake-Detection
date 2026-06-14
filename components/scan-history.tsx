'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowDownUp, Download, Eye, Search, Trash2 } from 'lucide-react'
import { deleteScan, getUserScans, Scan } from '@/lib/firestore'
import { useAuth } from '@/lib/auth-context'
import { GlassCard, SeverityBadge } from '@/components/cyber/ui'

type SortKey = 'uploadedAt' | 'risk' | 'fileName'
type StatusFilter = 'all' | 'completed' | 'pending' | 'analyzing' | 'failed'

function statusClass(status: Scan['status']) {
  switch (status) {
    case 'completed':
      return 'border-emerald-400/30 bg-emerald-500/15 text-emerald-100'
    case 'failed':
      return 'border-red-400/30 bg-red-500/15 text-red-100'
    case 'analyzing':
      return 'border-cyan-400/30 bg-cyan-500/15 text-cyan-100'
    default:
      return 'border-orange-400/30 bg-orange-500/15 text-orange-100'
  }
}

export function ScanHistory() {
  const [scans, setScans] = useState<(Scan & { id: string })[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deleting, setDeleting] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<StatusFilter>('all')
  const [sortKey, setSortKey] = useState<SortKey>('uploadedAt')
  const { user } = useAuth()

  useEffect(() => {
    const fetchScans = async () => {
      if (!user) return

      try {
        const userScans = await getUserScans(user.uid)
        setScans(userScans)
      } catch (err) {
        setError('Failed to load scan history')
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    fetchScans()
  }, [user])

  const filteredScans = useMemo(() => {
    return scans
      .filter((scan) => scan.fileName.toLowerCase().includes(search.toLowerCase()))
      .filter((scan) => status === 'all' || scan.status === status)
      .sort((a, b) => {
        if (sortKey === 'fileName') return a.fileName.localeCompare(b.fileName)
        if (sortKey === 'risk') return (b.overallRiskScore ?? 0) - (a.overallRiskScore ?? 0)
        return b.uploadedAt.toMillis() - a.uploadedAt.toMillis()
      })
  }, [scans, search, sortKey, status])

  const handleDelete = async (scanId: string) => {
    if (!user) return
    if (!confirm('Delete this scan and its findings?')) return

    setDeleting(scanId)
    try {
      await deleteScan(scanId, user.uid)
      setScans(scans.filter((scan) => scan.id !== scanId))
    } catch (err) {
      setError('Failed to delete scan')
      console.error(err)
    } finally {
      setDeleting(null)
    }
  }

  const exportCsv = () => {
    const rows = [
      ['File Name', 'Status', 'Risk Score', 'Uploaded At'],
      ...filteredScans.map((scan) => [
        scan.fileName,
        scan.status,
        `${Math.round((scan.overallRiskScore ?? 0) * 100)}%`,
        scan.uploadedAt.toDate().toISOString(),
      ]),
    ]
    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'deepfake-scan-history.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  if (loading) {
    return (
      <div className="grid gap-4">
        {[0, 1, 2, 3].map((item) => (
          <div key={item} className="h-20 animate-pulse rounded-lg border border-white/10 bg-white/[0.055]" />
        ))}
      </div>
    )
  }

  if (error) {
    return <div className="rounded-lg border border-red-400/30 bg-red-500/15 p-4 text-red-100">{error}</div>
  }

  return (
    <GlassCard className="overflow-hidden">
      <div className="border-b border-white/10 p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-white">Scan History</h2>
            <p className="mt-1 text-sm text-slate-400">Search, sort, export, and review all prior image analyses.</p>
          </div>
          <button
            onClick={exportCsv}
            disabled={filteredScans.length === 0}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-cyan-300/30 bg-cyan-400/10 px-4 py-2 text-sm font-semibold text-cyan-100 transition hover:bg-cyan-400/15 disabled:opacity-50"
          >
            <Download className="size-4" />
            Export CSV
          </button>
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-[1fr_180px_180px]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search filename"
              className="w-full rounded-lg border border-white/10 bg-slate-950/60 px-10 py-2.5 text-sm text-slate-100 outline-none transition placeholder:text-slate-600 focus:border-blue-300/60 focus:ring-2 focus:ring-blue-500/25"
            />
          </div>
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value as StatusFilter)}
            className="rounded-lg border border-white/10 bg-slate-950/60 px-3 py-2.5 text-sm text-slate-100 outline-none focus:border-blue-300/60 focus:ring-2 focus:ring-blue-500/25"
          >
            <option value="all">All statuses</option>
            <option value="completed">Completed</option>
            <option value="analyzing">Analyzing</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
          </select>
          <select
            value={sortKey}
            onChange={(event) => setSortKey(event.target.value as SortKey)}
            className="rounded-lg border border-white/10 bg-slate-950/60 px-3 py-2.5 text-sm text-slate-100 outline-none focus:border-blue-300/60 focus:ring-2 focus:ring-blue-500/25"
          >
            <option value="uploadedAt">Newest first</option>
            <option value="risk">Highest risk</option>
            <option value="fileName">File name</option>
          </select>
        </div>
      </div>

      <div className="cyber-scrollbar overflow-x-auto">
        <table className="min-w-[820px] w-full text-left text-sm">
          <thead className="bg-white/[0.035] text-xs uppercase tracking-[0.16em] text-slate-500">
            <tr>
              <th className="px-5 py-3 font-medium">File</th>
              <th className="px-5 py-3 font-medium">Status</th>
              <th className="px-5 py-3 font-medium">
                <span className="inline-flex items-center gap-2">
                  Risk
                  <ArrowDownUp className="size-3.5" />
                </span>
              </th>
              <th className="px-5 py-3 font-medium">Uploaded</th>
              <th className="px-5 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {filteredScans.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-slate-400">
                  No scans match your filters. <Link href="/" className="text-cyan-300 hover:text-cyan-200">Run a new scan</Link>.
                </td>
              </tr>
            ) : (
              filteredScans.map((scan) => (
                <tr key={scan.id} className="transition hover:bg-white/[0.035]">
                  <td className="px-5 py-4">
                    <p className="max-w-xs truncate font-medium text-white">{scan.fileName}</p>
                    <p className="mt-1 text-xs text-slate-500">{(scan.fileSize / 1024 / 1024).toFixed(2)} MB</p>
                  </td>
                  <td className="px-5 py-4">
                    <span className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize ${statusClass(scan.status)}`}>
                      {scan.status}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <SeverityBadge score={scan.overallRiskScore ?? 0} />
                      <span className="text-slate-300">{Math.round((scan.overallRiskScore ?? 0) * 100)}%</span>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-slate-400">{scan.uploadedAt.toDate().toLocaleString()}</td>
                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-2">
                      {scan.status === 'completed' && (
                        <Link
                          href={`/results/${scan.id}`}
                          className="inline-flex size-9 items-center justify-center rounded-lg border border-blue-300/25 bg-blue-500/10 text-blue-100 transition hover:bg-blue-500/15"
                          aria-label={`View ${scan.fileName}`}
                        >
                          <Eye className="size-4" />
                        </Link>
                      )}
                      <button
                        onClick={() => handleDelete(scan.id)}
                        disabled={deleting === scan.id}
                        className="inline-flex size-9 items-center justify-center rounded-lg border border-red-300/25 bg-red-500/10 text-red-100 transition hover:bg-red-500/15 disabled:opacity-50"
                        aria-label={`Delete ${scan.fileName}`}
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </GlassCard>
  )
}
