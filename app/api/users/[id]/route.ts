/**
 * User Detail API Route
 * GET /api/users/[id] - Get user by ID
 * PUT /api/users/[id] - Update user
 * DELETE /api/users/[id] - Delete user
 */

import { NextRequest, NextResponse } from 'next/server'
import { userRepository } from '@/lib/repositories/user.repository'
import { handlePrismaError } from '@/lib/types/prisma'

type Params = Promise<{ id: string }>

export async function GET(
  request: NextRequest,
  context: { params: Params }
) {
  try {
    const { id } = await context.params
    const user = await userRepository.findById(id)

    if (!user) {
      return NextResponse.json(
        { error: 'User tidak ditemukan' },
        { status: 404 }
      )
    }

    return NextResponse.json(user)
  } catch (error) {
    console.error('Error fetching user:', error)
    const errorResponse = handlePrismaError(error)

    return NextResponse.json(
      { error: errorResponse.message },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: NextRequest,
  context: { params: Params }
) {
  try {
    const { id } = await context.params
    const body = await request.json()
    const { email, name } = body

    // Check if user exists
    const existingUser = await userRepository.findById(id)
    if (!existingUser) {
      return NextResponse.json(
        { error: 'User tidak ditemukan' },
        { status: 404 }
      )
    }

    // Check if email is taken (excluding current user)
    if (email && email !== existingUser.email) {
      const isEmailTaken = await userRepository.isEmailTaken(email, id)
      if (isEmailTaken) {
        return NextResponse.json(
          { error: 'Email sudah digunakan' },
          { status: 409 }
        )
      }
    }

    // Update user
    const updatedUser = await userRepository.update(id, {
      email: email || existingUser.email,
      name: name !== undefined ? name : existingUser.name,
    })

    return NextResponse.json(updatedUser)
  } catch (error) {
    console.error('Error updating user:', error)
    const errorResponse = handlePrismaError(error)

    return NextResponse.json(
      { error: errorResponse.message },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Params }
) {
  try {
    const { id } = await context.params

    // Check if user exists
    const existingUser = await userRepository.findById(id)
    if (!existingUser) {
      return NextResponse.json(
        { error: 'User tidak ditemukan' },
        { status: 404 }
      )
    }

    // Delete user
    await userRepository.delete(id)

    return NextResponse.json({ message: 'User berhasil dihapus' })
  } catch (error) {
    console.error('Error deleting user:', error)
    const errorResponse = handlePrismaError(error)

    return NextResponse.json(
      { error: errorResponse.message },
      { status: 500 }
    )
  }
}
