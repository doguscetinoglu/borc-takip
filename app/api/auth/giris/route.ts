import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { createSession } from '@/lib/session'
import bcrypt from 'bcryptjs'

export async function POST(req: NextRequest) {
  try {
    const { email, sifre } = await req.json()
    if (!email || !sifre) {
      return NextResponse.json({ hata: 'E-posta ve şifre gerekli.' }, { status: 400 })
    }

    const kullanici = await prisma.kullanici.findUnique({ where: { email } })
    if (!kullanici || !kullanici.aktif) {
      return NextResponse.json({ hata: 'E-posta veya şifre hatalı.' }, { status: 401 })
    }

    const eslesme = await bcrypt.compare(sifre, kullanici.sifre)
    if (!eslesme) {
      return NextResponse.json({ hata: 'E-posta veya şifre hatalı.' }, { status: 401 })
    }

    await createSession({
      id: kullanici.id,
      email: kullanici.email,
      ad: kullanici.ad,
      rol: kullanici.rol as 'ADMIN' | 'TEMSILCI',
    })

    return NextResponse.json({ rol: kullanici.rol })
  } catch {
    return NextResponse.json({ hata: 'Sunucu hatası.' }, { status: 500 })
  }
}
