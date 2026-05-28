export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const { role, content, model, images } = body ?? {}

    if (!role || !content) {
      return NextResponse.json({ error: 'role and content are required' }, { status: 400 })
    }

    const message = await prisma.message.create({
      data: {
        conversationId: params?.id,
        role,
        content,
        model: model ?? null,
        images: images ?? null,
      },
    })

    // Update conversation updatedAt
    await prisma.conversation.update({
      where: { id: params?.id },
      data: { updatedAt: new Date() },
    })

    return NextResponse.json({ message })
  } catch (err: any) {
    console.error('Failed to create message:', err)
    return NextResponse.json({ error: err?.message ?? 'Failed to create message' }, { status: 500 })
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const { messageId, images } = body ?? {}

    if (!messageId) {
      return NextResponse.json({ error: 'messageId is required' }, { status: 400 })
    }

    const message = await prisma.message.update({
      where: {
        id: messageId,
        conversationId: params?.id,
      },
      data: {
        images: images ?? null,
      },
    })

    return NextResponse.json({ message })
  } catch (err: any) {
    console.error('Failed to update message:', err)
    return NextResponse.json({ error: err?.message ?? 'Failed to update message' }, { status: 500 })
  }
}
