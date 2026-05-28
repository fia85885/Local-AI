'use client'

import { useState, useEffect, useCallback } from 'react'

export interface OllamaModel {
  name: string
  model: string
  size: number
  digest: string
  modifiedAt: string
  details: Record<string, any>
}

export function useOllamaStatus() {
  const [connected, setConnected] = useState(false)
  const [loading, setLoading] = useState(true)

  const check = useCallback(async () => {
    try {
      const res = await fetch(`/api/ollama/status?t=${Date.now()}`)
      const data = await res?.json().catch(() => ({}))
      setConnected(data?.connected ?? false)
    } catch {
      setConnected(false)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    check()
    const interval = setInterval(check, 15000)
    return () => clearInterval(interval)
  }, [check])

  return { connected, loading, refresh: check }
}

export function useOllamaModels() {
  const [models, setModels] = useState<OllamaModel[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchModels = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`/api/ollama/models?t=${Date.now()}`)
      const data = await res?.json().catch(() => ({}))
      if (data?.error) {
        setError(data.error)
        setModels([])
      } else {
        const fetchedModels = data?.models ?? []
        // Inject built-in pseudo-models
        if (!fetchedModels.some((m: OllamaModel) => m.name === 'fak-ai/pdf-generator')) {
          fetchedModels.unshift({
            name: 'fak-ai/pdf-generator',
            model: 'fak-ai/pdf-generator',
            size: 0,
            digest: 'built-in',
            modifiedAt: new Date().toISOString(),
            details: { family: 'tool', parameter_size: 'N/A' }
          })
        }
        setModels(fetchedModels)
      }
    } catch (err: any) {
      setError(err?.message ?? 'Failed to fetch models')
      setModels([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchModels()
  }, [fetchModels])

  return { models, loading, error, refresh: fetchModels }
}
