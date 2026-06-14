'use client'

import { Cell, Pie, PieChart, ResponsiveContainer, Area, AreaChart, CartesianGrid, XAxis, YAxis, Tooltip, BarChart, Bar } from 'recharts'

const tooltipStyle = {
  background: 'rgba(15, 23, 42, 0.94)',
  border: '1px solid rgba(148, 163, 184, 0.22)',
  borderRadius: 8,
  color: '#e2e8f0',
}

export function RiskGauge({ score }: { score: number }) {
  const percentage = Math.round(score * 100)
  const color = score >= 0.8 ? '#ef4444' : score >= 0.6 ? '#f97316' : score >= 0.4 ? '#f59e0b' : '#10b981'
  const data = [
    { name: 'Risk', value: percentage },
    { name: 'Remaining', value: 100 - percentage },
  ]

  return (
    <div className="relative h-64">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} startAngle={210} endAngle={-30} innerRadius="70%" outerRadius="92%" dataKey="value" stroke="none">
            <Cell fill={color} />
            <Cell fill="rgba(148, 163, 184, 0.12)" />
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      <div className="absolute inset-0 flex flex-col items-center justify-center pt-8">
        <span className="text-5xl font-semibold text-white">{percentage}%</span>
        <span className="mt-2 text-sm uppercase tracking-[0.22em] text-slate-400">Risk Score</span>
      </div>
    </div>
  )
}

export function ThreatTrendChart() {
  const data = [
    { day: 'Mon', scans: 18, threats: 4 },
    { day: 'Tue', scans: 26, threats: 6 },
    { day: 'Wed', scans: 22, threats: 5 },
    { day: 'Thu', scans: 34, threats: 10 },
    { day: 'Fri', scans: 42, threats: 12 },
    { day: 'Sat', scans: 30, threats: 7 },
    { day: 'Sun', scans: 46, threats: 9 },
  ]

  return (
    <ResponsiveContainer width="100%" height={260}>
      <AreaChart data={data}>
        <defs>
          <linearGradient id="scanGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.45} />
            <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.02} />
          </linearGradient>
          <linearGradient id="threatGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.5} />
            <stop offset="95%" stopColor="#06B6D4" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="rgba(148,163,184,0.12)" vertical={false} />
        <XAxis dataKey="day" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
        <Tooltip contentStyle={tooltipStyle} />
        <Area type="monotone" dataKey="scans" stroke="#3B82F6" strokeWidth={2} fill="url(#scanGradient)" />
        <Area type="monotone" dataKey="threats" stroke="#06B6D4" strokeWidth={2} fill="url(#threatGradient)" />
      </AreaChart>
    </ResponsiveContainer>
  )
}

export function ProbabilityBars({
  deepfake,
  aiGenerated,
  authenticity,
  confidence,
}: {
  deepfake: number
  aiGenerated: number
  authenticity: number
  confidence: number
}) {
  const data = [
    { name: 'Deepfake', value: deepfake, fill: '#ef4444' },
    { name: 'AI Generated', value: aiGenerated, fill: '#8B5CF6' },
    { name: 'Authenticity', value: authenticity, fill: '#10b981' },
    { name: 'Confidence', value: confidence, fill: '#06B6D4' },
  ]

  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} layout="vertical" margin={{ left: 18, right: 20 }}>
        <CartesianGrid stroke="rgba(148,163,184,0.12)" horizontal={false} />
        <XAxis type="number" domain={[0, 100]} hide />
        <YAxis type="category" dataKey="name" tick={{ fill: '#cbd5e1', fontSize: 12 }} axisLine={false} tickLine={false} width={92} />
        <Tooltip contentStyle={tooltipStyle} formatter={(value) => `${value}%`} />
        <Bar dataKey="value" radius={[0, 8, 8, 0]} barSize={16} />
      </BarChart>
    </ResponsiveContainer>
  )
}
