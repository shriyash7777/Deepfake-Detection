'use client'

import { HTMLMotionProps, motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { LucideIcon } from 'lucide-react'
import { useEffect } from 'react'
import { cn } from '@/lib/utils'

export function GlassCard({ children, className, ...props }: HTMLMotionProps<'div'>) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className={cn(
        'rounded-lg border border-white/10 bg-white/[0.055] shadow-2xl shadow-blue-950/20 backdrop-blur-xl',
        className
      )}
      {...props}
    >
      {children}
    </motion.div>
  )
}

export function AnimatedCounter({
  value,
  suffix = '',
}: {
  value: number
  suffix?: string
}) {
  const motionValue = useMotionValue(0)
  const spring = useSpring(motionValue, { damping: 24, stiffness: 80 })
  const rounded = useTransform(spring, (latest) => `${Math.round(latest).toLocaleString()}${suffix}`)

  useEffect(() => {
    motionValue.set(value)
  }, [motionValue, value])

  return <motion.span>{rounded}</motion.span>
}

export function StatCard({
  label,
  value,
  suffix,
  detail,
  icon: Icon,
  tone = 'blue',
}: {
  label: string
  value: number
  suffix?: string
  detail: string
  icon: LucideIcon
  tone?: 'blue' | 'cyan' | 'purple' | 'green' | 'orange' | 'red'
}) {
  const tones = {
    blue: 'from-blue-500/20 text-blue-200 ring-blue-400/30',
    cyan: 'from-cyan-500/20 text-cyan-200 ring-cyan-400/30',
    purple: 'from-violet-500/20 text-violet-200 ring-violet-400/30',
    green: 'from-emerald-500/20 text-emerald-200 ring-emerald-400/30',
    orange: 'from-orange-500/20 text-orange-200 ring-orange-400/30',
    red: 'from-red-500/20 text-red-200 ring-red-400/30',
  }

  return (
    <GlassCard className="group p-5 transition hover:-translate-y-1 hover:border-blue-300/30">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-slate-400">{label}</p>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-white">
            <AnimatedCounter value={value} suffix={suffix} />
          </p>
        </div>
        <span className={cn('rounded-lg bg-gradient-to-br to-white/5 p-3 ring-1', tones[tone])}>
          <Icon className="size-5" />
        </span>
      </div>
      <p className="mt-4 text-sm text-slate-400">{detail}</p>
    </GlassCard>
  )
}

export function SeverityBadge({ score }: { score: number }) {
  const label = score >= 0.8 ? 'Critical' : score >= 0.6 ? 'High' : score >= 0.4 ? 'Elevated' : 'Low'
  const color =
    score >= 0.8
      ? 'border-red-400/30 bg-red-500/15 text-red-200'
      : score >= 0.6
        ? 'border-orange-400/30 bg-orange-500/15 text-orange-200'
        : score >= 0.4
          ? 'border-yellow-400/30 bg-yellow-500/15 text-yellow-100'
          : 'border-emerald-400/30 bg-emerald-500/15 text-emerald-200'

  return <span className={cn('rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em]', color)}>{label}</span>
}
