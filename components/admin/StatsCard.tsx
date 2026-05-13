'use client'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import type { LucideIcon } from 'lucide-react'

type Props = {
  label: string
  value: string
  sub?: string
  icon: LucideIcon
  color: 'indigo' | 'emerald' | 'amber' | 'red' | 'violet'
  delay?: number
}

const colors = {
  indigo: {
    bg: 'bg-indigo-500/10 dark:bg-indigo-500/10',
    icon: 'text-indigo-500 dark:text-indigo-400',
    border: 'border-indigo-500/20',
    glow: 'hover:shadow-indigo-500/10',
  },
  emerald: {
    bg: 'bg-emerald-500/10',
    icon: 'text-emerald-500 dark:text-emerald-400',
    border: 'border-emerald-500/20',
    glow: 'hover:shadow-emerald-500/10',
  },
  amber: {
    bg: 'bg-amber-500/10',
    icon: 'text-amber-500 dark:text-amber-400',
    border: 'border-amber-500/20',
    glow: 'hover:shadow-amber-500/10',
  },
  red: {
    bg: 'bg-red-500/10',
    icon: 'text-red-500 dark:text-red-400',
    border: 'border-red-500/20',
    glow: 'hover:shadow-red-500/10',
  },
  violet: {
    bg: 'bg-violet-500/10',
    icon: 'text-violet-500 dark:text-violet-400',
    border: 'border-violet-500/20',
    glow: 'hover:shadow-violet-500/10',
  },
}

export function StatsCard({ label, value, sub, icon: Icon, color, delay = 0 }: Props) {
  const c = colors[color]

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
      className={cn(
        'card-3d relative rounded-2xl border bg-card p-5 shadow-sm hover:shadow-lg transition-all duration-300',
        c.border,
        c.glow
      )}
    >
      {/* Top accent line */}
      <div className={cn('absolute top-0 left-6 right-6 h-px rounded-full opacity-50', c.bg.replace('bg-', 'bg-').replace('/10', ''))} />

      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-muted-foreground mb-1">{label}</p>
          <p className="text-2xl font-bold text-foreground tabular-nums">{value}</p>
          {sub && <p className="text-xs text-muted-foreground mt-1">{sub}</p>}
        </div>
        <div className={cn('flex items-center justify-center w-11 h-11 rounded-xl', c.bg)}>
          <Icon className={cn('w-5 h-5', c.icon)} />
        </div>
      </div>
    </motion.div>
  )
}
