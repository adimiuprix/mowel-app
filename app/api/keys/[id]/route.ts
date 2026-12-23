/**
 * API Key Management - Single Key
 * PATCH: Toggle active status or update limit
 * DELETE: Delete API key
 */

import { NextRequest, NextResponse } from 'next/server'
import { toggleApiKey, deleteApiKey, getApiKeyById } from '@/lib/db/api-key'

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { action } = body

    if (action === 'toggle') {
      const apiKey = await toggleApiKey(id)
      
      return NextResponse.json({
        success: true,
        data: {
          id: apiKey.id,
          isActive: apiKey.isActive,
        },
      })
    }

    return NextResponse.json(
      { success: false, error: 'Invalid action' },
      { status: 400 }
    )
  } catch (error) {
    console.error('[API] Error updating API key:', error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update API key',
      },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    
    // Check if key exists
    const key = await getApiKeyById(id)
    if (!key) {
      return NextResponse.json(
        { success: false, error: 'API key not found' },
        { status: 404 }
      )
    }

    await deleteApiKey(id)

    return NextResponse.json({
      success: true,
      message: 'API key deleted successfully',
    })
  } catch (error) {
    console.error('[API] Error deleting API key:', error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to delete API key',
      },
      { status: 500 }
    )
  }
}
