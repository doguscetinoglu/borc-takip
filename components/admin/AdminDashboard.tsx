'use client'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  TrendingDown, TrendingUp, Clock, AlertTriangle, ArrowUpRight, CheckCircle2,
} from 'lucide-react'
import { StatsCard } from './StatsCard'
import { CashFlowChart } from './CashFlowChart'
import { formatCurrency, formatDate, getDebtAgeDays, getDebtAgeLabel } from '@/lib/utils'
import { cn } from '@/lib/utils'

type Stats = {
  toplamBorc: number
  toplamOdeme: number
  gecikmisSayisi: number
  sonOtuzGunOdeme: number
  sonOdemeler: Array<{
    id: string
    tutar: number
    odenmeTarihi: string
    yontem: string | null
    musteri: { ad: string; kod: string }
    kaydeden: { ad: string } | null
  }>
  topBorclu: Array<{
    id: string
    ad: string
    kod: string
    toplamBorc: number
    gec: boolean
  }>
  aylikOdemeler: Array<{ odenmeTarihi: string; _sum: { tutar: number | null } }>
}

function buildChartData(aylikOdemeler: Stats['aylikOdemeler']) {
  const months = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara']
  const now = new Date()
  return Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    const odeme = aylikOdemeler
      .filter(o => o.odenmeTarihi.startsWith(key))
      .reduce((s, o) => s + (o._sum.tutar ?? 0), 0)
    return { ay: months[d.getMonth()], odeme, borc: 0 }
  })
}

export function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [yukleniyor, setYukleniyor] = useState(true)

  useEffect(() => {
    fetch('/api/admin/stats')
      .then(r => r.json())
      .then(d => { setStats(d); setYukleniyor(false) })
      .catch(() => setYukleniyor(false))
  }, [])

  if (yukleniyor) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
          <p className="text-sm text-muted-foreground">Veriler yükleniyor...</p>
        </div>
      </div>
    )
  }

  if (!stats) return null

  const bekleyen = Math.max(0, stats.toplamBorc - stats.toplamOdeme)
  const chartData = buildChartData(stats.aylikOdemeler)

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatsCard
          label="Toplam Açık Borç"
          value={formatCurrency(stats.toplamBorc)}
          sub="Bekleyen + gecikmiş"
          icon={TrendingDown}
          color="red"
          delay={0}
        />
        <StatsCard
          label="Toplam Tahsilat"
          value={formatCurrency(stats.toplamOdeme)}
          sub="Tüm zamanlar"
          icon={TrendingUp}
          color="emerald"
          delay={0.05}
        />
        <StatsCard
          label="Bekleyen Borç"
          value={formatCurrency(bekleyen)}
          sub="Ödenmemiş tutar"
          icon={Clock}
          color="amber"
          delay={0.1}
        />
        <StatsCard
          label="Gecikmiş Borçlar"
          value={`${stats.gecikmisSayisi} adet`}
          sub="Vade geçmiş"
          icon={AlertTriangle}
          color="violet"
          delay={0.15}
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Cash flow chart */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
          className="xl:col-span-2 rounded-2xl border border-border bg-card p-5 shadow-sm"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold text-foreground">Nakit Akışı</h2>
              <p className="text-xs text-muted-foreground">Son 6 aylık tahsilat trendi</p>
            </div>
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
              <ArrowUpRight className="w-3 h-3 text-emerald-400" />
              <span className="text-xs font-medium text-emerald-400">
                {formatCurrency(stats.sonOtuzGunOdeme)} bu ay
              </span>
            </div>
          </div>
          <CashFlowChart data={chartData} />
        </motion.div>

        {/* Top debtors */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
          className="rounded-2xl border border-border bg-card p-5 shadow-sm"
        >
          <h2 className="text-sm font-semibold text-foreground mb-4">En Yüksek Borçlular</h2>
          <div className="space-y-3">
            {stats.topBorclu.map((m, i) => (
              <div key={m.id} className="flex items-center gap-3">
                <div className="flex items-center justify-center w-7 h-7 rounded-full bg-muted text-xs font-bold text-muted-foreground shrink-0">
                  {i + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{m.ad}</p>
                  <p className="text-xs text-muted-foreground">{m.kod}</p>
                </div>
                <div className="text-right">
                  <p className={cn('text-sm font-bold tabular-nums', m.gec ? 'text-red-400' : 'text-foreground')}>
                    {formatCurrency(m.toplamBorc)}
                  </p>
                  {m.gec && (
                    <p className="text-[10px] text-red-400 font-medium">Gecikmiş</p>
                  )}
                </div>
              </div>
            ))}
            {stats.topBorclu.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">Açık borç yok</p>
            )}
          </div>
        </motion.div>
      </div>

      {/* Recent payments */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
        className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <h2 className="text-sm font-semibold text-foreground">Son Ödemeler</h2>
          <span className="text-xs text-muted-foreground">Son 10 kayıt</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left px-5 py-3 text-xs font-medium text-muted-foreground">Müşteri</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-muted-foreground">Tutar</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-muted-foreground">Tarih</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-muted-foreground">Yöntem</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-muted-foreground">Kaydeden</th>
              </tr>
            </thead>
            <tbody>
              {stats.sonOdemeler.map(o => (
                <tr key={o.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                  <td className="px-5 py-3">
                    <div>
                      <p className="font-medium text-foreground">{o.musteri.ad}</p>
                      <p className="text-xs text-muted-foreground">{o.musteri.kod}</p>
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    <span className="font-bold text-emerald-500 dark:text-emerald-400 tabular-nums">
                      {formatCurrency(o.tutar)}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-muted-foreground">{formatDate(o.odenmeTarihi)}</td>
                  <td className="px-5 py-3">
                    {o.yontem ? (
                      <span className="px-2 py-0.5 rounded-full bg-muted text-xs font-medium text-foreground">
                        {o.yontem}
                      </span>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </td>
                  <td className="px-5 py-3 text-muted-foreground">
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      {o.kaydeden?.ad ?? '—'}
                    </div>
                  </td>
                </tr>
              ))}
              {stats.sonOdemeler.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-muted-foreground text-sm">
                    Henüz ödeme kaydı yok
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  )
}
