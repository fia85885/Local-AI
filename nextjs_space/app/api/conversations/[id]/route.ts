export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const conversation = await prisma.conversation.findUnique({
      where: { id: params?.id },
      include: {
        messages: { orderBy: { createdAt: 'asc' } },
        agent: true,
      },
    })

    if (!conversation) {
      return NextResponse.json({ error: 'Conversation not found' }, { status: 404 })
    }

    return NextResponse.json({ conversation })
  } catch (err: any) {
    console.error('Failed to fetch conversation:', err)
    return NextResponse.json({ error: err?.message ?? 'Failed to fetch conversation' }, { status: 500 })
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await prisma.conversation.delete({ where: { id: params?.id } })
    return NextResponse.json({ success: true })
  } catch (err: any) {
    console.error('Failed to delete conversation:', err)
    return NextResponse.json({ error: err?.message ?? 'Failed to delete conversation' }, { status: 500 })
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const { title } = body ?? {}
    const conversation = await prisma.conversation.update({
      where: { id: params?.id },
      data: { title },
    })
    return NextResponse.json({ conversation })
  } catch (err: any) {
    console.error('Failed to update conversation:', err)
    return NextResponse.json({ error: err?.message ?? 'Failed to update conversation' }, { status: 500 })
  }
}
