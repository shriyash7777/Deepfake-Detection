'use client'

import { motion } from 'framer-motion'

export function AnimatedBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#020617]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_10%,rgba(59,130,246,0.18),transparent_32%),radial-gradient(circle_at_80%_15%,rgba(6,182,212,0.14),transparent_34%),radial-gradient(circle_at_55%_85%,rgba(139,92,246,0.16),transparent_36%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(rgba(148,163,184,0.055)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.055)_1px,transparent_1px)] bg-[size:48px_48px]" />
      <motion.div
        className="absolute left-[-20%] top-[12%] h-72 w-[55rem] rotate-12 bg-gradient-to-r from-transparent via-cyan-400/12 to-transparent blur-2xl"
        animate={{ x: ['0%', '110%', '0%'], opacity: [0.2, 0.55, 0.2] }}
        transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute bottom-[-12rem] right-[-8rem] h-[34rem] w-[34rem] rounded-full border border-blue-400/15"
        animate={{ scale: [1, 1.14, 1], rotate: [0, 18, 0] }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
      />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(2,6,23,0.18),rgba(2,6,23,0.86))]" />
    </div>
  )
}
