export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const conversations = await prisma.conversation.findMany({
      orderBy: { updatedAt: 'desc' },
      include: {
        _count: { select: { messages: true } },
        agent: { select: { name: true, icon: true } },
      },
    })
    return NextResponse.json({ conversations: conversations ?? [] })
  } catch (err: any) {
    console.error('Failed to fetch conversations:', err)
    return NextResponse.json({ conversations: [], error: err?.message ?? 'Failed to fetch conversations' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { title, agentId } = body ?? {}

    const conversation = await prisma.conversation.create({
      data: {
        title: title ?? 'New Chat',
        agentId: agentId ?? null,
      },
    })

    // If agent, add system message
    if (agentId) {
      const agent = await prisma.agent.findUnique({ where: { id: agentId } })
      if (agent?.systemPrompt) {
        await prisma.message.create({
          data: {
            conversationId: conversation.id,
            role: 'system',
            content: agent.systemPrompt,
          },
        })
      }
    }

    return NextResponse.json({ conversation })
  } catch (err: any) {
    console.error('Failed to create conversation:', err)
    return NextResponse.json({ error: err?.message ?? 'Failed to create conversation' }, { status: 500 })
  }
}
