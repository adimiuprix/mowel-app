/**
 * User Repository
 * Best Practice: Separation of Concerns dengan Repository Pattern
 */

import prisma from '@/lib/prisma'
import { Prisma } from '@prisma/client'

export class UserRepository {
  /**
   * Mencari semua users dengan pagination
   */
  async findAll(params?: {
    skip?: number
    take?: number
    orderBy?: Prisma.UserOrderByWithRelationInput
  }) {
    const { skip = 0, take = 10, orderBy = { createdAt: 'desc' } } = params || {}

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        skip,
        take,
        orderBy,
      }),
      prisma.user.count(),
    ])

    return {
      data: users,
      total,
      page: Math.floor(skip / take) + 1,
      pageSize: take,
      totalPages: Math.ceil(total / take),
    }
  }

  /**
   * Mencari user berdasarkan ID
   */
  async findById(id: string) {
    return prisma.user.findUnique({
      where: { id },
    })
  }

  /**
   * Mencari user berdasarkan email
   */
  async findByEmail(email: string) {
    return prisma.user.findUnique({
      where: { email },
    })
  }

  /**
   * Membuat user baru
   */
  async create(data: Prisma.UserCreateInput) {
    return prisma.user.create({
      data,
    })
  }

  /**
   * Update user
   */
  async update(id: string, data: Prisma.UserUpdateInput) {
    return prisma.user.update({
      where: { id },
      data,
    })
  }

  /**
   * Hapus user
   */
  async delete(id: string) {
    return prisma.user.delete({
      where: { id },
    })
  }

  /**
   * Cek apakah email sudah digunakan
   */
  async isEmailTaken(email: string, excludeUserId?: string) {
    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    })

    if (!user) return false
    if (excludeUserId && user.id === excludeUserId) return false

    return true
  }
}

// Export singleton instance
export const userRepository = new UserRepository()
