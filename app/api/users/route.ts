/**
 * Users API Route
 * GET /api/users - List all users
 * POST /api/users - Create new user
 */

import { NextRequest, NextResponse } from 'next/server'
import { userRepository } from '@/lib/repositories/user.repository'
import { handlePrismaError } from '@/lib/types/prisma'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const page = parseInt(searchParams.get('page') || '1')
    const pageSize = parseInt(searchParams.get('pageSize') || '10')

    const result = await userRepository.findAll({
      skip: (page - 1) * pageSize,
      take: pageSize,
    })

    return NextResponse.json(result)
  } catch (error) {
    console.error('Error fetching users:', error)
    const errorResponse = handlePrismaError(error)

    return NextResponse.json(
      { error: errorResponse.message },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, name } = body

    // Validation
    if (!email) {
      return NextResponse.json(
        { error: 'Email wajib diisi' },
        { status: 400 }
      )
    }

    // Check if email already exists
    const isEmailTaken = await userRepository.isEmailTaken(email)
    if (isEmailTaken) {
      return NextResponse.json(
        { error: 'Email sudah digunakan' },
        { status: 409 }
      )
    }

    // Create user
    const user = await userRepository.create({
      email,
      name: name || null,
    })

    return NextResponse.json(user, { status: 201 })
  } catch (error) {
    console.error('Error creating user:', error)
    const errorResponse = handlePrismaError(error)

    return NextResponse.json(
      { error: errorResponse.message },
      { status: 500 }
    )
  }
}
