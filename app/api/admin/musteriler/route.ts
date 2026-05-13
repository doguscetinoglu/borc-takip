import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/session'

export async function GET() {
  const session = await getSession()
  if (!session || session.rol !== 'ADMIN') {
    return NextResponse.json({ hata: 'Yetkisiz' }, { status: 401 })
  }

  const musteriler = await prisma.musteri.findMany({
    orderBy: { ad: 'asc' },
    select: {
      id: true,
      kod: true,
      ad: true,
      telefon: true,
      email: true,
      sehir: true,
      temsilci: { select: { id: true, ad: true } },
      borclar: {
        where: { durum: { in: ['BEKLIYOR', 'KISMI', 'GECIKTI'] } },
        select: { tutar: true, vadeTarihi: true },
      },
      odemeler: { select: { tutar: true } },
    },
  })

  const now = new Date()
  return NextResponse.json(
    musteriler.map(m => ({
      id: m.id,
          kod: m.kod,
      ad: m.ad,
      telefon: m.telefon,
      email: m.email,
      sehir: m.sehir,
      temsilci: m.temsilci,
      toplamBorc: m.borclar.reduce((s, b) => s + b.tutar, 0),
      toplamOdeme: m.odemeler.reduce((s, o) => s + o.tutar, 0),
      borcSayisi: m.borclar.length,
      gecikmisBorcSayisi: m.borclar.filter(b => b.vadeTarihi < now).length,
    }))
  )
}

export async function POST(req: NextRequest) {
  const session = await getSession()
  if (!session || session.rol !== 'ADMIN') {
    return NextResponse.json({ hata: 'Yetkisiz' }, { status: 401 })
  }

  const body = await req.json()
  const musteri = await prisma.musteri.create({
    data: {
      kod: body.kod,
      ad: body.ad,
      telefon: body.telefon ?? null,
      email: body.email ?? null,
      sehir: body.sehir ?? null,
      temsilciId: body.temsilciId ?? null,
    },
  })
  return NextResponse.json(musteri, { status: 201 })
}
