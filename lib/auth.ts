/**
 * Better Auth Configuration
 * https://better-auth.com/docs/installation
 */

import { betterAuth } from "better-auth"
import { Pool } from "pg"

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
})

export const auth = betterAuth({
  database: pool,
  emailAndPassword: {
    enabled: true,
  },
  session: {
    cookieCache: {
      enabled: true,
      maxAge: 5 * 60, // 5 menit cache
    },
  },
  advanced: {
    disableCSRFCheck: process.env.NODE_ENV === "development",
    cookiePrefix: "better-auth",
  },
  // Uncomment untuk menambahkan social providers
  // socialProviders: {
  //   github: {
  //     clientId: process.env.GITHUB_CLIENT_ID as string,
  //     clientSecret: process.env.GITHUB_CLIENT_SECRET as string,
  //   },
  // },
})
