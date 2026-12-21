/**
 * Custom Prisma Types & Utilities
 */

import { Prisma } from '@prisma/client'

// Prisma Error Types
export type PrismaErrorCode =
  | 'P2000' // Value too long
  | 'P2001' // Record not found
  | 'P2002' // Unique constraint violation
  | 'P2003' // Foreign key constraint violation
  | 'P2025' // Record not found in operation

export function isPrismaError(
  error: unknown
): error is Prisma.PrismaClientKnownRequestError {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    typeof (error as any).code === 'string'
  )
}

export function handlePrismaError(error: unknown): {
  message: string
  code?: string
} {
  if (isPrismaError(error)) {
    switch (error.code) {
      case 'P2002':
        return {
          message: 'Data sudah ada. Silakan gunakan data yang berbeda.',
          code: error.code,
        }
      case 'P2025':
        return {
          message: 'Data tidak ditemukan.',
          code: error.code,
        }
      case 'P2003':
        return {
          message: 'Data terkait tidak ditemukan.',
          code: error.code,
        }
      default:
        return {
          message: 'Terjadi kesalahan database.',
          code: error.code,
        }
    }
  }

  return {
    message: 'Terjadi kesalahan yang tidak diketahui.',
  }
}
