import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/session'

export async function GET() {
  const session = await getSession()
  if (!session || session.rol !== 'ADMIN') {
    return NextResponse.json({ hata: 'Yetkisiz' }, { status: 401 })
  }

  const odemeler = await prisma.odeme.findMany({
    orderBy: { odenmeTarihi: 'desc' },
    take: 100,
    select: {
      id: true,
      tutar: true,
      odenmeTarihi: true,
      yontem: true,
      aciklama: true,
      createdAt: true,
      musteri: { select: { id: true, ad: true, kod: true } },
      kaydeden: { select: { ad: true } },
    },
  })

  return NextResponse.json(odemeler)
}

export async function POST(req: NextRequest) {
  const session = await getSession()
  if (!session || session.rol !== 'ADMIN') {
    return NextResponse.json({ hata: 'Yetkisiz' }, { status: 401 })
  }

  const body = await req.json()
  const odeme = await prisma.odeme.create({
    data: {
      musteriId: body.musteriId,
      tutar: Number(body.tutar),
      odenmeTarihi: new Date(body.odenmeTarihi),
      yontem: body.yontem ?? null,
      aciklama: body.aciklama ?? null,
      kullaniciId: session.id,
    },
  })
  return NextResponse.json(odeme, { status: 201 })
}
