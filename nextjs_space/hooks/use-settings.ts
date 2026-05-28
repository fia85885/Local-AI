'use client'

import { useState, useEffect, useCallback } from 'react'

const DEFAULT_SETTINGS: Record<string, string> = {
  theme: 'dark',
  font_size: '14',
  default_temperature: '0.7',
  default_context_length: '4096',
  ollama_url: 'http://localhost:11434',
}

export function useSettings() {
  const [settings, setSettings] = useState<Record<string, string>>(DEFAULT_SETTINGS)
  const [loading, setLoading] = useState(true)

  const fetchSettings = useCallback(async () => {
    try {
      const res = await fetch('/api/settings')
      const data = await res?.json().catch(() => ({}))
      setSettings({ ...DEFAULT_SETTINGS, ...(data?.settings ?? {}) })
    } catch {
      setSettings(DEFAULT_SETTINGS)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchSettings()
  }, [fetchSettings])

  const updateSettings = useCallback(async (updates: Record<string, string>) => {
    try {
      await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      })
      setSettings((prev) => ({ ...(prev ?? {}), ...updates }))
    } catch {
      // silent fail
    }
  }, [])

  return { settings, loading, updateSettings, refresh: fetchSettings }
}
