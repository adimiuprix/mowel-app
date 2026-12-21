const config = {
  datasource: {
    url: "postgresql://root:root@localhost:5432/mowel_db?schema=public"
  },
  migrations: {
    seed: "tsx prisma/seed.ts"
  }
} as const

export default config
