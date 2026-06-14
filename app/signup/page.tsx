'use client'

import { useAuth } from '@/lib/auth-context'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { AuthForm } from '@/components/auth-form'
import { AnimatedBackground } from '@/components/cyber/animated-background'
import { CyberFooter } from '@/components/cyber/footer'
import { GlassCard } from '@/components/cyber/ui'
import { ShieldCheck } from 'lucide-react'

export default function SignUpPage() {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && user) {
      router.push('/')
    }
  }, [user, loading, router])

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-100">
        <div className="text-center">
          <div className="inline-block size-12 animate-spin rounded-full border-2 border-blue-400 border-t-transparent"></div>
          <p className="mt-4 text-slate-300">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col text-slate-100">
      <AnimatedBackground />
      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <GlassCard className="w-full max-w-md p-6 sm:p-8">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-lg bg-blue-500/15 text-blue-200 ring-1 ring-blue-300/30">
              <ShieldCheck className="size-7" />
            </div>
            <h1 className="text-3xl font-semibold text-white">Deepfake & Cyber Threat Detector</h1>
            <p className="mt-2 text-slate-400">Create an account to access secure AI threat detection</p>
          </div>
          <AuthForm mode="signup" />
        </GlassCard>
      </main>
      <CyberFooter />
    </div>
  )
}
