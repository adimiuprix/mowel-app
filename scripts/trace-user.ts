import { prisma } from '../lib/prisma'

async function main() {
  const user = await prisma.user.findUnique({
    where: { email: 'olwon@gmail.com' },
    include: {
      tokenPackages: {
        include: { package: true },
        orderBy: { purchasedAt: 'desc' },
      },
      apiKeys: {
        orderBy: { createdAt: 'desc' },
      },
    },
  })

  if (!user) {
    console.log('User not found: olwon@gmail.com')
    return
  }

  const now = new Date()

  console.log('=== USER ===')
  console.log('ID     :', user.id)
  console.log('Name   :', user.name)
  console.log('Email  :', user.email)
  console.log('Created:', user.createdAt)

  console.log('\n=== TOKEN PACKAGES (' + user.tokenPackages.length + ') ===')
  if (user.tokenPackages.length === 0) console.log('None')
  user.tokenPackages.forEach(p => {
    const isExpired = p.expiresAt ? p.expiresAt <= now : false
    console.log(`\n  [ID:${p.id}] ${p.package.name}`)
    console.log('  status        :', p.status, isExpired ? '(EXPIRED)' : '')
    console.log('  paymentStatus :', p.paymentStatus)
    console.log('  tokensRemaining:', p.tokensRemaining.toLocaleString(), '/', p.tokenCount.toLocaleString())
    console.log('  purchasedAt   :', p.purchasedAt)
    console.log('  expiresAt     :', p.expiresAt)
  })

  const activePackages = user.tokenPackages.filter(
    p => p.status === 'active' && p.paymentStatus === 'success' && p.expiresAt && p.expiresAt > now
  )
  const totalActiveTokens = activePackages.reduce((sum, p) => sum + p.tokensRemaining, 0)
  console.log('\n  Active packages    :', activePackages.length)
  console.log('  Total active tokens:', totalActiveTokens.toLocaleString())

  console.log('\n=== API KEYS (' + user.apiKeys.length + ') ===')
  if (user.apiKeys.length === 0) console.log('None')
  user.apiKeys.forEach(k => {
    const isExpired = k.expiresAt ? k.expiresAt <= now : false
    console.log(`\n  [${k.id}] ${k.name}`)
    const masked = k.key.replace(/^(mowel_(?:live|test)_)(.{4}).*(.{4})$/, '$1$2****...**$3')
    console.log('  maskedKey        :', masked)
    console.log('  active            :', k.isActive)
    console.log('  packageId         :', k.packageId ?? 'all packages')
    console.log('  hasUnlimitedQuota :', k.hasUnlimitedQuota)
    console.log('  quotaUsed         :', k.quotaUsed.toLocaleString(), '/', k.quotaLimit ? k.quotaLimit.toLocaleString() : 'unlimited')
    console.log('  expiresAt         :', k.expiresAt ?? 'never', isExpired ? '(EXPIRED)' : '')
    console.log('  canQueryQuota     :', k.canQueryUserQuota)
    console.log('  lastUsedAt        :', k.lastUsedAt ?? 'never')
  })
}

main().catch(console.error).finally(() => prisma.$disconnect())
