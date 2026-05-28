export const dynamic = 'force-dynamic'

import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

async function getOllamaUrl(): Promise<string> {
  try {
    const setting = await prisma.setting.findUnique({ where: { key: 'ollama_url' } })
    return setting?.value || process.env.OLLAMA_URL || 'http://localhost:11434'
  } catch {
    return process.env.OLLAMA_URL || 'http://localhost:11434'
  }
}

export async function GET() {
  try {
    const ollamaUrl = await getOllamaUrl()
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 5000)

    const res = await fetch(`${ollamaUrl}/api/tags`, {
      signal: controller.signal,
      cache: 'no-store',
    })
    clearTimeout(timeout)

    if (!res?.ok) {
      return NextResponse.json({ models: [], error: 'Failed to fetch models from Ollama' })
    }

    const data = await res.json()
    const models = (data?.models ?? []).map((m: any) => ({
      name: m?.name ?? 'unknown',
      model: m?.model ?? m?.name ?? 'unknown',
      size: m?.size ?? 0,
      digest: m?.digest ?? '',
      modifiedAt: m?.modified_at ?? '',
      details: m?.details ?? {},
    }))

    return NextResponse.json({ models })
  } catch (err: any) {
    return NextResponse.json(
      { models: [], error: err?.message === 'This operation was aborted' ? 'Ollama connection timed out' : 'Cannot connect to Ollama' }
    )
  }
}
