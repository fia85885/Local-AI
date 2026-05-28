export const dynamic = 'force-dynamic'

import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { checkOllamaConnection } from '@/lib/ollama'

export async function GET() {
  try {
    // Get custom URL from settings if available
    let ollamaUrl = process.env.OLLAMA_URL || 'http://localhost:11434'
    try {
      const setting = await prisma.setting.findUnique({ where: { key: 'ollama_url' } })
      if (setting?.value) ollamaUrl = setting.value
    } catch {
      // DB not available, use default
    }

    const connected = await checkOllamaConnection(ollamaUrl)
    return NextResponse.json({ connected, url: ollamaUrl })
  } catch {
    return NextResponse.json({ connected: false, url: 'http://localhost:11434' })
  }
}
