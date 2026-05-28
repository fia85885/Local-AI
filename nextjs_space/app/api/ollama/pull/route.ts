export const dynamic = 'force-dynamic'

import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'

async function getOllamaUrl(): Promise<string> {
  try {
    const setting = await prisma.setting.findUnique({ where: { key: 'ollama_url' } })
    return setting?.value || process.env.OLLAMA_URL || 'http://localhost:11434'
  } catch {
    return process.env.OLLAMA_URL || 'http://localhost:11434'
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const modelName = body?.name

    if (!modelName) {
      return new Response(JSON.stringify({ error: 'Model name is required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    const ollamaUrl = await getOllamaUrl()

    const ollamaRes = await fetch(`${ollamaUrl}/api/pull`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: modelName, stream: true }),
    })

    if (!ollamaRes?.ok) {
      const errText = await ollamaRes?.text?.().catch(() => 'Unknown error') ?? 'Unknown error'
      return new Response(JSON.stringify({ error: `Failed to pull: ${errText}` }), {
        status: 502,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    const reader = ollamaRes?.body?.getReader()
    if (!reader) {
      return new Response(JSON.stringify({ error: 'No response stream' }), {
        status: 502,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    const decoder = new TextDecoder()
    const encoder = new TextEncoder()

    const stream = new ReadableStream({
      async start(controller) {
        try {
          while (true) {
            const { done, value } = await reader.read()
            if (done) break
            const chunk = decoder.decode(value, { stream: true })
            const lines = chunk.split('\n').filter((l: string) => l?.trim())
            for (const line of lines) {
              try {
                const parsed = JSON.parse(line)
                const eventData = JSON.stringify({
                  status: parsed?.status ?? '',
                  total: parsed?.total ?? 0,
                  completed: parsed?.completed ?? 0,
                  digest: parsed?.digest ?? '',
                })
                controller.enqueue(encoder.encode(`data: ${eventData}\n\n`))
              } catch {
                // skip
              }
            }
          }
        } catch (err: any) {
          console.error('Pull stream error:', err)
        } finally {
          controller.close()
        }
      },
    })

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    })
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err?.message ?? 'Internal server error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    })
  }
}
