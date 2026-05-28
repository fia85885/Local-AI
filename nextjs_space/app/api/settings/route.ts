export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const settings = await prisma.setting.findMany()
    const settingsMap: Record<string, string> = {}
    for (const s of settings ?? []) {
      settingsMap[s?.key ?? ''] = s?.value ?? ''
    }
    return NextResponse.json({ settings: settingsMap })
  } catch (err: any) {
    return NextResponse.json({ settings: {}, error: err?.message ?? 'Failed to fetch settings' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const entries = Object.entries(body ?? {})

    for (const [key, value] of entries) {
      await prisma.setting.upsert({
        where: { key },
        update: { value: String(value ?? '') },
        create: { key, value: String(value ?? '') },
      })
    }

    return NextResponse.json({ success: true })
  } catch (err: any) {
    return NextResponse.json({ error: err?.message ?? 'Failed to save settings' }, { status: 500 })
  }
}
