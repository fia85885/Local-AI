'use client'

import { useState, useEffect, useCallback } from 'react'

export interface ConversationSummary {
  id: string
  title: string
  agentId: string | null
  createdAt: string
  updatedAt: string
  _count: { messages: number }
  agent: { name: string; icon: string } | null
}

export interface MessageData {
  id: string
  conversationId: string
  role: string
  content: string
  model: string | null
  images?: string | null
  createdAt: string
  isGeneratingImage?: boolean
}

export interface ConversationFull {
  id: string
  title: string
  agentId: string | null
  createdAt: string
  updatedAt: string
  messages: MessageData[]
  agent: {
    id: string
    name: string
    description: string
    systemPrompt: string
    model: string
    temperature: number
    icon: string
  } | null
}

export function useConversations() {
  const [conversations, setConversations] = useState<ConversationSummary[]>([])
  const [loading, setLoading] = useState(true)

  const fetchConversations = useCallback(async () => {
    try {
      const res = await fetch('/api/conversations')
      const data = await res?.json().catch(() => ({}))
      setConversations(data?.conversations ?? [])
    } catch {
      setConversations([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchConversations()
  }, [fetchConversations])

  const createConversation = useCallback(async (agentId?: string) => {
    try {
      const res = await fetch('/api/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agentId }),
      })
      const data = await res?.json().catch(() => ({}))
      if (data?.conversation) {
        await fetchConversations()
        return data.conversation
      }
      return null
    } catch {
      return null
    }
  }, [fetchConversations])

  const deleteConversation = useCallback(async (id: string) => {
    try {
      await fetch(`/api/conversations/${id}`, { method: 'DELETE' })
      await fetchConversations()
    } catch {
      // silent fail
    }
  }, [fetchConversations])

  return { conversations, loading, refresh: fetchConversations, createConversation, deleteConversation }
}
