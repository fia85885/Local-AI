export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { PDFParse } from 'pdf-parse'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File | null
    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    let text = ''
    const filename = file.name.toLowerCase()

    if (file.type === 'application/pdf' || filename.endsWith('.pdf')) {
      const parser = new PDFParse({ data: new Uint8Array(buffer) })
      try {
        const parsed = await parser.getText()
        text = parsed?.text ?? ''
      } finally {
        await parser.destroy()
      }
    } else if (
      file.type === 'text/plain' ||
      file.type === 'text/csv' ||
      file.type === 'application/json' ||
      filename.endsWith('.txt') ||
      filename.endsWith('.csv') ||
      filename.endsWith('.json') ||
      filename.endsWith('.md')
    ) {
      text = buffer.toString('utf-8')
    } else {
      return NextResponse.json({ error: 'Unsupported file type. Only PDF, TXT, CSV, JSON, and MD are supported.' }, { status: 400 })
    }

    return NextResponse.json({ text, filename: file.name, size: file.size })
  } catch (err: any) {
    console.error('File parsing error:', err)
    return NextResponse.json({ error: err?.message ?? 'Failed to parse file' }, { status: 500 })
  }
}
