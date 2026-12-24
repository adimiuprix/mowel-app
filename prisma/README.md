# Prisma Database Schema & Seeding

## 📁 File Structure

```
prisma/
├── schema.prisma           # Database schema definition
├── seed.ts                 # Main seed orchestrator (entry point)
├── seed-users.ts           # Users seed module
├── seed-models.ts          # AI Models seed module
├── seed-token-packages.ts  # Token Packages seed module
└── migrations/             # Database migrations
```

## 🌱 Database Seeding

### Modular Seed Architecture

The seeding system uses a **modular approach** where:

- **`seed.ts`** - Main orchestrator that runs all seed modules
- **`seed-*.ts`** - Individual modules for each entity type (users, models, packages)

Each module exports a function that takes a `PrismaClient` instance and handles seeding for its specific domain.

### Running Seeds

**Full database seed (recommended):**
```bash
npx prisma db seed
```

This will seed:
- 2 test users (admin@mowel.app, user@mowel.app)
- 9 AI models (GPT-4, Claude 3, Gemini, etc.)
- 6 token packages (25k to 1M IDR)

**Reset database and reseed:**
```bash
npx prisma migrate reset
```

This will:
1. Drop the database
2. Recreate it
3. Run all migrations
4. Run the seed automatically

### Manual Migration

**Create a new migration:**
```bash
npx prisma migrate dev --name your_migration_name
```

**Apply pending migrations:**
```bash
npx prisma migrate deploy
```

**Generate Prisma Client after schema changes:**
```bash
npx prisma generate
```

## 🗂️ Seed Modules

### Users (`seed-users.ts`)
Seeds initial test users for development.

### Models (`seed-models.ts`)
Seeds AI model catalog with pricing and capabilities:
- OpenAI (GPT-4 Turbo, GPT-3.5)
- Anthropic (Claude 3 Opus, Sonnet, Haiku)
- Google (Gemini 1.5 Pro, Flash)
- DeepSeek Chat
- DALL-E 3 (image generation)

### Token Packages (`seed-token-packages.ts`)
Seeds token purchase packages:
- 1.25M tokens - Rp 25.000
- 2.5M tokens - Rp 50.000
- 5M tokens - Rp 100.000 (most popular)
- 12.5M tokens - Rp 250.000
- 25M tokens - Rp 500.000
- 50M tokens - Rp 1.000.000

## 📝 Adding New Seed Data

To add a new seed module:

1. Create `prisma/seed-your-entity.ts`
2. Export an async function: `export async function seedYourEntity(prisma: PrismaClient)`
3. Import and call it in `prisma/seed.ts`

Example:
```typescript
// seed-your-entity.ts
import { PrismaClient } from '@prisma/client'

export async function seedYourEntity(prisma: PrismaClient) {
  console.log('🔧 Seeding your entity...')
  
  // Your seed logic here
  
  console.log('   ✓ Seeded successfully')
}

// Add to seed.ts:
import { seedYourEntity } from './seed-your-entity'

async function main() {
  // ... other seeds
  await seedYourEntity(prisma)
}
```

## 🔄 Best Practices

1. **Use `upsert`** - Prevents duplicate entries on re-runs
2. **Modular separation** - Each entity type in its own file
3. **Idempotent seeds** - Safe to run multiple times
4. **Meaningful logs** - Clear console output for each step
5. **Error handling** - Graceful failures with descriptive messages

## 🚀 Production Deployment

For production, you typically:

1. Run migrations: `npx prisma migrate deploy`
2. Skip test user seeds (or use production data)
3. Seed only necessary data (models, packages)

Consider creating a separate `seed-production.ts` for production-specific data.
