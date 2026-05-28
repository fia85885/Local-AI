export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const agents = await prisma.agent.findMany({
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json({ agents: agents ?? [] })
  } catch (err: any) {
    console.error('Failed to fetch agents:', err)
    return NextResponse.json({ agents: [], error: err?.message ?? 'Failed to fetch agents' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, description, systemPrompt, model, temperature, icon } = body ?? {}

    if (!name) {
      return NextResponse.json({ error: 'Agent name is required' }, { status: 400 })
    }

    const agent = await prisma.agent.create({
      data: {
        name,
        description: description ?? '',
        systemPrompt: systemPrompt ?? '',
        model: model ?? 'llama3.2',
        temperature: temperature ?? 0.7,
        icon: icon ?? 'bot',
      },
    })

    return NextResponse.json({ agent })
  } catch (err: any) {
    console.error('Failed to create agent:', err)
    return NextResponse.json({ error: err?.message ?? 'Failed to create agent' }, { status: 500 })
  }
}
