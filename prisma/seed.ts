import 'dotenv/config'
import { PrismaClient } from '../app/generated/prisma/client'
import { PrismaNeon } from '@prisma/adapter-neon'
import bcrypt from 'bcryptjs'

const adapter = new PrismaNeon({ connectionString: process.env.DATABASE_URL! })
const prisma = new PrismaClient({ adapter })

async function main() {
  // Admin kullanıcı
  const adminSifre = await bcrypt.hash('admin123', 12)
  const admin = await prisma.kullanici.upsert({
    where: { email: 'admin@sirket.com' },
    update: {},
    create: { email: 'admin@sirket.com', ad: 'Yönetici', sifre: adminSifre, rol: 'ADMIN' },
  })

  // Temsilci
  const temsilciSifre = await bcrypt.hash('temsilci123', 12)
  const temsilci = await prisma.kullanici.upsert({
    where: { email: 'temsilci@sirket.com' },
    update: {},
    create: { email: 'temsilci@sirket.com', ad: 'Ahmet Yılmaz', sifre: temsilciSifre, rol: 'TEMSILCI' },
  })

  // Örnek müşteriler
  const musteriler = [
    { kod: 'MST001', ad: 'ABC Tekstil A.Ş.', sehir: 'İstanbul', telefon: '0212 555 0001' },
    { kod: 'MST002', ad: 'XYZ İnşaat Ltd.', sehir: 'Ankara', telefon: '0312 555 0002' },
    { kod: 'MST003', ad: 'Demir Makine San.', sehir: 'Bursa', telefon: '0224 555 0003' },
    { kod: 'MST004', ad: 'Yıldız Gıda A.Ş.', sehir: 'İzmir', telefon: '0232 555 0004' },
  ]

  for (const m of musteriler) {
    await prisma.musteri.upsert({
      where: { kod: m.kod },
      update: {},
      create: { ...m, temsilciId: temsilci.id },
    })
  }

  const now = new Date()

  // Örnek borçlar
  const musteri1 = await prisma.musteri.findUnique({ where: { kod: 'MST001' } })
  if (musteri1) {
    await prisma.borc.createMany({
      data: [
        {
          musteriId: musteri1.id,
          belgeNo: 'FTR-2024-001',
          tutar: 45000,
          belgeTarihi: new Date(now.getTime() - 90 * 86400000),
          vadeTarihi: new Date(now.getTime() - 60 * 86400000),
          durum: 'GECIKTI',
        },
        {
          musteriId: musteri1.id,
          belgeNo: 'FTR-2024-002',
          tutar: 28000,
          belgeTarihi: new Date(now.getTime() - 45 * 86400000),
          vadeTarihi: new Date(now.getTime() - 15 * 86400000),
          durum: 'BEKLIYOR',
        },
      ],
    })
  }

  const musteri2 = await prisma.musteri.findUnique({ where: { kod: 'MST002' } })
  if (musteri2) {
    await prisma.borc.createMany({
      data: [
        {
          musteriId: musteri2.id,
          belgeNo: 'FTR-2024-010',
          tutar: 72000,
          belgeTarihi: new Date(now.getTime() - 120 * 86400000),
          vadeTarihi: new Date(now.getTime() - 100 * 86400000),
          durum: 'GECIKTI',
        },
      ],
    })
  }

  const musteri3 = await prisma.musteri.findUnique({ where: { kod: 'MST003' } })
  if (musteri3) {
    await prisma.borc.createMany({
      data: [
        {
          musteriId: musteri3.id,
          belgeNo: 'FTR-2024-020',
          tutar: 18500,
          belgeTarihi: new Date(now.getTime() - 20 * 86400000),
          vadeTarihi: new Date(now.getTime() + 10 * 86400000),
          durum: 'BEKLIYOR',
        },
      ],
    })

    // Örnek ödeme
    await prisma.odeme.create({
      data: {
        musteriId: musteri3.id,
        tutar: 10000,
        odenmeTarihi: new Date(now.getTime() - 5 * 86400000),
        yontem: 'Havale',
        aciklama: 'Kısmi ödeme',
        kullaniciId: admin.id,
      },
    })
  }

  console.log('Seed tamamlandı.')
  console.log('Admin: admin@sirket.com / admin123')
  console.log('Temsilci: temsilci@sirket.com / temsilci123')
}

main().catch(console.error).finally(() => prisma.$disconnect())
