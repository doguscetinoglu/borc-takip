import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/session'
import bcrypt from 'bcryptjs'

export async function GET() {
  const session = await getSession()
  if (!session || session.rol !== 'ADMIN') {
    return NextResponse.json({ hata: 'Yetkisiz' }, { status: 401 })
  }

  const kullanicilar = await prisma.kullanici.findMany({
    orderBy: { ad: 'asc' },
    select: {
      id: true,
      email: true,
      ad: true,
      rol: true,
      aktif: true,
      createdAt: true,
      _count: { select: { musteriler: true } },
    },
  })

  return NextResponse.json(kullanicilar)
}

export async function POST(req: NextRequest) {
  const session = await getSession()
  if (!session || session.rol !== 'ADMIN') {
    return NextResponse.json({ hata: 'Yetkisiz' }, { status: 401 })
  }

  const { email, ad, sifre, rol } = await req.json()
  if (!email || !ad || !sifre) {
    return NextResponse.json({ hata: 'Tüm alanlar gerekli.' }, { status: 400 })
  }

  const mevcut = await prisma.kullanici.findUnique({ where: { email } })
  if (mevcut) {
    return NextResponse.json({ hata: 'Bu e-posta zaten kayıtlı.' }, { status: 409 })
  }

  const hash = await bcrypt.hash(sifre, 12)
  const kullanici = await prisma.kullanici.create({
    data: { email, ad, sifre: hash, rol: rol ?? 'TEMSILCI' },
    select: { id: true, email: true, ad: true, rol: true, aktif: true },
  })

  return NextResponse.json(kullanici, { status: 201 })
}
