/**
 * Create test user with API key
 * Run: npx tsx scripts/create-test-user.ts
 */
import { prisma } from '../lib/prisma'
import { generateApiKey } from '../lib/db/api-key'

async function main() {
  console.log('Creating test user and API key...\n')
  
  // Create user
  const user = await prisma.user.upsert({
    where: { email: 'yokshire@gmail.com' },
    update: {},
    create: {
      email: 'yokshire@gmail.com',
      name: 'Yorkshire User',
    },
  })
  
  console.log('✅ User created:', user.email)
  
  // Create API key
  const apiKeyValue = generateApiKey()
  const apiKey = await prisma.apiKey.create({
    data: {
      userId: user.id,
      key: apiKeyValue,
      name: 'Test Key',
      hasUnlimitedQuota: true,
      canQueryUserQuota: true,
      isActive: true,
    },
  })
  
  console.log('✅ API Key created:', apiKeyValue)
  console.log('\nℹ️  Update examples/test-api-updated.js with this key')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
