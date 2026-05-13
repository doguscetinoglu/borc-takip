import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/session'

export async function GET() {
  const session = await getSession()
  if (!session || session.rol !== 'ADMIN') {
    return NextResponse.json({ hata: 'Yetkisiz' }, { status: 401 })
  }

  const now = new Date()
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)

  const [toplamBorc, toplamOdeme, gecikmisBorclar, sonOdemeler, aylikOdemeler] = await Promise.all([
    prisma.borc.aggregate({
      where: { durum: { in: ['BEKLIYOR', 'KISMI', 'GECIKTI'] } },
      _sum: { tutar: true },
    }),
    prisma.odeme.aggregate({ _sum: { tutar: true } }),
    prisma.borc.count({ where: { vadeTarihi: { lt: now }, durum: { in: ['BEKLIYOR', 'KISMI'] } } }),
    prisma.odeme.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        tutar: true,
        odenmeTarihi: true,
        yontem: true,
        musteri: { select: { ad: true, kod: true } },
        kaydeden: { select: { ad: true } },
      },
    }),
    // Son 6 ay aylık ödeme toplamları
    prisma.odeme.groupBy({
      by: ['odenmeTarihi'],
      where: { odenmeTarihi: { gte: new Date(now.getFullYear(), now.getMonth() - 5, 1) } },
      _sum: { tutar: true },
    }),
  ])

  // En yüksek borçlu müşteriler
  const topBorclu = await prisma.musteri.findMany({
    take: 5,
    select: {
      id: true,
      ad: true,
      kod: true,
      borclar: {
        where: { durum: { in: ['BEKLIYOR', 'KISMI', 'GECIKTI'] } },
        select: { tutar: true, vadeTarihi: true },
      },
    },
  })

  const gecikmisSayisi = await prisma.borc.count({
    where: { vadeTarihi: { lt: now }, durum: { in: ['BEKLIYOR', 'KISMI'] } },
  })

  const sonOtuzGunOdeme = await prisma.odeme.aggregate({
    where: { createdAt: { gte: thirtyDaysAgo } },
    _sum: { tutar: true },
  })

  return NextResponse.json({
    toplamBorc: toplamBorc._sum.tutar ?? 0,
    toplamOdeme: toplamOdeme._sum.tutar ?? 0,
    gecikmisBorclar,
    gecikmisSayisi,
    sonOtuzGunOdeme: sonOtuzGunOdeme._sum.tutar ?? 0,
    sonOdemeler,
    topBorclu: topBorclu.map(m => ({
      id: m.id,
      ad: m.ad,
      kod: m.kod,
      toplamBorc: m.borclar.reduce((s, b) => s + b.tutar, 0),
      gec: m.borclar.some(b => b.vadeTarihi < now),
    })),
    aylikOdemeler,
  })
}
