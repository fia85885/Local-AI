'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Zap, Sparkles, MessageSquare, Code2, BookOpen, Lightbulb } from 'lucide-react'
import { ScrollArea } from '@/components/ui/scroll-area'
import { ChatMessage } from './chat-message'
import { ChatInput, Attachment } from './chat-input'
import { OllamaModel } from '@/hooks/use-ollama'
import { MessageData, ConversationFull } from '@/hooks/use-conversations'

interface ChatViewProps {
  conversationId: string | null
  models: OllamaModel[]
  selectedModel: string | null
  onSelectModel: (model: string) => void
  connected: boolean
  onNewChat: () => void
  onConversationUpdate: (id?: string) => void
}

const SUGGESTIONS = [
  { icon: Code2, text: 'Write a Python function to sort a list' },
  { icon: BookOpen, text: 'Explain quantum computing simply' },
  { icon: Lightbulb, text: 'Give me 5 startup ideas for AI' },
  { icon: Sparkles, text: 'Create a poem about technology' },
]

export function ChatView({
  conversationId,
  models,
  selectedModel,
  onSelectModel,
  connected,
  onNewChat,
  onConversationUpdate,
}: ChatViewProps) {
  const [messages, setMessages] = useState<MessageData[]>([])
  const [isStreaming, setIsStreaming] = useState(false)
  const [streamingContent, setStreamingContent] = useState('')
  const [temperature, setTemperature] = useState(0.7)
  const scrollRef = useRef<HTMLDivElement>(null)
  const abortRef = useRef<AbortController | null>(null)
  const loadedConversationIdRef = useRef<string | null>(null)

  // Load conversation messages
  useEffect(() => {
    if (!conversationId) {
      setMessages([])
      loadedConversationIdRef.current = null
      return
    }
    if (conversationId === loadedConversationIdRef.current) {
      return
    }
    const loadMessages = async () => {
      try {
        const res = await fetch(`/api/conversations/${conversationId}`)
        const data = await res?.json().catch(() => ({}))
        const conv = data?.conversation as ConversationFull | undefined
        setMessages(conv?.messages ?? [])
        loadedConversationIdRef.current = conversationId
        if (conv?.agent?.temperature != null) {
          setTemperature(conv.agent.temperature)
        }
      } catch {
        setMessages([])
      }
    }
    loadMessages()
  }, [conversationId])

  // Auto-scroll
  useEffect(() => {
    const el = scrollRef?.current
    if (el) {
      el.scrollTop = el.scrollHeight
    }
  }, [messages, streamingContent])

  const sendMessage = useCallback(async (content: string, attachments: Attachment[] = []) => {
    if ((!content && attachments.length === 0) || !selectedModel || !connected) return

    let convId = conversationId

    // Create conversation if none exists
    if (!convId) {
      try {
        const res = await fetch('/api/conversations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: content ? content.substring(0, 60) : attachments[0]?.name ?? 'New Chat' }),
        })
        const data = await res?.json().catch(() => ({}))
        convId = data?.conversation?.id
        if (!convId) return
        loadedConversationIdRef.current = convId
        onConversationUpdate?.(convId)
      } catch {
        return
      }
    }

    // Process attachments
    const imageAttachments = attachments.filter((a) => a.type === 'image' && a.base64)
    const fileAttachments = attachments.filter((a) => a.type === 'file' && a.text)

    // Form user prompt context with document text
    let promptContent = content
    if (fileAttachments.length > 0) {
      const fileContext = fileAttachments
        .map((a) => `[File Context: ${a.name}]\n${a.text}`)
        .join('\n\n')
      
      promptContent = `[File Contexts]\n${fileContext}\n\nUser Question: ${content || 'Please analyze the uploaded files.'}`
    }

    const base64Images = imageAttachments.map((a) => a.base64!)

    // Save user message to DB
    try {
      await fetch(`/api/conversations/${convId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: 'user',
          content: promptContent,
          images: base64Images.length > 0 ? JSON.stringify(base64Images) : null,
        }),
      })
    } catch {
      // continue anyway
    }

    // Add user message to UI
    const userMsg: MessageData = {
      id: `temp-user-${Date.now()}`,
      conversationId: convId ?? '',
      role: 'user',
      content: promptContent,
      images: base64Images.length > 0 ? JSON.stringify(base64Images) : null,
      model: null,
      createdAt: new Date().toISOString(),
    }
    setMessages((prev) => [...(prev ?? []), userMsg])
    setIsStreaming(true)
    setStreamingContent('')

    // Build messages array for Ollama
    const existingMsgs = [...(messages ?? []), userMsg]
    const ollamaMsgs = existingMsgs.map((m: MessageData) => {
      const msgObj: any = {
        role: m?.role ?? 'user',
        content: m?.content ?? '',
      }
      if (m?.images) {
        try {
          msgObj.images = JSON.parse(m.images)
        } catch {
          // ignore
        }
      }
      return msgObj
    })

    // Stream from API
    const controller = new AbortController()
    abortRef.current = controller
    let fullContent = ''
    let responseMessageId: string | undefined = undefined

    let backendModel = selectedModel
    if (selectedModel === 'fak-ai/pdf-generator') {
      backendModel = 'llama3.2'
      if (!ollamaMsgs.some((m: any) => m.role === 'system')) {
        ollamaMsgs.unshift({
          role: 'system',
          content: 'You are a professional data formatter. The user will ask for data. Output your response entirely in clean, well-structured Markdown suitable for a formal PDF report. Do not include conversational filler. Just output the raw Markdown report.'
        })
      }
    }

    try {
      const res = await fetch('/api/ollama/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: backendModel,
          messages: ollamaMsgs,
          temperature,
          conversationId: convId,
        }),
        signal: controller.signal,
      })

      if (!res?.ok) {
        const errData = await res?.json().catch(() => ({}))
        throw new Error(errData?.error ?? 'Failed to get response')
      }

      const reader = res?.body?.getReader()
      if (!reader) throw new Error('No response stream')

      const decoder = new TextDecoder()
      let partialRead = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        partialRead += decoder.decode(value, { stream: true })
        const lines = partialRead.split('\n')
        partialRead = lines?.pop() ?? ''

        for (const line of lines) {
          if (line?.startsWith('data: ')) {
            try {
              const parsed = JSON.parse(line.slice(6))
              if (parsed?.error) {
                throw new Error(parsed.error)
              }
              if (parsed?.content) {
                fullContent += parsed.content
                setStreamingContent(fullContent)
              }
              if (parsed?.messageId) {
                responseMessageId = parsed.messageId
              }
            } catch (parseErr: any) {
              if (parseErr?.message && !parseErr.message.includes('JSON')) {
                throw parseErr
              }
            }
          }
        }
      }
    } catch (err: any) {
      if (err?.name !== 'AbortError') {
        fullContent = fullContent || `Error: ${err?.message ?? 'Failed to get response from Ollama'}`
      }
    } finally {
      setIsStreaming(false)
      setStreamingContent('')
      abortRef.current = null

      if (fullContent) {
        const tempAiId = `temp-ai-${Date.now()}`
        const isSDModel = selectedModel?.toLowerCase()?.includes('stable-diffusion') || 
                          selectedModel?.toLowerCase()?.includes('prompt-generator')
        const isPdfModel = selectedModel === 'fak-ai/pdf-generator'

        const aiMsg: MessageData & { isGeneratingPdf?: boolean } = {
          id: tempAiId,
          conversationId: convId ?? '',
          role: 'assistant',
          content: fullContent,
          model: selectedModel,
          createdAt: new Date().toISOString(),
          isGeneratingImage: isSDModel ? true : undefined,
          isGeneratingPdf: isPdfModel ? true : undefined,
        }
        setMessages((prev) => [...(prev ?? []), aiMsg])
        onConversationUpdate?.()

        if (isSDModel) {
          (async () => {
            try {
              const cleanedPrompt = fullContent
                .replace(/^["']|["']$/g, '')
                .substring(0, 1000)

              const imgRes = await fetch('/api/generate-image', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  prompt: cleanedPrompt,
                  messageId: responseMessageId,
                }),
              })
              if (!imgRes.ok) {
                const errData = await imgRes.json().catch(() => ({}))
                throw new Error(errData.error || 'Image generation failed')
              }
              const { base64 } = await imgRes.json()

              // Update state
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === tempAiId
                    ? { ...m, images: JSON.stringify([base64]), isGeneratingImage: false }
                    : m
                )
              )
            } catch (err) {
              console.error('Image generation error:', err)
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === tempAiId ? { ...m, isGeneratingImage: false } : m
                )
              )
            } finally {
              onConversationUpdate?.()
            }
          })()
        }

        if (isPdfModel) {
          (async () => {
            setTimeout(async () => {
              try {
                const { generatePdfFromHtml } = await import('@/lib/pdf-generator')
                await generatePdfFromHtml(`msg-content-${tempAiId}`, `report-${Date.now()}.pdf`)
                setMessages((prev) =>
                  prev.map((m: any) =>
                    m.id === tempAiId ? { ...m, isGeneratingPdf: false } : m
                  )
                )
              } catch (err) {
                console.error('PDF generation error:', err)
                setMessages((prev) =>
                  prev.map((m: any) =>
                    m.id === tempAiId ? { ...m, isGeneratingPdf: false } : m
                  )
                )
              }
            }, 500)
          })()
        }
      }
    }
  }, [conversationId, selectedModel, connected, messages, temperature, onConversationUpdate])

  const handleStop = useCallback(() => {
    abortRef?.current?.abort?.()
  }, [])

  const handleRegenerate = useCallback(() => {
    const lastUserMsg = [...(messages ?? [])].reverse().find((m: MessageData) => m?.role === 'user')
    if (lastUserMsg?.content) {
      // Remove last AI message
      setMessages((prev) => {
        const arr = [...(prev ?? [])]
        if (arr.length > 0 && arr[arr.length - 1]?.role === 'assistant') {
          arr.pop()
        }
        return arr
      })
      sendMessage(lastUserMsg.content)
    }
  }, [messages, sendMessage])

  const handleSuggestion = useCallback((text: string) => {
    sendMessage(text)
  }, [sendMessage])

  const visibleMessages = (messages ?? []).filter((m: MessageData) => m?.role !== 'system')
  const isEmpty = visibleMessages.length === 0 && !isStreaming

  return (
    <div className="flex flex-col h-full">
      {/* Messages area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto scrollbar-none">
        {isEmpty ? (
          <div className="flex flex-col items-center justify-center h-full px-4 relative overflow-hidden">
            {/* Ambient glow backdrop */}
            <motion.div
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1.2, ease: 'easeOut' }}
              className="absolute inset-0 flex items-center justify-center pointer-events-none"
            >
              <div className="w-[420px] h-[420px] rounded-full bg-gradient-radial from-primary/8 via-primary/3 to-transparent blur-3xl" />
            </motion.div>

            {/* Orchestrated container */}
            <motion.div
              initial="hidden"
              animate="visible"
              variants={{
                hidden: {},
                visible: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } },
              }}
              className="text-center max-w-md relative z-10"
            >
              {/* Icon with glow ring + float */}
              <motion.div
                variants={{
                  hidden: { opacity: 0, scale: 0.3, rotate: -30 },
                  visible: {
                    opacity: 1,
                    scale: 1,
                    rotate: 0,
                    transition: { type: 'spring', stiffness: 200, damping: 12 },
                  },
                }}
                className="relative w-20 h-20 mx-auto mb-6"
              >
                {/* Pulsing ring */}
                <motion.div
                  animate={{ scale: [1, 1.25, 1], opacity: [0.4, 0, 0.4] }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute inset-0 rounded-2xl border-2 border-primary/30"
                />
                <motion.div
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                  className="w-20 h-20 rounded-2xl bg-primary/10 backdrop-blur-sm border border-primary/20 flex items-center justify-center shadow-lg shadow-primary/10"
                >
                  <Zap className="w-9 h-9 text-primary drop-shadow-sm" />
                </motion.div>
              </motion.div>

              {/* Title – slides up with spring bounce */}
              <motion.h2
                variants={{
                  hidden: { opacity: 0, y: 20, filter: 'blur(8px)' },
                  visible: {
                    opacity: 1,
                    y: 0,
                    filter: 'blur(0px)',
                    transition: { type: 'spring', stiffness: 120, damping: 14 },
                  },
                }}
                className="font-display text-3xl font-bold tracking-tight mb-2 bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text"
              >
                FAK AI
              </motion.h2>

              {/* Subtitle – fades in with slight blur clear */}
              <motion.p
                variants={{
                  hidden: { opacity: 0, y: 12, filter: 'blur(4px)' },
                  visible: {
                    opacity: 1,
                    y: 0,
                    filter: 'blur(0px)',
                    transition: { duration: 0.5, ease: 'easeOut' },
                  },
                }}
                className="text-sm text-muted-foreground mb-10 leading-relaxed"
              >
                Your private, local AI assistant. All conversations stay on your machine.
              </motion.p>

              {connected ? (
                <motion.div
                  variants={{
                    hidden: {},
                    visible: { transition: { staggerChildren: 0.08 } },
                  }}
                  className="grid grid-cols-2 gap-3"
                >
                  {SUGGESTIONS.map((s: any, i: number) => (
                    <motion.button
                      key={i}
                      variants={{
                        hidden: { opacity: 0, y: 24, scale: 0.9 },
                        visible: {
                          opacity: 1,
                          y: 0,
                          scale: 1,
                          transition: { type: 'spring', stiffness: 180, damping: 15 },
                        },
                      }}
                      whileHover={{
                        y: -3,
                        scale: 1.03,
                        boxShadow: '0 8px 24px rgba(var(--primary-rgb,99,102,241), 0.12)',
                        transition: { duration: 0.2 },
                      }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => handleSuggestion?.(s?.text)}
                      className="text-left p-4 rounded-xl bg-card/80 backdrop-blur-sm border border-border/30 hover:border-primary/40 hover:bg-accent/50 transition-colors group text-xs"
                    >
                      <div className="w-8 h-8 rounded-lg bg-primary/8 flex items-center justify-center mb-2 group-hover:bg-primary/15 transition-colors">
                        <s.icon className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                      </div>
                      <p className="text-muted-foreground group-hover:text-foreground transition-colors leading-relaxed">
                        {s?.text}
                      </p>
                    </motion.button>
                  ))}
                </motion.div>
              ) : (
                <motion.div
                  variants={{
                    hidden: { opacity: 0, y: 16, scale: 0.95 },
                    visible: {
                      opacity: 1,
                      y: 0,
                      scale: 1,
                      transition: { type: 'spring', stiffness: 120, damping: 14 },
                    },
                  }}
                  className="bg-card/80 backdrop-blur-sm border border-border/30 rounded-xl p-5"
                >
                  <p className="text-sm text-muted-foreground">
                    Ollama is not connected. Start Ollama on your machine to begin chatting.
                  </p>
                  <p className="text-xs text-muted-foreground/50 mt-2">
                    Run <code className="font-mono bg-muted px-1.5 py-0.5 rounded text-foreground/70">ollama serve</code> in your terminal
                  </p>
                </motion.div>
              )}
            </motion.div>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto py-4">
            {visibleMessages.map((msg: any, idx: number) => (
              <ChatMessage
                key={msg?.id ?? idx}
                id={msg?.id}
                role={msg?.role ?? 'user'}
                content={msg?.content ?? ''}
                images={msg?.images}
                model={msg?.model}
                isGeneratingImage={msg?.isGeneratingImage}
                isGeneratingPdf={msg?.isGeneratingPdf}
                onRegenerate={msg?.role === 'assistant' && idx === visibleMessages.length - 1 ? handleRegenerate : undefined}
              />
            ))}
            {isStreaming && streamingContent && (
              <ChatMessage
                role="assistant"
                content={streamingContent}
                model={selectedModel}
                isStreaming
              />
            )}
          </div>
        )}
      </div>

      {/* Input area */}
      <ChatInput
        onSend={sendMessage}
        onStop={handleStop}
        isStreaming={isStreaming}
        models={models ?? []}
        selectedModel={selectedModel}
        onSelectModel={onSelectModel}
        temperature={temperature}
        onTemperatureChange={setTemperature}
        connected={connected}
      />
    </div>
  )
}
