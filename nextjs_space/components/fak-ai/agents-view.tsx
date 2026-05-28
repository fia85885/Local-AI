'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Bot, Plus, Pencil, Trash2, MessageSquare, X,
  Sparkles, Code2, BookOpen, Briefcase, Heart, Zap,
  GraduationCap, Music
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { OllamaModel } from '@/hooks/use-ollama'
import { toast } from 'sonner'

interface Agent {
  id: string
  name: string
  description: string
  systemPrompt: string
  model: string
  temperature: number
  icon: string
  createdAt: string
}

interface AgentsViewProps {
  models: OllamaModel[]
  connected: boolean
  onStartChat: (agentId: string) => void
}

const ICON_MAP: Record<string, any> = {
  bot: Bot,
  sparkles: Sparkles,
  code: Code2,
  book: BookOpen,
  briefcase: Briefcase,
  heart: Heart,
  zap: Zap,
  graduation: GraduationCap,
  music: Music,
}

const ICON_OPTIONS = Object.keys(ICON_MAP)

export function AgentsView({ models, connected, onStartChat }: AgentsViewProps) {
  const [agents, setAgents] = useState<Agent[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState({
    name: '',
    description: '',
    systemPrompt: '',
    model: 'llama3.2',
    temperature: 0.7,
    icon: 'bot',
  })

  const fetchAgents = useCallback(async () => {
    try {
      const res = await fetch('/api/agents')
      const data = await res?.json().catch(() => ({}))
      setAgents(data?.agents ?? [])
    } catch {
      setAgents([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchAgents()
  }, [fetchAgents])

  const resetForm = useCallback(() => {
    setForm({ name: '', description: '', systemPrompt: '', model: (models ?? [])?.[0]?.name ?? 'llama3.2', temperature: 0.7, icon: 'bot' })
    setEditingId(null)
    setShowForm(false)
  }, [models])

  const handleSubmit = useCallback(async () => {
    if (!form?.name?.trim()) {
      toast.error('Agent name is required')
      return
    }

    try {
      const url = editingId ? `/api/agents/${editingId}` : '/api/agents'
      const method = editingId ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })

      if (!res?.ok) {
        const err = await res?.json().catch(() => ({}))
        throw new Error(err?.error ?? 'Failed to save agent')
      }

      toast.success(editingId ? 'Agent updated' : 'Agent created')
      resetForm()
      fetchAgents()
    } catch (err: any) {
      toast.error(err?.message ?? 'Failed to save agent')
    }
  }, [form, editingId, resetForm, fetchAgents])

  const handleEdit = useCallback((agent: Agent) => {
    setForm({
      name: agent?.name ?? '',
      description: agent?.description ?? '',
      systemPrompt: agent?.systemPrompt ?? '',
      model: agent?.model ?? 'llama3.2',
      temperature: agent?.temperature ?? 0.7,
      icon: agent?.icon ?? 'bot',
    })
    setEditingId(agent?.id ?? null)
    setShowForm(true)
  }, [])

  const handleDelete = useCallback(async (id: string) => {
    try {
      await fetch(`/api/agents/${id}`, { method: 'DELETE' })
      toast.success('Agent deleted')
      fetchAgents()
    } catch {
      toast.error('Failed to delete agent')
    }
  }, [fetchAgents])

  return (
    <div className="flex-1 overflow-y-auto p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight">Agents</h1>
            <p className="text-sm text-muted-foreground mt-1">Create custom AI agents with specialized behaviors</p>
          </div>
          <Button onClick={() => { resetForm(); setShowForm(true) }} size="sm">
            <Plus className="w-4 h-4" />
            New Agent
          </Button>
        </div>

        {/* Form */}
        <AnimatePresence>
          {showForm && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="bg-card border border-border/30 rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold">{editingId ? 'Edit Agent' : 'Create Agent'}</h3>
                  <button onClick={resetForm} className="text-muted-foreground hover:text-foreground">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-xs">Name</Label>
                    <Input
                      value={form?.name ?? ''}
                      onChange={(e: any) => setForm((p: any) => ({ ...(p ?? {}), name: e?.target?.value ?? '' }))}
                      placeholder="Agent name"
                      className="bg-background/50"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs">Model</Label>
                    <select
                      value={form?.model ?? 'llama3.2'}
                      onChange={(e: any) => setForm((p: any) => ({ ...(p ?? {}), model: e?.target?.value ?? '' }))}
                      className="w-full h-10 rounded-lg border border-input bg-background/50 px-3 text-sm"
                    >
                      {(models ?? []).length === 0 ? (
                        <option value="llama3.2">llama3.2 (not installed)</option>
                      ) : (
                        (models ?? []).map((m: OllamaModel) => (
                          <option key={m?.name} value={m?.name}>{m?.name}</option>
                        ))
                      )}
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-xs">Description</Label>
                  <Input
                    value={form?.description ?? ''}
                    onChange={(e: any) => setForm((p: any) => ({ ...(p ?? {}), description: e?.target?.value ?? '' }))}
                    placeholder="Brief description of this agent"
                    className="bg-background/50"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-xs">System Prompt</Label>
                  <Textarea
                    value={form?.systemPrompt ?? ''}
                    onChange={(e: any) => setForm((p: any) => ({ ...(p ?? {}), systemPrompt: e?.target?.value ?? '' }))}
                    placeholder="You are a helpful AI assistant that..."
                    className="bg-background/50 min-h-[100px]"
                  />
                </div>

                <div className="flex items-center gap-4">
                  <div className="space-y-2">
                    <Label className="text-xs">Icon</Label>
                    <div className="flex gap-1">
                      {ICON_OPTIONS.map((iconKey: string) => {
                        const IconComp = ICON_MAP[iconKey] ?? Bot
                        return (
                          <button
                            key={iconKey}
                            onClick={() => setForm((p: any) => ({ ...(p ?? {}), icon: iconKey }))}
                            className={cn(
                              'w-8 h-8 rounded-lg flex items-center justify-center transition-all',
                              form?.icon === iconKey ? 'bg-primary/10 text-primary' : 'hover:bg-accent text-muted-foreground'
                            )}
                          >
                            <IconComp className="w-4 h-4" />
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  <div className="flex-1 space-y-2">
                    <Label className="text-xs">Temperature: {(form?.temperature ?? 0.7)?.toFixed?.(1)}</Label>
                    <input
                      type="range"
                      min={0}
                      max={2}
                      step={0.1}
                      value={form?.temperature ?? 0.7}
                      onChange={(e: any) => setForm((p: any) => ({ ...(p ?? {}), temperature: parseFloat(e?.target?.value ?? '0.7') }))}
                      className="w-full h-1.5 bg-secondary rounded-full appearance-none cursor-pointer accent-primary"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2">
                  <Button variant="outline" size="sm" onClick={resetForm}>Cancel</Button>
                  <Button size="sm" onClick={handleSubmit}>{editingId ? 'Update' : 'Create'} Agent</Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Agents list */}
        {loading ? (
          <div className="grid grid-cols-2 gap-3">
            {[1, 2, 3, 4].map((i: number) => (
              <div key={i} className="bg-card border border-border/30 rounded-xl p-5 animate-pulse">
                <div className="h-8 w-8 bg-muted rounded-lg mb-3" />
                <div className="h-4 bg-muted rounded w-24 mb-2" />
                <div className="h-3 bg-muted rounded w-40" />
              </div>
            ))}
          </div>
        ) : (agents ?? []).length === 0 ? (
          <div className="bg-card border border-border/30 rounded-xl p-12 text-center">
            <Bot className="w-10 h-10 text-muted-foreground/20 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">No agents yet</p>
            <p className="text-xs text-muted-foreground/50 mt-1">Create your first agent to get started</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {(agents ?? []).map((agent: Agent, i: number) => {
              const IconComp = ICON_MAP[agent?.icon ?? 'bot'] ?? Bot
              return (
                <motion.div
                  key={agent?.id ?? i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="bg-card border border-border/30 rounded-xl p-5 group hover:border-border/50 transition-all"
                >
                  <div className="flex items-start justify-between">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <IconComp className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => handleEdit(agent)}
                        className="p-1.5 rounded-lg hover:bg-accent text-muted-foreground hover:text-foreground transition-colors"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(agent?.id)}
                        className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <h3 className="font-semibold text-sm mt-3">{agent?.name ?? 'Untitled'}</h3>
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{agent?.description || 'No description'}</p>

                  <div className="flex items-center gap-2 mt-3 text-[10px] text-muted-foreground/50">
                    <span>{agent?.model ?? 'unknown'}</span>
                    <span>•</span>
                    <span>Temp: {(agent?.temperature ?? 0.7)?.toFixed?.(1)}</span>
                  </div>

                  <Button
                    variant="outline"
                    size="xs"
                    className="mt-3 w-full"
                    onClick={() => onStartChat?.(agent?.id)}
                    disabled={!connected}
                  >
                    <MessageSquare className="w-3 h-3" />
                    Start Chat
                  </Button>
                </motion.div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
