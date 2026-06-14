'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Activity, BarChart3, History, LogOut, Radar, ShieldCheck, UploadCloud } from 'lucide-react'
import { useAuth } from '@/lib/auth-context'
import { AnimatedBackground } from '@/components/cyber/animated-background'
import { CyberFooter } from '@/components/cyber/footer'

const navItems = [
  { href: '/', label: 'Command Center', icon: BarChart3 },
  { href: '/', label: 'New Scan', icon: UploadCloud },
  { href: '/history', label: 'Scan History', icon: History },
]

export function CyberShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const { user, logout } = useAuth()

  const handleLogout = async () => {
    await logout()
    router.push('/signin')
  }

  return (
    <div className="min-h-screen text-slate-100">
      <AnimatedBackground />
      <div className="mx-auto grid min-h-screen max-w-[1600px] grid-cols-1 lg:grid-cols-[280px_1fr]">
        <aside className="hidden border-r border-white/10 bg-slate-950/70 p-5 backdrop-blur-2xl lg:block">
          <Link href="/" className="flex items-center gap-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400">
            <span className="flex size-11 items-center justify-center rounded-lg bg-blue-500/15 text-blue-300 ring-1 ring-blue-400/30">
              <ShieldCheck className="size-6" />
            </span>
            <span>
              <span className="block text-lg font-semibold tracking-tight">Deepfake Detector</span>
              <span className="text-xs uppercase tracking-[0.22em] text-cyan-300/80">Threat Defense</span>
            </span>
          </Link>

          <nav className="mt-10 space-y-2" aria-label="Primary navigation">
            {navItems.map((item) => {
              const Icon = item.icon
              const active = pathname === item.href || (item.href === '/history' && pathname.startsWith('/history'))
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
                    active
                      ? 'bg-blue-500/15 text-blue-100 ring-1 ring-blue-400/30'
                      : 'text-slate-400 hover:bg-white/5 hover:text-slate-100'
                  }`}
                >
                  <Icon className="size-4" />
                  {item.label}
                </Link>
              )
            })}
          </nav>

          <div className="mt-10 rounded-lg border border-cyan-400/20 bg-cyan-400/10 p-4">
            <div className="flex items-center gap-2 text-sm font-medium text-cyan-100">
              <Radar className="size-4" />
              Live Protection
            </div>
            <p className="mt-2 text-xs leading-5 text-slate-400">
              AI image integrity checks, metadata inspection, and cyber threat scoring are active.
            </p>
          </div>
        </aside>

        <div className="flex min-h-screen flex-col">
          <header className="sticky top-0 z-20 border-b border-white/10 bg-slate-950/70 px-4 py-4 backdrop-blur-2xl sm:px-6 lg:px-8">
            <div className="flex items-center justify-between gap-4">
              <Link href="/" className="flex items-center gap-3 lg:hidden">
                <span className="flex size-10 items-center justify-center rounded-lg bg-blue-500/15 text-blue-300 ring-1 ring-blue-400/30">
                  <ShieldCheck className="size-5" />
                </span>
                <span className="font-semibold">Deepfake Detector</span>
              </Link>
              <div className="hidden min-w-0 lg:block">
                <div className="flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-cyan-300/80">
                  <Activity className="size-3.5" />
                  Secure Analysis Console
                </div>
                <p className="mt-1 truncate text-sm text-slate-400">{user?.email ?? 'Local analyst session'}</p>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  href="/history"
                  className="rounded-lg border border-white/10 px-3 py-2 text-sm text-slate-300 transition hover:border-cyan-300/40 hover:bg-white/5"
                >
                  History
                </Link>
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-sm text-slate-100 transition hover:bg-white/15 focus:outline-none focus:ring-2 focus:ring-blue-400"
                >
                  <LogOut className="size-4" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </div>
            </div>
          </header>

          <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
          <CyberFooter />
        </div>
      </div>
    </div>
  )
}
