'use client'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Search, AlertCircle, CheckCircle } from 'lucide-react'
import { formatCurrency, cn } from '@/lib/utils'

type Musteri = {
  id: string
  kod: string
  ad: string
  telefon: string | null
  email: string | null
  sehir: string | null
  temsilci: { id: string; ad: string } | null
  toplamBorc: number
  toplamOdeme: number
  borcSayisi: number
  gecikmisBorcSayisi: number
}

export function MusterilerList() {
  const [musteriler, setMusteriler] = useState<Musteri[]>([])
  const [arama, setArama] = useState('')
  const [yukleniyor, setYukleniyor] = useState(true)

  useEffect(() => {
    fetch('/api/admin/musteriler')
      .then(r => r.json())
      .then(d => { setMusteriler(d); setYukleniyor(false) })
      .catch(() => setYukleniyor(false))
  }, [])

  const filtered = musteriler.filter(m =>
    m.ad.toLowerCase().includes(arama.toLowerCase()) ||
    m.kod.toLowerCase().includes(arama.toLowerCase()) ||
    (m.sehir?.toLowerCase().includes(arama.toLowerCase()) ?? false)
  )

  if (yukleniyor) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-foreground">{musteriler.length} müşteri</h2>
          <p className="text-xs text-muted-foreground">Tüm müşteri borç durumu</p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            value={arama}
            onChange={e => setArama(e.target.value)}
            placeholder="Müşteri ara..."
            className="pl-9 pr-4 py-2 rounded-xl border border-border bg-card text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-indigo-500 w-64"
          />
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th className="text-left px-5 py-3 text-xs font-medium text-muted-foreground">Müşteri</th>
              <th className="text-left px-5 py-3 text-xs font-medium text-muted-foreground">Temsilci</th>
              <th className="text-right px-5 py-3 text-xs font-medium text-muted-foreground">Toplam Borç</th>
              <th className="text-right px-5 py-3 text-xs font-medium text-muted-foreground">Tahsilat</th>
              <th className="text-center px-5 py-3 text-xs font-medium text-muted-foreground">Durum</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((m, i) => (
              <motion.tr
                key={m.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.02, duration: 0.3 }}
                className="border-b border-border/50 hover:bg-muted/20 transition-colors"
              >
                <td className="px-5 py-3.5">
                  <div>
                    <p className="font-medium text-foreground">{m.ad}</p>
                    <p className="text-xs text-muted-foreground">{m.kod} {m.sehir && `• ${m.sehir}`}</p>
                  </div>
                </td>
                <td className="px-5 py-3.5 text-muted-foreground">
                  {m.temsilci?.ad ?? <span className="text-muted-foreground/50">—</span>}
                </td>
                <td className="px-5 py-3.5 text-right">
                  <span className={cn('font-bold tabular-nums', m.toplamBorc > 0 ? 'text-foreground' : 'text-muted-foreground')}>
                    {formatCurrency(m.toplamBorc)}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-right">
                  <span className="font-medium text-emerald-500 dark:text-emerald-400 tabular-nums">
                    {formatCurrency(m.toplamOdeme)}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-center">
                  {m.gecikmisBorcSayisi > 0 ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium">
                      <AlertCircle className="w-3 h-3" />
                      {m.gecikmisBorcSayisi} gecikmiş
                    </span>
                  ) : m.borcSayisi > 0 ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-medium">
                      {m.borcSayisi} açık
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium">
                      <CheckCircle className="w-3 h-3" />
                      Temiz
                    </span>
                  )}
                </td>
              </motion.tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-muted-foreground text-sm">
                  {arama ? 'Aranan müşteri bulunamadı.' : 'Henüz müşteri yok.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
