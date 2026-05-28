'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ChevronDown, Circle, Sun, Moon, Monitor, Search, X
} from 'lucide-react'
import { useTheme } from 'next-themes'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { OllamaModel } from '@/hooks/use-ollama'
import { ModelLogo } from './model-logo'

interface TopBarProps {
  connected: boolean
  models: OllamaModel[]
  selectedModel: string | null
  onSelectModel: (model: string) => void
  activePage: string
}

export function TopBar({ connected, models, selectedModel, onSelectModel, activePage }: TopBarProps) {
  const { theme, setTheme } = useTheme()
  const [modelDropdownOpen, setModelDropdownOpen] = useState(false)
  const [themeDropdownOpen, setThemeDropdownOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const modelRef = useRef<HTMLDivElement>(null)
  const themeRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (modelRef?.current && !modelRef.current.contains(e?.target as Node)) {
        setModelDropdownOpen(false)
      }
      if (themeRef?.current && !themeRef.current.contains(e?.target as Node)) {
        setThemeDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const PAGE_TITLES: Record<string, string> = {
    chat: 'Chat',
    models: 'Models',
    agents: 'Agents',
    dashboard: 'Dashboard',
    settings: 'Settings',
  }

  const themeIcon = !mounted ? <Monitor className="w-4 h-4" /> : theme === 'dark' ? <Moon className="w-4 h-4" /> : theme === 'light' ? <Sun className="w-4 h-4" /> : <Monitor className="w-4 h-4" />

  return (
    <header className="h-14 border-b border-border/30 glass-effect flex items-center px-4 gap-3 z-30">
      {/* Page title */}
      <h1 className="font-display font-semibold text-sm tracking-tight">
        {PAGE_TITLES[activePage] ?? 'FAK AI'}
      </h1>

      <div className="flex-1" />

      {/* Model selector */}
      <div ref={modelRef} className="relative">
        <button
          onClick={() => setModelDropdownOpen((p: boolean) => !p)}
          className={cn(
            'flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all',
            'bg-secondary/50 hover:bg-secondary border border-border/30',
            modelDropdownOpen && 'bg-secondary'
          )}
        >
          {connected && selectedModel ? (
            <ModelLogo model={selectedModel} className="w-3.5 h-3.5 flex-shrink-0" />
          ) : (
            <Circle className={cn(
              'w-2 h-2',
              connected ? 'fill-emerald-500 text-emerald-500' : 'fill-red-500 text-red-500'
            )} />
          )}
          <span className="max-w-[140px] truncate">{selectedModel ?? 'No model'}</span>
          <ChevronDown className={cn('w-3 h-3 transition-transform', modelDropdownOpen && 'rotate-180')} />
        </button>

        <AnimatePresence>
          {modelDropdownOpen && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.15 }}
              className="absolute right-0 top-full mt-1 w-60 bg-popover border border-border/50 rounded-lg shadow-lg overflow-hidden z-50"
            >
              {!connected ? (
                <div className="px-3 py-4 text-center">
                  <p className="text-xs text-muted-foreground">Ollama not connected</p>
                  <p className="text-[10px] text-muted-foreground/50 mt-1">Start Ollama to see available models</p>
                </div>
              ) : (models ?? []).length === 0 ? (
                <div className="px-3 py-4 text-center">
                  <p className="text-xs text-muted-foreground">No models installed</p>
                  <p className="text-[10px] text-muted-foreground/50 mt-1">Pull a model from the Models page</p>
                </div>
              ) : (
                <div className="py-1 max-h-60 overflow-y-auto">
                  {(models ?? []).map((m: OllamaModel) => (
                    <button
                      key={m?.name}
                      onClick={() => {
                        onSelectModel?.(m?.name)
                        setModelDropdownOpen(false)
                      }}
                      className={cn(
                        'w-full text-left px-3 py-2 text-xs hover:bg-accent transition-colors flex items-center justify-between',
                        selectedModel === m?.name && 'bg-accent'
                      )}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <ModelLogo model={m?.name} className="w-3.5 h-3.5 flex-shrink-0" />
                        <span className="font-medium truncate">{m?.name}</span>
                      </div>
                      <span className="text-muted-foreground/50 text-[10px] ml-2 flex-shrink-0">
                        {((m?.size ?? 0) / 1e9).toFixed(1)}GB
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Theme toggle */}
      <div ref={themeRef} className="relative">
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => setThemeDropdownOpen((p: boolean) => !p)}
          className="text-muted-foreground hover:text-foreground"
        >
          {themeIcon}
        </Button>

        <AnimatePresence>
          {themeDropdownOpen && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.15 }}
              className="absolute right-0 top-full mt-1 w-36 bg-popover border border-border/50 rounded-lg shadow-lg overflow-hidden z-50"
            >
              {[
                { id: 'light', label: 'Light', icon: Sun },
                { id: 'dark', label: 'Dark', icon: Moon },
                { id: 'system', label: 'System', icon: Monitor },
              ].map((t: any) => (
                <button
                  key={t?.id}
                  onClick={() => {
                    setTheme?.(t?.id)
                    setThemeDropdownOpen(false)
                  }}
                  className={cn(
                    'w-full text-left px-3 py-2 text-xs hover:bg-accent transition-colors flex items-center gap-2',
                    mounted && theme === t?.id && 'bg-accent'
                  )}
                >
                  <t.icon className="w-3.5 h-3.5" />
                  {t?.label}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  )
}
