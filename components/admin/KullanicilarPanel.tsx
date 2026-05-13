'use client'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { UserPlus, ShieldCheck, User, Users } from 'lucide-react'
import { formatDate } from '@/lib/utils'

type Kullanici = {
  id: string
  email: string
  ad: string
  rol: 'ADMIN' | 'TEMSILCI'
  aktif: boolean
  createdAt: string
  _count: { musteriler: number }
}

export function KullanicilarPanel() {
  const [kullanicilar, setKullanicilar] = useState<Kullanici[]>([])
  const [yukleniyor, setYukleniyor] = useState(true)
  const [formAcik, setFormAcik] = useState(false)
  const [form, setForm] = useState({ ad: '', email: '', sifre: '', rol: 'TEMSILCI' })
  const [hata, setHata] = useState('')
  const [kaydediliyor, setKaydediliyor] = useState(false)

  useEffect(() => {
    fetch('/api/admin/kullanicilar')
      .then(r => r.json())
      .then(d => { setKullanicilar(d); setYukleniyor(false) })
      .catch(() => setYukleniyor(false))
  }, [])

  async function handleEkle(e: React.FormEvent) {
    e.preventDefault()
    setHata('')
    setKaydediliyor(true)
    try {
      const res = await fetch('/api/admin/kullanicilar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) { setHata(data.hata); return }
      setKullanicilar(prev => [...prev, { ...data, _count: { musteriler: 0 } }])
      setFormAcik(false)
      setForm({ ad: '', email: '', sifre: '', rol: 'TEMSILCI' })
    } catch {
      setHata('Sunucu hatası.')
    } finally {
      setKaydediliyor(false)
    }
  }

  if (yukleniyor) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-4 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-foreground">{kullanicilar.length} kullanıcı</h2>
          <p className="text-xs text-muted-foreground">Sisteme erişimi yönet</p>
        </div>
        <button
          onClick={() => setFormAcik(!formAcik)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition-colors"
        >
          <UserPlus className="w-4 h-4" />
          Yeni Kullanıcı
        </button>
      </div>

      {/* Add form */}
      {formAcik && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-indigo-500/30 bg-card p-5 shadow-sm"
        >
          <h3 className="text-sm font-semibold text-foreground mb-4">Yeni Kullanıcı Ekle</h3>
          <form onSubmit={handleEkle} className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">Ad Soyad</label>
              <input
                required
                value={form.ad}
                onChange={e => setForm(p => ({ ...p, ad: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-border bg-background text-sm text-foreground focus:outline-none focus:border-indigo-500"
                placeholder="Ad Soyad"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">E-posta</label>
              <input
                required
                type="email"
                value={form.email}
                onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-border bg-background text-sm text-foreground focus:outline-none focus:border-indigo-500"
                placeholder="email@sirket.com"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">Şifre</label>
              <input
                required
                type="password"
                value={form.sifre}
                onChange={e => setForm(p => ({ ...p, sifre: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-border bg-background text-sm text-foreground focus:outline-none focus:border-indigo-500"
                placeholder="••••••••"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">Rol</label>
              <select
                value={form.rol}
                onChange={e => setForm(p => ({ ...p, rol: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-border bg-background text-sm text-foreground focus:outline-none focus:border-indigo-500"
              >
                <option value="TEMSILCI">Satış Temsilcisi</option>
                <option value="ADMIN">Yönetici</option>
              </select>
            </div>
            {hata && <p className="col-span-2 text-sm text-red-400 bg-red-400/10 rounded-lg px-3 py-2">{hata}</p>}
            <div className="col-span-2 flex gap-2 justify-end">
              <button type="button" onClick={() => setFormAcik(false)} className="px-4 py-2 rounded-xl border border-border text-sm font-medium text-muted-foreground hover:bg-muted transition-colors">
                İptal
              </button>
              <button type="submit" disabled={kaydediliyor} className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition-colors disabled:opacity-60">
                {kaydediliyor ? 'Kaydediliyor...' : 'Kaydet'}
              </button>
            </div>
          </form>
        </motion.div>
      )}

      <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th className="text-left px-5 py-3 text-xs font-medium text-muted-foreground">Kullanıcı</th>
              <th className="text-left px-5 py-3 text-xs font-medium text-muted-foreground">Rol</th>
              <th className="text-center px-5 py-3 text-xs font-medium text-muted-foreground">Müşteri Sayısı</th>
              <th className="text-left px-5 py-3 text-xs font-medium text-muted-foreground">Kayıt Tarihi</th>
              <th className="text-center px-5 py-3 text-xs font-medium text-muted-foreground">Durum</th>
            </tr>
          </thead>
          <tbody>
            {kullanicilar.map((k, i) => (
              <motion.tr
                key={k.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.03 }}
                className="border-b border-border/50 hover:bg-muted/20 transition-colors"
              >
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-indigo-500/10">
                      {k.rol === 'ADMIN' ? (
                        <ShieldCheck className="w-4 h-4 text-indigo-400" />
                      ) : (
                        <User className="w-4 h-4 text-indigo-400" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-foreground">{k.ad}</p>
                      <p className="text-xs text-muted-foreground">{k.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3.5">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${k.rol === 'ADMIN' ? 'bg-violet-500/10 text-violet-400 border border-violet-500/20' : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'}`}>
                    {k.rol === 'ADMIN' ? 'Yönetici' : 'Satış Temsilcisi'}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-center">
                  <div className="flex items-center justify-center gap-1 text-muted-foreground">
                    <Users className="w-3.5 h-3.5" />
                    {k._count.musteriler}
                  </div>
                </td>
                <td className="px-5 py-3.5 text-muted-foreground">{formatDate(k.createdAt)}</td>
                <td className="px-5 py-3.5 text-center">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${k.aktif ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                    {k.aktif ? 'Aktif' : 'Pasif'}
                  </span>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
