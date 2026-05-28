'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import {
  Send, Square, ChevronDown, Thermometer, Paperclip, X, FileText, Loader2
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { OllamaModel } from '@/hooks/use-ollama'
import { ModelLogo } from './model-logo'

export interface Attachment {
  id: string
  name: string
  type: 'image' | 'file'
  fileType: string
  size: number
  previewUrl?: string // Object URL for image preview
  base64?: string // base64 string for multimodal models
  text?: string // extracted text for document context RAG
  isParsing?: boolean
}

interface ChatInputProps {
  onSend: (message: string, attachments: Attachment[]) => void
  onStop?: () => void
  isStreaming: boolean
  disabled?: boolean
  models: OllamaModel[]
  selectedModel: string | null
  onSelectModel: (model: string) => void
  temperature: number
  onTemperatureChange: (temp: number) => void
  connected: boolean
}

export function ChatInput({
  onSend,
  onStop,
  isStreaming,
  disabled,
  models,
  selectedModel,
  onSelectModel,
  temperature,
  onTemperatureChange,
  connected,
}: ChatInputProps) {
  const [message, setMessage] = useState('')
  const [showOptions, setShowOptions] = useState(false)
  const [attachments, setAttachments] = useState<Attachment[]>([])
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const optionsRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Auto-resize textarea
  useEffect(() => {
    const ta = textareaRef?.current
    if (ta) {
      ta.style.height = 'auto'
      ta.style.height = `${Math.min(ta.scrollHeight, 200)}px`
    }
  }, [message])

  // Close options on outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (optionsRef?.current && !optionsRef.current.contains(e?.target as Node)) {
        setShowOptions(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? [])
    if (files.length === 0) return

    for (const file of files) {
      const isImg = file.type.startsWith('image/')
      const id = Math.random().toString(36).substring(7)

      // Add temporary parsing attachment
      const newAttachment: Attachment = {
        id,
        name: file.name,
        type: isImg ? 'image' : 'file',
        fileType: file.type,
        size: file.size,
        isParsing: true,
      }
      setAttachments((prev) => [...prev, newAttachment])

      try {
        if (isImg) {
          // Read image as base64
          const reader = new FileReader()
          const base64Promise = new Promise<string>((resolve, reject) => {
            reader.onload = () => {
              const result = reader.result as string
              const commaIdx = result.indexOf(',')
              resolve(commaIdx !== -1 ? result.substring(commaIdx + 1) : result)
            }
            reader.onerror = reject
          })
          reader.readAsDataURL(file)
          const base64 = await base64Promise
          const previewUrl = URL.createObjectURL(file)

          setAttachments((prev) =>
            prev.map((att) =>
              att.id === id
                ? { ...att, base64, previewUrl, isParsing: false }
                : att
            )
          )
        } else {
          // Parse PDF/TXT/CSV/JSON/MD on server
          const formData = new FormData()
          formData.append('file', file)

          const res = await fetch('/api/files/parse', {
            method: 'POST',
            body: formData,
          })

          if (!res.ok) {
            const err = await res.json().catch(() => ({}))
            throw new Error(err.error ?? 'File parse failed')
          }

          const data = await res.json()
          setAttachments((prev) =>
            prev.map((att) =>
              att.id === id
                ? { ...att, text: data.text, isParsing: false }
                : att
            )
          )
        }
      } catch (err: any) {
        console.error('File upload/parse error:', err)
        // Remove attachment if failed
        setAttachments((prev) => prev.filter((att) => att.id !== id))
      }
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const removeAttachment = (id: string) => {
    setAttachments((prev) => {
      const target = prev.find((att) => att.id === id)
      if (target?.previewUrl) {
        URL.revokeObjectURL(target.previewUrl)
      }
      return prev.filter((att) => att.id !== id)
    })
  }

  const handleSend = useCallback(() => {
    const trimmed = message?.trim()
    const hasAttachments = attachments.length > 0
    if ((!trimmed && !hasAttachments) || isStreaming || disabled) return

    onSend?.(trimmed, attachments)
    setMessage('')
    setAttachments([])
    if (textareaRef?.current) {
      textareaRef.current.style.height = 'auto'
    }
  }, [message, attachments, isStreaming, disabled, onSend])

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e?.key === 'Enter' && !e?.shiftKey) {
      e?.preventDefault?.()
      handleSend()
    }
  }, [handleSend])

  return (
    <div className="px-4 pb-4 pt-2">
      <motion.div
        ref={optionsRef}
        layout
        className="relative max-w-3xl mx-auto"
      >
        {showOptions && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute bottom-full left-0 mb-2 w-72 bg-popover border border-border/50 rounded-xl shadow-lg p-3.5 z-50"
          >
            <div className="space-y-3">
              <div>
                <label className="text-[10px] uppercase tracking-wider text-muted-foreground/60 mb-1.5 block font-semibold">Model</label>
                <div className="flex flex-col gap-0.5 max-h-36 overflow-y-auto pr-1">
                  {(models ?? []).length === 0 ? (
                    <p className="text-xs text-muted-foreground/50 text-center py-2">
                      {connected ? 'No models installed' : 'Ollama not connected'}
                    </p>
                  ) : (
                    (models ?? []).map((m: OllamaModel) => (
                      <button
                        key={m?.name}
                        onClick={() => {
                          onSelectModel?.(m?.name)
                          setShowOptions(false)
                        }}
                        className={cn(
                          'w-full text-left px-2.5 py-1.5 rounded-lg text-xs transition-colors flex items-center gap-2',
                          'hover:bg-accent',
                          selectedModel === m?.name
                            ? 'bg-primary/10 text-primary font-medium'
                            : 'text-muted-foreground hover:text-foreground'
                        )}
                      >
                        <ModelLogo model={m?.name} className="w-3.5 h-3.5 flex-shrink-0" />
                        <span className="truncate">{m?.name}</span>
                      </button>
                    ))
                  )}
                </div>
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-wider text-muted-foreground/60 mb-1.5 block font-semibold">
                  Temperature: {temperature?.toFixed?.(1) ?? '0.7'}
                </label>
                <input
                  type="range"
                  min={0}
                  max={2}
                  step={0.1}
                  value={temperature ?? 0.7}
                  onChange={(e: any) => onTemperatureChange?.(parseFloat(e?.target?.value ?? '0.7'))}
                  className="w-full h-1.5 bg-secondary rounded-full appearance-none cursor-pointer accent-primary"
                />
                <div className="flex justify-between text-[9px] text-muted-foreground/40 mt-0.5">
                  <span>Precise</span>
                  <span>Creative</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        <div className={cn(
          'rounded-2xl border border-border/30 overflow-hidden transition-all',
          'glass-effect-strong',
          'focus-within:border-primary/30 focus-within:ring-1 focus-within:ring-primary/10'
        )}>
          {/* Options bar */}
          <div className="flex items-center gap-2 px-3 pt-2.5 pb-1">
            <button
              onClick={() => setShowOptions((p: boolean) => !p)}
              className="flex items-center gap-1.5 text-[11px] text-muted-foreground hover:text-foreground transition-colors px-2 py-1 rounded-md hover:bg-accent/50 group"
            >
              <ModelLogo model={selectedModel} className="w-3.5 h-3.5 flex-shrink-0 text-muted-foreground/80 group-hover:text-foreground transition-colors" />
              <span className="max-w-[100px] truncate font-medium">{selectedModel ?? 'Select model'}</span>
              <ChevronDown className={cn('w-3 h-3 transition-transform', showOptions && 'rotate-180')} />
            </button>

            <div className="flex items-center gap-1 text-[10px] text-muted-foreground/60">
              <Thermometer className="w-3 h-3" />
              <span>{temperature?.toFixed?.(1) ?? '0.7'}</span>
            </div>
          </div>

          {/* Attachments preview bar */}
          {attachments.length > 0 && (
            <div className="flex flex-wrap gap-2 px-3 pb-2 pt-1 border-b border-border/10">
              {attachments.map((att) => (
                <div
                  key={att.id}
                  className="relative group flex items-center gap-1.5 p-1.5 pr-2 rounded-lg bg-secondary/50 border border-border/20 text-xs max-w-[200px]"
                >
                  {att.isParsing ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-muted-foreground" />
                  ) : att.type === 'image' ? (
                    <img
                      src={att.previewUrl}
                      alt={att.name}
                      className="w-8 h-8 rounded object-cover"
                    />
                  ) : (
                    <FileText className="w-4 h-4 text-primary" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="truncate font-medium text-[10px] leading-tight">{att.name}</p>
                    <p className="text-[9px] text-muted-foreground/60 leading-none mt-0.5">
                      {att.isParsing ? 'Parsing...' : `${(att.size / 1024).toFixed(1)} KB`}
                    </p>
                  </div>
                  <button
                    onClick={() => removeAttachment(att.id)}
                    className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-destructive text-destructive-foreground hover:bg-destructive/90 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
                  >
                    <X className="w-2.5 h-2.5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Text input area */}
          <div className="flex items-end gap-2 px-3 pb-2.5">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              multiple
              accept="image/*,application/pdf,text/plain,text/csv,application/json,.md"
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={disabled}
              className="flex-shrink-0 w-8 h-8 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent/50 flex items-center justify-center transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Paperclip className="w-4 h-4" />
            </button>

            <textarea
              ref={textareaRef}
              value={message}
              onChange={(e: any) => setMessage(e?.target?.value ?? '')}
              onKeyDown={handleKeyDown}
              placeholder={connected ? 'Send a message...' : 'Connect to Ollama to start chatting...'}
              disabled={disabled}
              rows={1}
              className={cn(
                'flex-1 bg-transparent border-none outline-none resize-none text-sm py-1',
                'placeholder:text-muted-foreground/40',
                'disabled:opacity-50 disabled:cursor-not-allowed',
                'min-h-[24px] max-h-[200px]'
              )}
            />
            {isStreaming ? (
              <button
                onClick={onStop}
                className="flex-shrink-0 w-8 h-8 rounded-lg bg-destructive/10 hover:bg-destructive/20 flex items-center justify-center transition-colors"
              >
                <Square className="w-3.5 h-3.5 text-destructive" />
              </button>
            ) : (
              <button
                onClick={handleSend}
                disabled={(!message?.trim() && attachments.length === 0) || disabled}
                className={cn(
                  'flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center transition-all',
                  (message?.trim() || attachments.length > 0)
                    ? 'bg-primary text-primary-foreground hover:bg-primary/90'
                    : 'bg-secondary/50 text-muted-foreground/30 cursor-not-allowed'
                )}
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        <p className="text-center text-[10px] text-muted-foreground/30 mt-1.5">
          FAK AI connects to your local Ollama instance. All data stays on your machine.
        </p>
      </motion.div>
    </div>
  )
}
