'use client'

import { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Download, Trash2, HardDrive, RefreshCw, AlertCircle,
  Boxes, Search, X, Check, Loader2
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { OllamaModel } from '@/hooks/use-ollama'
import { toast } from 'sonner'
import { ModelLogo } from './model-logo'

interface ModelsViewProps {
  models: OllamaModel[]
  loading: boolean
  error: string | null
  connected: boolean
  onRefresh: () => void
}

const POPULAR_MODELS = [
  { name: 'llama3.2', desc: 'Meta Llama 3.2 — Fast general purpose', size: '2.0 GB' },
  { name: 'llama3.2:1b', desc: 'Llama 3.2 1B — Lightweight', size: '1.3 GB' },
  { name: 'qwen2.5', desc: 'Qwen 2.5 — Strong multilingual', size: '4.7 GB' },
  { name: 'deepseek-r1', desc: 'DeepSeek R1 — Reasoning focused', size: '4.7 GB' },
  { name: 'gemma2', desc: 'Google Gemma 2 — Efficient & capable', size: '5.4 GB' },
  { name: 'mistral', desc: 'Mistral 7B — High quality', size: '4.1 GB' },
  { name: 'phi3', desc: 'Microsoft Phi-3 — Compact powerhouse', size: '2.3 GB' },
  { name: 'codellama', desc: 'Code Llama — Programming focused', size: '3.8 GB' },
  { name: 'brxce/stable-diffusion-prompt-generator', desc: 'Stable Diffusion Prompt Generator — Prompt engineering for image generation', size: '4.1 GB' },
  { name: 'fak-ai/pdf-generator', desc: 'PDF Generator — Converts asked data into a beautifully formatted PDF document', size: '0.0 GB' },
]

export function ModelsView({ models, loading, error, connected, onRefresh }: ModelsViewProps) {
  const [pullName, setPullName] = useState('')
  const [pulling, setPulling] = useState(false)
  const [pullProgress, setPullProgress] = useState('')
  const [deleting, setDeleting] = useState<string | null>(null)
  const [search, setSearch] = useState('')

  const handlePull = useCallback(async (name?: string) => {
    const modelName = name ?? pullName?.trim()
    if (!modelName) return

    setPulling(true)
    setPullProgress('Starting download...')

    try {
      const res = await fetch('/api/ollama/pull', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: modelName }),
      })

      if (!res?.ok) {
        const err = await res?.json().catch(() => ({}))
        throw new Error(err?.error ?? 'Pull failed')
      }

      const reader = res?.body?.getReader()
      if (!reader) throw new Error('No stream')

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
              const total = parsed?.total ?? 0
              const completed = parsed?.completed ?? 0
              const status = parsed?.status ?? ''

              if (total > 0 && completed > 0) {
                const pct = Math.round((completed / total) * 100)
                setPullProgress(`${status} — ${pct}%`)
              } else {
                setPullProgress(status || 'Downloading...')
              }
            } catch {
              // skip
            }
          }
        }
      }

      toast.success(`Model "${modelName}" pulled successfully`)
      setPullName('')
      onRefresh?.()
    } catch (err: any) {
      toast.error(err?.message ?? 'Failed to pull model')
    } finally {
      setPulling(false)
      setPullProgress('')
    }
  }, [pullName, onRefresh])

  const handleDelete = useCallback(async (name: string) => {
    setDeleting(name)
    try {
      const res = await fetch('/api/ollama/delete', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      })

      if (!res?.ok) {
        const err = await res?.json().catch(() => ({}))
        throw new Error(err?.error ?? 'Delete failed')
      }

      toast.success(`Model "${name}" deleted`)
      onRefresh?.()
    } catch (err: any) {
      toast.error(err?.message ?? 'Failed to delete model')
    } finally {
      setDeleting(null)
    }
  }, [onRefresh])

  const filteredModels = (models ?? []).filter((m: OllamaModel) =>
    !search?.trim() || m?.name?.toLowerCase()?.includes(search.toLowerCase())
  )

  const installedNames = new Set((models ?? []).map((m: OllamaModel) => m?.name?.split(':')?.[0]))

  return (
    <div className="flex-1 overflow-y-auto p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight">Models</h1>
            <p className="text-sm text-muted-foreground mt-1">Manage your locally installed AI models</p>
          </div>
          <Button variant="outline" size="sm" onClick={onRefresh} disabled={loading}>
            <RefreshCw className={cn('w-4 h-4', loading && 'animate-spin')} />
            Refresh
          </Button>
        </div>

        {/* Pull model */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card border border-border/30 rounded-xl p-5"
        >
          <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <Download className="w-4 h-4 text-primary" />
            Pull a Model
          </h3>
          <div className="flex gap-2">
            <Input
              value={pullName}
              onChange={(e: any) => setPullName(e?.target?.value ?? '')}
              placeholder="Model name (e.g., llama3.2, mistral:7b)"
              className="flex-1 bg-background/50"
              disabled={pulling || !connected}
              onKeyDown={(e: any) => e?.key === 'Enter' && handlePull()}
            />
            <Button
              onClick={() => handlePull()}
              disabled={pulling || !pullName?.trim() || !connected}
              loading={pulling}
              size="default"
            >
              {pulling ? 'Pulling...' : 'Pull'}
            </Button>
          </div>
          {pullProgress && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-xs text-muted-foreground mt-2"
            >
              {pullProgress}
            </motion.p>
          )}

          {/* Popular models */}
          <div className="mt-4">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground/60 mb-2">Popular Models</p>
            <div className="grid grid-cols-2 gap-1.5">
              {POPULAR_MODELS.map((pm: any) => {
                const isInstalled = installedNames.has(pm?.name?.split(':')?.[0])
                return (
                  <button
                    key={pm?.name}
                    onClick={() => !isInstalled && handlePull(pm?.name)}
                    disabled={pulling || !connected || isInstalled}
                    className={cn(
                      'text-left px-3 py-2 rounded-lg border border-border/20 transition-all text-xs',
                      isInstalled
                        ? 'bg-primary/5 border-primary/20 cursor-default'
                        : 'hover:bg-accent hover:border-border/40 cursor-pointer'
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 truncate">
                        <ModelLogo model={pm?.name} className="w-3.5 h-3.5 flex-shrink-0" />
                        <span className="font-medium truncate">{pm?.name}</span>
                      </div>
                      {isInstalled && <Check className="w-3 h-3 text-primary flex-shrink-0" />}
                    </div>
                    <p className="text-muted-foreground/60 mt-0.5 text-[10px]">{pm?.desc}</p>
                  </button>
                )
              })}
            </div>
          </div>
        </motion.div>

        {/* Installed models */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold flex items-center gap-2">
              <HardDrive className="w-4 h-4 text-muted-foreground" />
              Installed Models ({(models ?? []).length})
            </h3>
            {(models ?? []).length > 3 && (
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(e: any) => setSearch(e?.target?.value ?? '')}
                  placeholder="Search..."
                  className="h-8 pl-8 w-48 text-xs bg-background/50"
                  size="sm"
                />
              </div>
            )}
          </div>

          {!connected ? (
            <div className="bg-card border border-border/30 rounded-xl p-8 text-center">
              <AlertCircle className="w-8 h-8 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">Ollama is not connected</p>
              <p className="text-xs text-muted-foreground/50 mt-1">
                Start Ollama to manage your models
              </p>
            </div>
          ) : loading ? (
            <div className="grid gap-3">
              {[1, 2, 3].map((i: number) => (
                <div key={i} className="bg-card border border-border/30 rounded-xl p-4 animate-pulse">
                  <div className="h-4 bg-muted rounded w-32 mb-2" />
                  <div className="h-3 bg-muted rounded w-48" />
                </div>
              ))}
            </div>
          ) : (filteredModels ?? []).length === 0 ? (
            <div className="bg-card border border-border/30 rounded-xl p-8 text-center">
              <Boxes className="w-8 h-8 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">
                {search ? 'No models match your search' : 'No models installed'}
              </p>
              <p className="text-xs text-muted-foreground/50 mt-1">
                Pull a model above to get started
              </p>
            </div>
          ) : (
            <div className="grid gap-2">
              {(filteredModels ?? []).map((m: OllamaModel, i: number) => (
                <motion.div
                  key={m?.name ?? i}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className="bg-card border border-border/30 rounded-xl p-4 flex items-center gap-4 group hover:border-border/50 transition-all"
                >
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <ModelLogo model={m?.name} className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm">{m?.name}</p>
                    <div className="flex items-center gap-3 mt-0.5">
                      <span className="text-xs text-muted-foreground">
                        {((m?.size ?? 0) / 1e9).toFixed(1)} GB
                      </span>
                      {m?.details?.family && (
                        <span className="text-xs text-muted-foreground/50">{m.details.family}</span>
                      )}
                      {m?.details?.parameter_size && (
                        <span className="text-xs text-muted-foreground/50">{m.details.parameter_size}</span>
                      )}
                      {m?.details?.quantization_level && (
                        <span className="text-xs text-muted-foreground/30">{m.details.quantization_level}</span>
                      )}
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => handleDelete(m?.name)}
                    disabled={deleting === m?.name}
                    className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-all"
                  >
                    {deleting === m?.name ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Trash2 className="w-4 h-4" />
                    )}
                  </Button>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
