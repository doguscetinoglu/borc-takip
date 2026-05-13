'use client'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, BarChart, Bar, Legend,
} from 'recharts'
import { useTheme } from 'next-themes'
import { formatCurrency } from '@/lib/utils'

type Props = {
  data: Array<{ ay: string; odeme: number; borc: number }>
}

export function CashFlowChart({ data }: Props) {
  const { theme } = useTheme()
  const isDark = theme === 'dark'

  const grid = isDark ? '#1e293b' : '#e2e8f0'
  const text = isDark ? '#64748b' : '#94a3b8'

  return (
    <ResponsiveContainer width="100%" height={220}>
      <AreaChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="colorOdeme" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="colorBorc" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.2} />
            <stop offset="95%" stopColor="#f43f5e" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke={grid} vertical={false} />
        <XAxis dataKey="ay" tick={{ fill: text, fontSize: 11 }} axisLine={false} tickLine={false} />
        <YAxis
          tick={{ fill: text, fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          tickFormatter={v => `${(v / 1000).toFixed(0)}K`}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: isDark ? '#0f172a' : '#fff',
            border: `1px solid ${grid}`,
            borderRadius: '12px',
            fontSize: '12px',
            color: isDark ? '#f1f5f9' : '#0f172a',
          }}
          formatter={(value, name) => [
            formatCurrency(Number(value)),
            name === 'odeme' ? 'Tahsilat' : 'Toplam Borç',
          ]}
        />
        <Legend
          formatter={v => v === 'odeme' ? 'Tahsilat' : 'Borç'}
          wrapperStyle={{ fontSize: 12, color: text }}
        />
        <Area type="monotone" dataKey="odeme" stroke="#6366f1" strokeWidth={2} fill="url(#colorOdeme)" dot={false} />
        <Area type="monotone" dataKey="borc" stroke="#f43f5e" strokeWidth={2} fill="url(#colorBorc)" dot={false} />
      </AreaChart>
    </ResponsiveContainer>
  )
}

export function DebtAgeBarChart({ data }: { data: Array<{ label: string; tutar: number; renk: string }> }) {
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  const grid = isDark ? '#1e293b' : '#e2e8f0'
  const text = isDark ? '#64748b' : '#94a3b8'

  return (
    <ResponsiveContainer width="100%" height={180}>
      <BarChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={grid} vertical={false} />
        <XAxis dataKey="label" tick={{ fill: text, fontSize: 11 }} axisLine={false} tickLine={false} />
        <YAxis
          tick={{ fill: text, fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          tickFormatter={v => `${(v / 1000).toFixed(0)}K`}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: isDark ? '#0f172a' : '#fff',
            border: `1px solid ${grid}`,
            borderRadius: '12px',
            fontSize: '12px',
            color: isDark ? '#f1f5f9' : '#0f172a',
          }}
          formatter={(value) => [formatCurrency(Number(value)), 'Borç Tutarı']}
        />
        <Bar dataKey="tutar" radius={[6, 6, 0, 0]} fill="#6366f1" />
      </BarChart>
    </ResponsiveContainer>
  )
}
