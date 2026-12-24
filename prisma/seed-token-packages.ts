/**
 * Seed Token Packages Data
 * This module is imported by seed.ts (not meant to run standalone)
 */
import { PrismaClient } from '@prisma/client'

const TOKEN_PACKAGES = [
  {
    slug: 'quota-25k',
    name: 'Kuota 1,25M Token',
    tokenCount: 1250000,
    tokenLabel: '1.250.000 Token',
    tokenCompact: '1,25M',
    priceIdr: 25000,
    subtitle: 'Uji coba endpoint & prompt awal',
    isActive: true,
    isPopular: false,
    sortOrder: 1,
    validityDays: 30,
  },
  {
    slug: 'quota-50k',
    name: 'Kuota 2,5M Token',
    tokenCount: 2500000,
    tokenLabel: '2.500.000 Token',
    tokenCompact: '2,5M',
    priceIdr: 50000,
    subtitle: 'Eksplorasi & tugas harian ringan',
    isActive: true,
    isPopular: false,
    sortOrder: 2,
    validityDays: 30,
  },
  {
    slug: 'quota-100k',
    name: 'Kuota 5M Token',
    tokenCount: 5000000,
    tokenLabel: '5.000.000 Token',
    tokenCompact: '5M',
    priceIdr: 100000,
    subtitle: 'Paling sering dipilih untuk coding',
    isActive: true,
    isPopular: true,
    sortOrder: 3,
    validityDays: 30,
  },
  {
    slug: 'quota-250k',
    name: 'Kuota 12,5M Token',
    tokenCount: 12500000,
    tokenLabel: '12.500.000 Token',
    tokenCompact: '12,5M',
    priceIdr: 250000,
    subtitle: 'Sesi coding agent & API intensif',
    isActive: true,
    isPopular: false,
    sortOrder: 4,
    validityDays: 30,
  },
  {
    slug: 'quota-500k',
    name: 'Kuota 25M Token',
    tokenCount: 25000000,
    tokenLabel: '25.000.000 Token',
    tokenCompact: '25M',
    priceIdr: 500000,
    subtitle: 'Trafik aplikasi produksi & multi-model',
    isActive: true,
    isPopular: false,
    sortOrder: 5,
    validityDays: 30,
  },
  {
    slug: 'quota-1000k',
    name: 'Kuota 50M Token',
    tokenCount: 50000000,
    tokenLabel: '50.000.000 Token',
    tokenCompact: '50M',
    priceIdr: 1000000,
    subtitle: 'Beban kerja tim & skala tinggi',
    isActive: true,
    isPopular: false,
    sortOrder: 6,
    validityDays: 30,
  },
]

export async function seedTokenPackages(prisma: PrismaClient) {
  console.log('💰 Seeding token packages...')
  
  const results = await Promise.all(
    TOKEN_PACKAGES.map((pkg) =>
      prisma.tokenPackage.upsert({
        where: { slug: pkg.slug },
        update: pkg,
        create: pkg,
      })
    )
  )
  
  console.log(`   ✓ Seeded ${results.length} token packages`)
  return results
}
