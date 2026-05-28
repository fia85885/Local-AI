export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

async function getOllamaUrl(): Promise<string> {
  try {
    const setting = await prisma.setting.findUnique({ where: { key: 'ollama_url' } })
    return setting?.value || process.env.OLLAMA_URL || 'http://localhost:11434'
  } catch {
    return process.env.OLLAMA_URL || 'http://localhost:11434'
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json()
    const modelName = body?.name

    if (!modelName) {
      return NextResponse.json({ error: 'Model name is required' }, { status: 400 })
    }

    const ollamaUrl = await getOllamaUrl()

    const res = await fetch(`${ollamaUrl}/api/delete`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: modelName }),
    })

    if (!res?.ok) {
      const errText = await res?.text?.().catch(() => 'Unknown error') ?? 'Unknown error'
      return NextResponse.json({ error: `Failed to delete: ${errText}` }, { status: 502 })
    }

    return NextResponse.json({ success: true })
  } catch (err: any) {
    return NextResponse.json({ error: err?.message ?? 'Internal server error' }, { status: 500 })
  }
}
