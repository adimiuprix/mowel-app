/**
 * One-time script to sync all user balances
 * Run: npx tsx scripts/sync-balance.ts
 */

import { prisma } from '../lib/prisma'
import { syncUserBalance } from '../lib/db/token-package'

async function main() {
  console.log('Starting balance sync...')
  
  // Get all users with token packages
  const users = await prisma.userTokenPackage.findMany({
    select: {
      userId: true,
    },
    distinct: ['userId'],
  })
  
  console.log(`Found ${users.length} users with token packages`)
  
  let synced = 0
  let failed = 0
  
  for (const { userId } of users) {
    try {
      console.log(`Syncing balance for user: ${userId}`)
      const balance = await syncUserBalance(userId)
      console.log(`  ✓ Balance synced: Rp ${balance.amountIdr.toLocaleString('id-ID')}`)
      synced++
    } catch (error) {
      console.error(`  ✗ Failed to sync user ${userId}:`, error)
      failed++
    }
  }
  
  console.log('\nSync completed!')
  console.log(`  Synced: ${synced}`)
  console.log(`  Failed: ${failed}`)
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
