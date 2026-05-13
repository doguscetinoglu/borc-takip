import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/session'

export async function GET(req: NextRequest) {
  const session = await getSession()
  if (!session) return NextResponse.json({ hata: 'Yetkisiz' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const filtre = searchParams.get('filtre') // '0-30', '30-60', '60-90', '90+'

  const now = new Date()

  const musteriler = await prisma.musteri.findMany({
    where: session.rol === 'ADMIN' ? {} : { temsilciId: session.id },
    select: {
      id: true,
      kod: true,
      ad: true,
      telefon: true,
      sehir: true,
      borclar: {
        where: { durum: { in: ['BEKLIYOR', 'KISMI', 'GECIKTI'] } },
        select: { id: true, tutar: true, vadeTarihi: true, belgeTarihi: true, belgeNo: true, durum: true },
        orderBy: { vadeTarihi: 'asc' },
      },
    },
    orderBy: { ad: 'asc' },
  })

  const withAge = musteriler
    .map(m => {
      const toplamBorc = m.borclar.reduce((s, b) => s + b.tutar, 0)
      const maxGecikme = m.borclar.reduce((max, b) => {
        const days = Math.floor((now.getTime() - new Date(b.vadeTarihi).getTime()) / 86400000)
        return days > max ? days : max
      }, 0)
      return { ...m, toplamBorc, maxGecikme }
    })
    .filter(m => {
      if (!filtre || filtre === 'hepsi') return true
      const g = m.maxGecikme
      if (filtre === '0-30') return g > 0 && g <= 30
      if (filtre === '30-60') return g > 30 && g <= 60
      if (filtre === '60-90') return g > 60 && g <= 90
      if (filtre === '90+') return g > 90
      return true
    })
    .filter(m => m.toplamBorc > 0)

  return NextResponse.json(withAge)
}
