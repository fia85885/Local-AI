export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { prompt, messageId } = body ?? {}

    if (!prompt) {
      return NextResponse.json({ error: 'prompt is required' }, { status: 400 })
    }

    const cleanedPrompt = prompt
      .replace(/^["']|["']$/g, '')
      .substring(0, 1000)

    const pollinationsUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(cleanedPrompt)}?nologo=true&private=true&enhance=false`
    
    const imgRes = await fetch(pollinationsUrl)
    if (!imgRes.ok) {
      return NextResponse.json({ error: 'Failed to fetch image from Pollinations' }, { status: 502 })
    }

    const arrayBuffer = await imgRes.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)
    const base64 = buffer.toString('base64')

    if (messageId) {
      try {
        await prisma.message.update({
          where: { id: messageId },
          data: {
            images: JSON.stringify([base64]),
          },
        })
      } catch (dbErr: any) {
        console.error('Failed to update message images in database:', dbErr)
      }
    }

    return NextResponse.json({ success: true, base64 })
  } catch (err: any) {
    console.error('Image generation proxy error:', err)
    return NextResponse.json({ error: err?.message ?? 'Internal server error' }, { status: 500 })
  }
}
