/**
 * Environment Variables Validation
 * Memastikan semua environment variables yang diperlukan ada
 */

function getEnvVar(key: string, defaultValue?: string): string {
  const value = process.env[key] || defaultValue

  if (!value) {
    throw new Error(`❌ Missing required environment variable: ${key}`)
  }

  return value
}

function validateUrl(url: string, name: string): void {
  try {
    new URL(url)
  } catch {
    throw new Error(`❌ Invalid URL for ${name}: ${url}`)
  }
}

// Validate DATABASE_URL
const databaseUrl = getEnvVar('DATABASE_URL')
validateUrl(databaseUrl, 'DATABASE_URL')

// Validate DIRECT_URL (optional)
const directUrl = process.env.DIRECT_URL
if (directUrl) {
  validateUrl(directUrl, 'DIRECT_URL')
}

// Export validated environment variables
export const env = {
  DATABASE_URL: databaseUrl,
  DIRECT_URL: directUrl || databaseUrl,
  NODE_ENV: process.env.NODE_ENV || 'development',
  IS_PRODUCTION: process.env.NODE_ENV === 'production',
  IS_DEVELOPMENT: process.env.NODE_ENV !== 'production',
} as const

// Log environment status (non-sensitive)
if (env.IS_DEVELOPMENT) {
  console.log('🌍 Environment:', {
    NODE_ENV: env.NODE_ENV,
    DATABASE: databaseUrl.includes('localhost') ? 'Local' : 'Remote',
  })
}

export default env
