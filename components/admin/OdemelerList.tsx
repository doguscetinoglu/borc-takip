'use client'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { formatCurrency, formatDate } from '@/lib/utils'

type Odeme = {
  id: string
  tutar: number
  odenmeTarihi: string
  yontem: string | null
  aciklama: string | null
  musteri: { id: string; ad: string; kod: string }
  kaydeden: { ad: string } | null
}

export function OdemelerList() {
  const [odemeler, setOdemeler] = useState<Odeme[]>([])
  const [yukleniyor, setYukleniyor] = useState(true)

  useEffect(() => {
    fetch('/api/admin/odemeler')
      .then(r => r.json())
      .then(d => { setOdemeler(d); setYukleniyor(false) })
      .catch(() => setYukleniyor(false))
  }, [])

  const toplam = odemeler.reduce((s, o) => s + o.tutar, 0)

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
          <h2 className="text-sm font-semibold text-foreground">{odemeler.length} ödeme kaydı</h2>
          <p className="text-xs text-muted-foreground">Toplam: <span className="text-emerald-500 font-bold">{formatCurrency(toplam)}</span></p>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th className="text-left px-5 py-3 text-xs font-medium text-muted-foreground">Müşteri</th>
              <th className="text-right px-5 py-3 text-xs font-medium text-muted-foreground">Tutar</th>
              <th className="text-left px-5 py-3 text-xs font-medium text-muted-foreground">Tarih</th>
              <th className="text-left px-5 py-3 text-xs font-medium text-muted-foreground">Yöntem</th>
              <th className="text-left px-5 py-3 text-xs font-medium text-muted-foreground">Kaydeden</th>
              <th className="text-left px-5 py-3 text-xs font-medium text-muted-foreground">Not</th>
            </tr>
          </thead>
          <tbody>
            {odemeler.map((o, i) => (
              <motion.tr
                key={o.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.02 }}
                className="border-b border-border/50 hover:bg-muted/20 transition-colors"
              >
                <td className="px-5 py-3.5">
                  <p className="font-medium text-foreground">{o.musteri.ad}</p>
                  <p className="text-xs text-muted-foreground">{o.musteri.kod}</p>
                </td>
                <td className="px-5 py-3.5 text-right">
                  <span className="font-bold text-emerald-500 dark:text-emerald-400 tabular-nums">
                    {formatCurrency(o.tutar)}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-muted-foreground">{formatDate(o.odenmeTarihi)}</td>
                <td className="px-5 py-3.5">
                  {o.yontem ? (
                    <span className="px-2 py-0.5 rounded-full bg-muted text-xs font-medium text-foreground">
                      {o.yontem}
                    </span>
                  ) : '—'}
                </td>
                <td className="px-5 py-3.5 text-muted-foreground">{o.kaydeden?.ad ?? '—'}</td>
                <td className="px-5 py-3.5 text-muted-foreground text-xs">{o.aciklama ?? '—'}</td>
              </motion.tr>
            ))}
            {odemeler.length === 0 && (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center text-muted-foreground text-sm">
                  Henüz ödeme kaydı yok.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
