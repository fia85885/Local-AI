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
    const { model, messages, temperature, conversationId } = body ?? {}

    if (!model || !messages) {
      return new Response(JSON.stringify({ error: 'model and messages are required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    const ollamaUrl = await getOllamaUrl()

    const ollamaRes = await fetch(`${ollamaUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        messages,
        stream: true,
        options: {
          temperature: temperature ?? 0.7,
        },
      }),
    })

    if (!ollamaRes?.ok) {
      const errText = await ollamaRes?.text?.().catch(() => 'Unknown error') ?? 'Unknown error'
      return new Response(JSON.stringify({ error: `Ollama error: ${errText}` }), {
        status: 502,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    const reader = ollamaRes?.body?.getReader()
    if (!reader) {
      return new Response(JSON.stringify({ error: 'No response stream from Ollama' }), {
        status: 502,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    const decoder = new TextDecoder()
    const encoder = new TextEncoder()
    let fullContent = ''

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
                const content = parsed?.message?.content ?? ''
                fullContent += content

                if (parsed?.done) {
                  let messageId: string | undefined = undefined
                  // Save assistant message to DB
                  if (conversationId && fullContent) {
                    try {
                      const createdMessage = await prisma.message.create({
                        data: {
                          conversationId,
                          role: 'assistant',
                          content: fullContent,
                          model,
                        },
                      })
                      messageId = createdMessage?.id

                      // Update conversation title if first exchange
                      const msgCount = await prisma.message.count({
                        where: { conversationId },
                      })
                      if (msgCount <= 2) {
                        const title = fullContent?.substring(0, 60)?.replace(/\n/g, ' ')?.trim() ?? 'New Chat'
                        await prisma.conversation.update({
                          where: { id: conversationId },
                          data: { title },
                        })
                      }
                    } catch (dbErr: any) {
                      console.error('DB save error:', dbErr)
                    }
                  }

                  const eventData = JSON.stringify({
                    content,
                    done: true,
                    messageId,
                  })
                  controller.enqueue(encoder.encode(`data: ${eventData}\n\n`))
                } else {
                  const eventData = JSON.stringify({
                    content,
                    done: false,
                  })
                  controller.enqueue(encoder.encode(`data: ${eventData}\n\n`))
                }
              } catch {
                // skip non-JSON lines
              }
            }
          }
        } catch (err: any) {
          console.error('Stream error:', err)
          const errData = JSON.stringify({ error: err?.message ?? 'Stream error', done: true })
          controller.enqueue(encoder.encode(`data: ${errData}\n\n`))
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
