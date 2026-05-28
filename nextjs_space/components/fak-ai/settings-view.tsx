'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import {
  Settings, Palette, Boxes, Globe, Sun, Moon, Monitor,
  Save, Check
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useTheme } from 'next-themes'
import { toast } from 'sonner'

interface SettingsViewProps {
  settings: Record<string, string>
  onSave: (updates: Record<string, string>) => Promise<void>
}

export function SettingsView({ settings, onSave }: SettingsViewProps) {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [localSettings, setLocalSettings] = useState<Record<string, string>>(settings ?? {})
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    setLocalSettings(settings ?? {})
  }, [settings])

  const handleSave = useCallback(async () => {
    try {
      await onSave?.(localSettings ?? {})
      setSaved(true)
      toast.success('Settings saved')
      setTimeout(() => setSaved(false), 2000)
    } catch {
      toast.error('Failed to save settings')
    }
  }, [localSettings, onSave])

  const updateLocal = useCallback((key: string, value: string) => {
    setLocalSettings((prev) => ({ ...(prev ?? {}), [key]: value }))
  }, [])

  const fontSize = parseInt(localSettings?.font_size ?? '14', 10)
  const defaultTemp = parseFloat(localSettings?.default_temperature ?? '0.7')
  const defaultContext = parseInt(localSettings?.default_context_length ?? '4096', 10)
  const ollamaUrl = localSettings?.ollama_url ?? 'http://localhost:11434'

  const sections = [
    {
      id: 'appearance',
      title: 'Appearance',
      icon: Palette,
      content: (
        <div className="space-y-4">
          <div>
            <Label className="text-xs mb-2 block">Theme</Label>
            <div className="flex gap-2">
              {[
                { id: 'light', label: 'Light', icon: Sun },
                { id: 'dark', label: 'Dark', icon: Moon },
                { id: 'system', label: 'System', icon: Monitor },
              ].map((t: any) => (
                <button
                  key={t?.id}
                  onClick={() => {
                    setTheme?.(t?.id)
                    updateLocal('theme', t?.id)
                  }}
                  className={cn(
                    'flex items-center gap-2 px-4 py-2.5 rounded-lg border text-sm transition-all',
                    mounted && theme === t?.id
                      ? 'border-primary bg-primary/5 text-foreground'
                      : 'border-border/30 hover:bg-accent text-muted-foreground'
                  )}
                >
                  <t.icon className="w-4 h-4" />
                  {t?.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <Label className="text-xs mb-2 block">Font Size: {fontSize ?? 14}px</Label>
            <input
              type="range"
              min={12}
              max={20}
              step={1}
              value={fontSize ?? 14}
              onChange={(e: any) => updateLocal('font_size', e?.target?.value ?? '14')}
              className="w-full h-1.5 bg-secondary rounded-full appearance-none cursor-pointer accent-primary max-w-xs"
            />
            <div className="flex justify-between text-[9px] text-muted-foreground/40 mt-0.5 max-w-xs">
              <span>Small</span>
              <span>Large</span>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'models',
      title: 'Model Defaults',
      icon: Boxes,
      content: (
        <div className="space-y-4">
          <div>
            <Label className="text-xs mb-2 block">Default Temperature: {defaultTemp?.toFixed?.(1) ?? '0.7'}</Label>
            <input
              type="range"
              min={0}
              max={2}
              step={0.1}
              value={defaultTemp ?? 0.7}
              onChange={(e: any) => updateLocal('default_temperature', e?.target?.value ?? '0.7')}
              className="w-full h-1.5 bg-secondary rounded-full appearance-none cursor-pointer accent-primary max-w-xs"
            />
            <div className="flex justify-between text-[9px] text-muted-foreground/40 mt-0.5 max-w-xs">
              <span>Precise (0.0)</span>
              <span>Creative (2.0)</span>
            </div>
          </div>

          <div>
            <Label className="text-xs mb-2 block">Default Context Length</Label>
            <div className="flex gap-2 flex-wrap">
              {[2048, 4096, 8192, 16384, 32768].map((val: number) => (
                <button
                  key={val}
                  onClick={() => updateLocal('default_context_length', String(val))}
                  className={cn(
                    'px-3 py-1.5 rounded-lg text-xs font-mono transition-all border',
                    defaultContext === val
                      ? 'border-primary bg-primary/5 text-foreground'
                      : 'border-border/30 hover:bg-accent text-muted-foreground'
                  )}
                >
                  {val >= 1024 ? `${val / 1024}K` : val}
                </button>
              ))}
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'connection',
      title: 'Connection',
      icon: Globe,
      content: (
        <div className="space-y-4">
          <div>
            <Label className="text-xs mb-2 block">Ollama API URL</Label>
            <Input
              value={ollamaUrl}
              onChange={(e: any) => updateLocal('ollama_url', e?.target?.value ?? '')}
              placeholder="http://localhost:11434"
              className="bg-background/50 max-w-md font-mono text-sm"
            />
            <p className="text-[10px] text-muted-foreground/50 mt-1">
              The URL where your Ollama instance is running
            </p>
          </div>
        </div>
      ),
    },
  ]

  return (
    <div className="flex-1 overflow-y-auto p-6">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight">Settings</h1>
            <p className="text-sm text-muted-foreground mt-1">Configure your FAK AI preferences</p>
          </div>
          <Button size="sm" onClick={handleSave}>
            {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            {saved ? 'Saved' : 'Save Changes'}
          </Button>
        </div>

        {/* Sections */}
        {sections.map((section: any, i: number) => (
          <motion.div
            key={section?.id ?? i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="bg-card border border-border/30 rounded-xl p-5"
          >
            <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
              <section.icon className="w-4 h-4 text-muted-foreground" />
              {section?.title}
            </h3>
            {section?.content}
          </motion.div>
        ))}
      </div>
    </div>
  )
}
