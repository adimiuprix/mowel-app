# Prisma Configuration - Best Practices

## 🚀 Setup Awal

### 1. Install Dependencies
Semua dependencies sudah terinstall di `package.json`.

### 2. Konfigurasi Environment
Copy `.env.example` ke `.env.local` dan sesuaikan dengan database Anda:

```bash
DATABASE_URL="postgresql://username:password@localhost:5432/mowel_app?schema=public"
```

### 3. Generate Prisma Client
```bash
npm run db:generate
```

### 4. Push Schema ke Database (Development)
```bash
npm run db:push
```

Atau gunakan migrations (Production):
```bash
npm run db:migrate
```

### 5. Seed Database
```bash
npm run db:seed
```

---

## 📋 Available Commands

| Command | Description |
|---------|-------------|
| `npm run db:generate` | Generate Prisma Client |
| `npm run db:push` | Push schema ke database (dev mode) |
| `npm run db:migrate` | Buat migration baru |
| `npm run db:migrate:deploy` | Deploy migrations (production) |
| `npm run db:seed` | Seed database dengan data dummy |
| `npm run db:studio` | Buka Prisma Studio (GUI) |
| `npm run db:reset` | Reset database & run seeds |

---

## 🏗️ Architecture & Best Practices

### 1. Prisma Client Singleton (`lib/prisma.ts`)
Mencegah multiple instance di development mode (hot reload):

```typescript
import prisma from '@/lib/prisma'

const users = await prisma.user.findMany()
```

### 2. Repository Pattern (`lib/repositories/`)
Memisahkan database logic dari business logic:

```typescript
import { userRepository } from '@/lib/repositories/user.repository'

const users = await userRepository.findAll({ take: 10 })
```

### 3. Type Safety (`lib/types/prisma.ts`)
Error handling dan custom types:

```typescript
import { handlePrismaError } from '@/lib/types/prisma'

try {
  await prisma.user.create({ ... })
} catch (error) {
  const { message, code } = handlePrismaError(error)
}
```

### 4. API Routes (`app/api/`)
Menggunakan repository pattern untuk clean code.

---

## 🎯 Prisma 7.10 Features

### Preview Features Enabled
- **tracing**: OpenTelemetry tracing support
- **metrics**: Prometheus metrics support

### Connection Pooling
Prisma 7.10 menggunakan connection pooling otomatis.

### Type Safety
Full TypeScript support dengan auto-generated types.

---

## 🗃️ Schema Best Practices

### 1. Naming Conventions
```prisma
model User {
  id        String   @id @default(cuid())
  email     String   @unique
  createdAt DateTime @default(now()) @map("created_at")
  
  @@map("users")       // snake_case table name
  @@index([email])     // Index pada field yang sering di-query
}
```

### 2. Relations
```prisma
model Post {
  id       String @id @default(cuid())
  author   User   @relation(fields: [authorId], references: [id], onDelete: Cascade)
  authorId String
  
  @@index([authorId])
}

model User {
  id    String @id @default(cuid())
  posts Post[]
}
```

### 3. Enums
```prisma
enum Role {
  USER
  ADMIN
  MODERATOR
}

model User {
  role Role @default(USER)
}
```

---

## 🔒 Security Best Practices

### 1. Environment Variables
Jangan commit `.env` atau `.env.local`. Gunakan `.env.example`.

### 2. Input Validation
Selalu validasi input sebelum query:

```typescript
if (!email || !isValidEmail(email)) {
  throw new Error('Invalid email')
}
```

### 3. SQL Injection Protection
Prisma otomatis melindungi dari SQL injection.

### 4. Sensitive Data
Jangan log query yang mengandung password atau token.

---

## 📊 Performance Tips

### 1. Select Only Needed Fields
```typescript
const user = await prisma.user.findUnique({
  where: { id },
  select: { id: true, email: true } // Hanya select yang dibutuhkan
})
```

### 2. Use Pagination
```typescript
const users = await prisma.user.findMany({
  skip: (page - 1) * pageSize,
  take: pageSize
})
```

### 3. Use Indexes
Tambahkan `@@index` pada field yang sering di-query.

### 4. Batch Operations
```typescript
await prisma.user.createMany({
  data: [{ email: 'a@test.com' }, { email: 'b@test.com' }]
})
```

---

## 🧪 Testing

### Mock Prisma Client
```typescript
import { PrismaClient } from '@prisma/client'
import { mockDeep, mockReset, DeepMockProxy } from 'jest-mock-extended'

jest.mock('./lib/prisma', () => ({
  __esModule: true,
  default: mockDeep<PrismaClient>(),
}))
```

---

## 🚨 Troubleshooting

### Error: Prisma Client not generated
```bash
npm run db:generate
```

### Error: Can't reach database
Periksa `DATABASE_URL` di `.env.local`.

### Migration conflicts
```bash
npm run db:reset
```

---

## 📚 Resources

- [Prisma Docs](https://www.prisma.io/docs)
- [Prisma 7.10 Release Notes](https://github.com/prisma/prisma/releases/tag/7.10.0)
- [Next.js + Prisma Guide](https://www.prisma.io/docs/guides/database/using-prisma-with-nextjs)
