'use client'

import { useState, memo, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { User, Bot, Copy, Check, RefreshCw, FileText, Loader2, X, Download } from 'lucide-react'
import { cn } from '@/lib/utils'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { ModelLogo } from './model-logo'

interface ChatMessageProps {
  id?: string
  role: string
  content: string
  images?: string | null // JSON string of base64 images array
  model?: string | null
  isStreaming?: boolean
  isGeneratingImage?: boolean
  isGeneratingPdf?: boolean
  onRegenerate?: () => void
}

const parseMessageContent = (rawContent: string) => {
  if (!rawContent || !rawContent.startsWith('[File Contexts]')) {
    return { content: rawContent || '', files: [] as string[] }
  }

  const files: string[] = []
  const regex = /\[File Context: ([^\]]+)\]/g
  let match
  while ((match = regex.exec(rawContent)) !== null) {
    files.push(match[1])
  }

  const questionIdx = rawContent.indexOf('User Question: ')
  let cleanContent = rawContent
  if (questionIdx !== -1) {
    cleanContent = rawContent.substring(questionIdx + 'User Question: '.length)
  }

  return { content: cleanContent, files }
}

function ChatMessageComponent({ id, role, content, images, model, isStreaming, isGeneratingImage, isGeneratingPdf, onRegenerate }: ChatMessageProps) {
  const [copied, setCopied] = useState(false)
  const [previewImage, setPreviewImage] = useState<string | null>(null)
  const isUser = role === 'user'
  const isSystem = role === 'system'

  const handleDownload = useCallback((img: string) => {
    const a = document.createElement('a')
    a.href = `data:image/jpeg;base64,${img}`
    a.download = `generated-image-${Date.now()}.jpg`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
  }, [])

  const handleCopy = useCallback(async () => {
    try {
      await navigator?.clipboard?.writeText?.(content ?? '')
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // silent
    }
  }, [content])

  if (isSystem) return null

  // For User messages, parse document contexts & custom questions
  const { content: cleanContent, files } = isUser
    ? parseMessageContent(content)
    : { content, files: [] }

  // Parse attached images
  let parsedImages: string[] = []
  if (images) {
    try {
      parsedImages = JSON.parse(images)
    } catch {
      // skip
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={cn(
        'flex gap-3 px-4 py-3 group',
        isUser ? 'justify-end' : 'justify-start'
      )}
    >
      {!isUser && (
        <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5 overflow-hidden">
          {model ? (
            <ModelLogo model={model} className="w-4 h-4" />
          ) : (
            <Bot className="w-4 h-4 text-primary" />
          )}
        </div>
      )}

      <div className={cn(
        'relative max-w-[75%] rounded-2xl px-4 py-3',
        isUser
          ? 'bg-primary text-primary-foreground rounded-br-sm'
          : 'bg-card border border-border/30 rounded-bl-sm'
      )}>
        {/* Render files list if present */}
        {files.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-2">
            {files.map((f, i) => (
              <div
                key={i}
                className={cn(
                  "flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-medium border shadow-sm",
                  isUser
                    ? "bg-primary-foreground/10 border-primary-foreground/15 text-primary-foreground/90"
                    : "bg-secondary border-border text-muted-foreground"
                )}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>{f}</span>
              </div>
            ))}
          </div>
        )}

        {isUser ? (
          <div className="space-y-2">
            <p className="text-sm whitespace-pre-wrap leading-relaxed">{cleanContent ?? ''}</p>
            {/* Render uploaded images */}
            {parsedImages.length > 0 && (
              <div className={cn(
                "grid gap-1.5 mt-2",
                parsedImages.length === 1 ? "grid-cols-1 max-w-[280px]" : "grid-cols-2 max-w-[380px]"
              )}>
                {parsedImages.map((img, i) => (
                  <div key={i} className="relative cursor-zoom-in" onClick={() => setPreviewImage(img)}>
                    <img
                      src={`data:image/jpeg;base64,${img}`}
                      alt="User attachment"
                      className="rounded-lg object-cover w-full max-h-48 border border-white/10 shadow-sm hover:opacity-90 transition-opacity"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div id={id ? `msg-content-${id}` : undefined} className="prose-chat text-sm">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                code({ className, children, ...rest }: any) {
                  const isInline = !className
                  if (isInline) {
                    return <code className="font-mono" {...rest}>{children}</code>
                  }
                  return (
                    <div className="relative group/code my-2">
                      <pre className="rounded-lg overflow-x-auto text-xs">
                        <code className={cn('font-mono', className)} {...rest}>{children}</code>
                      </pre>
                    </div>
                  )
                },
              }}
            >
              {content ?? ''}
            </ReactMarkdown>
            {parsedImages.length > 0 && (
              <div className={cn(
                "grid gap-1.5 mt-3",
                parsedImages.length === 1 ? "grid-cols-1 max-w-[320px]" : "grid-cols-2 max-w-[400px]"
              )}>
                {parsedImages.map((img, i) => (
                  <div key={i} className="relative cursor-zoom-in" onClick={() => setPreviewImage(img)}>
                    <img
                      src={`data:image/jpeg;base64,${img}`}
                      alt="AI Generated"
                      className="rounded-xl object-cover w-full h-auto border shadow-sm hover:opacity-90 transition-opacity"
                    />
                  </div>
                ))}
              </div>
            )}
            {isStreaming && <span className="typing-cursor" />}
            {isGeneratingImage && (
              <div className="text-[11px] text-muted-foreground/50 mt-2.5 font-medium italic animate-pulse flex items-center gap-1.5 select-none">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>(please wait, image is being generated)</span>
              </div>
            )}
            {isGeneratingPdf && (
              <div className="text-[11px] text-muted-foreground/50 mt-2.5 font-medium italic animate-pulse flex items-center gap-1.5 select-none">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>(please wait, generating PDF...)</span>
              </div>
            )}
          </div>
        )}

        {/* Action buttons for AI messages */}
        {!isUser && !isStreaming && (content ?? '').length > 0 && (
          <div className="flex items-center gap-1 mt-2 pt-2 border-t border-border/20">
            <button
              onClick={handleCopy}
              className="flex items-center gap-1 text-[10px] text-muted-foreground hover:text-foreground transition-colors px-1.5 py-0.5 rounded hover:bg-accent/50"
            >
              {copied ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
            {model === 'fak-ai/pdf-generator' && id && !isGeneratingPdf && (
              <button
                onClick={async () => {
                  try {
                    const { generatePdfFromHtml } = await import('@/lib/pdf-generator')
                    await generatePdfFromHtml(`msg-content-${id}`, `report-${Date.now()}.pdf`)
                  } catch {}
                }}
                className="flex items-center gap-1 text-[10px] text-emerald-500/80 hover:text-emerald-500 transition-colors px-1.5 py-0.5 rounded hover:bg-accent/50"
              >
                <Download className="w-3 h-3" />
                Download PDF
              </button>
            )}
            {onRegenerate && (
              <button
                onClick={onRegenerate}
                className="flex items-center gap-1 text-[10px] text-muted-foreground hover:text-foreground transition-colors px-1.5 py-0.5 rounded hover:bg-accent/50"
              >
                <RefreshCw className="w-3 h-3" />
                Regenerate
              </button>
            )}
            {model && (
              <span className="text-[10px] text-muted-foreground/40 ml-auto flex items-center gap-1">
                <ModelLogo model={model} className="w-3 h-3 opacity-60" />
                {model}
              </span>
            )}
          </div>
        )}
      </div>

      {isUser && (
        <div className="w-7 h-7 rounded-lg bg-secondary flex items-center justify-center flex-shrink-0 mt-0.5">
          <User className="w-4 h-4 text-muted-foreground" />
        </div>
      )}

      <AnimatePresence>
        {previewImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4"
            onClick={() => setPreviewImage(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative max-w-5xl w-full max-h-[90vh] flex flex-col items-center justify-center overflow-hidden"
              onClick={(e: any) => e.stopPropagation()}
            >
              <div className="absolute top-4 right-4 flex items-center gap-2 z-10 bg-black/50 p-1.5 rounded-xl backdrop-blur-md shadow-2xl">
                <button
                  onClick={() => handleDownload(previewImage)}
                  className="p-2 bg-white/10 text-white rounded-lg hover:bg-primary transition-colors flex items-center gap-2 text-sm font-medium"
                  title="Download Image"
                >
                  <Download className="w-4 h-4" />
                  Download
                </button>
                <button
                  onClick={() => setPreviewImage(null)}
                  className="p-2 bg-white/10 text-white rounded-lg hover:bg-destructive transition-colors"
                  title="Close Preview"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <img
                src={`data:image/jpeg;base64,${previewImage}`}
                alt="Fullscreen Preview"
                className="w-full h-full object-contain max-h-[90vh] rounded-2xl shadow-2xl"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export const ChatMessage = memo(ChatMessageComponent)
