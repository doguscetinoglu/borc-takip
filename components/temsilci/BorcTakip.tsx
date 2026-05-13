'use client'
import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  AlertTriangle, Phone, MapPin, TrendingDown, Filter,
  Clock, AlertCircle, CheckCircle2, ChevronDown, ChevronUp,
} from 'lucide-react'
import { formatCurrency, formatDate, getDebtAgeDays, getDebtAgeLabel, cn } from '@/lib/utils'

type Borc = {
  id: string
  tutar: number
  vadeTarihi: string
  belgeTarihi: string
  belgeNo: string | null
  durum: string
}

type Musteri = {
  id: string
  kod: string
  ad: string
  telefon: string | null
  sehir: string | null
  toplamBorc: number
  maxGecikme: number
  borclar: Borc[]
}

type Filtre = 'hepsi' | '0-30' | '30-60' | '60-90' | '90+'

const filtreler: { key: Filtre; label: string; color: string; activeBg: string }[] = [
  { key: 'hepsi', label: 'Tümü', color: 'text-muted-foreground', activeBg: 'bg-indigo-500 text-white' },
  { key: '0-30', label: '0–30 Gün', color: 'text-amber-400', activeBg: 'bg-amber-500 text-white' },
  { key: '30-60', label: '30–60 Gün', color: 'text-orange-400', activeBg: 'bg-orange-500 text-white' },
  { key: '60-90', label: '60–90 Gün', color: 'text-red-400', activeBg: 'bg-red-500 text-white' },
  { key: '90+', label: '90+ Gün', color: 'text-red-600', activeBg: 'bg-red-700 text-white' },
]

export function BorcTakip() {
  const [musteriler, setMusteriler] = useState<Musteri[]>([])
  const [filtre, setFiltre] = useState<Filtre>('hepsi')
  const [yukleniyor, setYukleniyor] = useState(true)
  const [acik, setAcik] = useState<Set<string>>(new Set())

  useEffect(() => {
    setYukleniyor(true)
    fetch(`/api/temsilci/borclar?filtre=${filtre}`)
      .then(r => r.json())
      .then(d => { setMusteriler(d); setYukleniyor(false) })
      .catch(() => setYukleniyor(false))
  }, [filtre])

  const alarmlilar = musteriler.filter(m => m.maxGecikme > 30)
  const toplamBorc = musteriler.reduce((s, m) => s + m.toplamBorc, 0)

  function toggleAcik(id: string) {
    setAcik(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <div className="space-y-5 max-w-6xl mx-auto">
      {/* Alarm banner */}
      <AnimatePresence>
        {alarmlilar.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="flex items-center gap-3 px-4 py-3 rounded-2xl border border-red-500/30 bg-red-500/10"
          >
            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-red-500/20 shrink-0">
              <AlertTriangle className="w-4 h-4 text-red-400 alarm-pulse" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-red-400">
                {alarmlilar.length} müşteride 30+ gün gecikmiş borç var
              </p>
              <p className="text-xs text-red-400/70 truncate">
                {alarmlilar.slice(0, 3).map(m => m.ad).join(', ')}{alarmlilar.length > 3 ? ` ve ${alarmlilar.length - 3} diğeri` : ''}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Summary + filters */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <p className="text-2xl font-bold text-foreground tabular-nums">{formatCurrency(toplamBorc)}</p>
          <p className="text-xs text-muted-foreground">{musteriler.length} müşteri · toplam açık borç</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Filter className="w-4 h-4 text-muted-foreground" />
          {filtreler.map(f => (
            <button
              key={f.key}
              onClick={() => setFiltre(f.key)}
              className={cn(
                'px-3 py-1.5 rounded-full text-xs font-medium border transition-all duration-200',
                filtre === f.key
                  ? f.activeBg + ' border-transparent shadow-sm'
                  : 'border-border bg-card text-muted-foreground hover:bg-muted'
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Customer cards */}
      {yukleniyor ? (
        <div className="flex items-center justify-center h-48">
          <div className="w-8 h-8 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
        </div>
      ) : musteriler.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-48 gap-2">
          <CheckCircle2 className="w-10 h-10 text-emerald-400" />
          <p className="text-muted-foreground text-sm">Bu filtrede borç bulunamadı.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {musteriler.map((m, i) => {
            const gecikme = getDebtAgeLabel(m.maxGecikme)
            const isAcik = acik.has(m.id)
            const alarm = m.maxGecikme > 30

            return (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03, duration: 0.3 }}
                className={cn(
                  'rounded-2xl border bg-card shadow-sm overflow-hidden transition-all duration-200',
                  alarm
                    ? 'border-red-500/30'
                    : m.maxGecikme > 0
                    ? 'border-amber-500/20'
                    : 'border-border'
                )}
              >
                {/* Card header */}
                <div
                  className="flex items-center gap-4 px-5 py-4 cursor-pointer hover:bg-muted/20 transition-colors"
                  onClick={() => toggleAcik(m.id)}
                >
                  {/* Alarm indicator */}
                  <div className={cn(
                    'w-2 h-2 rounded-full shrink-0',
                    m.maxGecikme > 90 ? 'bg-red-500 alarm-pulse' :
                    m.maxGecikme > 60 ? 'bg-red-400' :
                    m.maxGecikme > 30 ? 'bg-orange-400' :
                    m.maxGecikme > 0 ? 'bg-amber-400' :
                    'bg-emerald-400'
                  )} />

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-foreground">{m.ad}</p>
                      <span className="text-xs text-muted-foreground">{m.kod}</span>
                      {alarm && (
                        <span className="flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-red-500/10 text-red-400 text-[10px] font-medium border border-red-500/20">
                          <AlertCircle className="w-2.5 h-2.5" />
                          Alarm
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 mt-0.5">
                      {m.telefon && (
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Phone className="w-3 h-3" />
                          {m.telefon}
                        </span>
                      )}
                      {m.sehir && (
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                          <MapPin className="w-3 h-3" />
                          {m.sehir}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="text-right">
                    <p className={cn('text-lg font-bold tabular-nums', alarm ? 'text-red-400' : 'text-foreground')}>
                      {formatCurrency(m.toplamBorc)}
                    </p>
                    <span className={cn('text-xs font-medium', gecikme.color)}>
                      {gecikme.label}
                    </span>
                  </div>

                  {isAcik
                    ? <ChevronUp className="w-4 h-4 text-muted-foreground shrink-0" />
                    : <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" />
                  }
                </div>

                {/* Expanded detail */}
                <AnimatePresence>
                  {isAcik && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="border-t border-border bg-muted/20">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="border-b border-border/50">
                              <th className="text-left px-5 py-2.5 text-xs font-medium text-muted-foreground">Belge No</th>
                              <th className="text-left px-5 py-2.5 text-xs font-medium text-muted-foreground">Belge Tarihi</th>
                              <th className="text-left px-5 py-2.5 text-xs font-medium text-muted-foreground">Vade Tarihi</th>
                              <th className="text-right px-5 py-2.5 text-xs font-medium text-muted-foreground">Tutar</th>
                              <th className="text-center px-5 py-2.5 text-xs font-medium text-muted-foreground">Gecikme</th>
                            </tr>
                          </thead>
                          <tbody>
                            {m.borclar.map(b => {
                              const days = getDebtAgeDays(b.vadeTarihi)
                              const age = getDebtAgeLabel(days)
                              return (
                                <tr key={b.id} className="border-b border-border/30 last:border-0">
                                  <td className="px-5 py-2.5 text-muted-foreground font-mono text-xs">
                                    {b.belgeNo ?? '—'}
                                  </td>
                                  <td className="px-5 py-2.5 text-muted-foreground text-xs">
                                    {formatDate(b.belgeTarihi)}
                                  </td>
                                  <td className="px-5 py-2.5 text-xs">
                                    <div className="flex items-center gap-1.5">
                                      <Clock className="w-3 h-3 text-muted-foreground" />
                                      {formatDate(b.vadeTarihi)}
                                    </div>
                                  </td>
                                  <td className="px-5 py-2.5 text-right font-bold tabular-nums text-foreground text-xs">
                                    {formatCurrency(b.tutar)}
                                  </td>
                                  <td className="px-5 py-2.5 text-center">
                                    <span className={cn('px-2 py-0.5 rounded-full text-xs font-medium', age.bg, age.color)}>
                                      {age.label}
                                    </span>
                                  </td>
                                </tr>
                              )
                            })}
                          </tbody>
                        </table>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )
          })}
        </div>
      )}
    </div>
  )
}
