-- CreateEnum
CREATE TYPE "Rol" AS ENUM ('ADMIN', 'TEMSILCI');

-- CreateEnum
CREATE TYPE "BorcDurum" AS ENUM ('BEKLIYOR', 'KISMI', 'ODENDI', 'GECIKTI');

-- CreateTable
CREATE TABLE "Kullanici" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "sifre" TEXT NOT NULL,
    "ad" TEXT NOT NULL,
    "rol" "Rol" NOT NULL DEFAULT 'TEMSILCI',
    "aktif" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Kullanici_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Musteri" (
    "id" TEXT NOT NULL,
    "kod" TEXT NOT NULL,
    "ad" TEXT NOT NULL,
    "telefon" TEXT,
    "email" TEXT,
    "sehir" TEXT,
    "temsilciId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Musteri_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Borc" (
    "id" TEXT NOT NULL,
    "musteriId" TEXT NOT NULL,
    "belgeNo" TEXT,
    "tutar" DOUBLE PRECISION NOT NULL,
    "vadeTarihi" TIMESTAMP(3) NOT NULL,
    "belgeTarihi" TIMESTAMP(3) NOT NULL,
    "durum" "BorcDurum" NOT NULL DEFAULT 'BEKLIYOR',
    "aciklama" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Borc_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Odeme" (
    "id" TEXT NOT NULL,
    "musteriId" TEXT NOT NULL,
    "tutar" DOUBLE PRECISION NOT NULL,
    "odenmeTarihi" TIMESTAMP(3) NOT NULL,
    "yontem" TEXT,
    "aciklama" TEXT,
    "kullaniciId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Odeme_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Kullanici_email_key" ON "Kullanici"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Musteri_kod_key" ON "Musteri"("kod");

-- AddForeignKey
ALTER TABLE "Musteri" ADD CONSTRAINT "Musteri_temsilciId_fkey" FOREIGN KEY ("temsilciId") REFERENCES "Kullanici"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Borc" ADD CONSTRAINT "Borc_musteriId_fkey" FOREIGN KEY ("musteriId") REFERENCES "Musteri"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Odeme" ADD CONSTRAINT "Odeme_musteriId_fkey" FOREIGN KEY ("musteriId") REFERENCES "Musteri"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Odeme" ADD CONSTRAINT "Odeme_kullaniciId_fkey" FOREIGN KEY ("kullaniciId") REFERENCES "Kullanici"("id") ON DELETE SET NULL ON UPDATE CASCADE;
