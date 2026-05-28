'use client'

import { useState, useCallback, useEffect } from 'react'
import { Sidebar } from './sidebar'
import { TopBar } from './top-bar'
import { ChatView } from './chat-view'
import { ModelsView } from './models-view'
import { AgentsView } from './agents-view'
import { DashboardView } from './dashboard-view'
import { SettingsView } from './settings-view'
import { useOllamaStatus, useOllamaModels } from '@/hooks/use-ollama'
import { useConversations } from '@/hooks/use-conversations'
import { useSettings } from '@/hooks/use-settings'

export function AppShell() {
  const [activePage, setActivePage] = useState('chat')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null)
  const [selectedModel, setSelectedModel] = useState<string | null>(null)

  const { connected } = useOllamaStatus()
  const { models, loading: modelsLoading, error: modelsError, refresh: refreshModels } = useOllamaModels()
  const { conversations, refresh: refreshConversations, createConversation, deleteConversation } = useConversations()
  const { settings, updateSettings } = useSettings()

  // Auto-select first model
  useEffect(() => {
    if (!selectedModel && (models ?? []).length > 0) {
      setSelectedModel(models[0]?.name ?? null)
    }
  }, [models, selectedModel])

  const handleNewChat = useCallback(async () => {
    setActivePage('chat')
    setActiveConversationId(null)
  }, [])

  const handleSelectConversation = useCallback((id: string) => {
    setActivePage('chat')
    setActiveConversationId(id)
  }, [])

  const handleNavigate = useCallback((page: string) => {
    setActivePage(page)
  }, [])

  const handleStartChatWithAgent = useCallback(async (agentId: string) => {
    const conv = await createConversation?.(agentId)
    if (conv?.id) {
      setActiveConversationId(conv.id)
      setActivePage('chat')
    }
  }, [createConversation])

  const handleConversationUpdate = useCallback((id?: string) => {
    refreshConversations?.()
    if (id) {
      setActiveConversationId(id)
    }
  }, [refreshConversations])

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-background">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed((p: boolean) => !p)}
        conversations={conversations ?? []}
        activeConversationId={activeConversationId}
        onSelectConversation={handleSelectConversation}
        onNewChat={handleNewChat}
        onDeleteConversation={deleteConversation}
        activePage={activePage}
        onNavigate={handleNavigate}
        connected={connected}
        activeModel={selectedModel}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          connected={connected}
          models={models ?? []}
          selectedModel={selectedModel}
          onSelectModel={setSelectedModel}
          activePage={activePage}
        />

        <main className="flex-1 min-h-0 flex flex-col">
          {activePage === 'chat' && (
            <ChatView
              conversationId={activeConversationId}
              models={models ?? []}
              selectedModel={selectedModel}
              onSelectModel={setSelectedModel}
              connected={connected}
              onNewChat={handleNewChat}
              onConversationUpdate={handleConversationUpdate}
            />
          )}
          {activePage === 'models' && (
            <ModelsView
              models={models ?? []}
              loading={modelsLoading}
              error={modelsError}
              connected={connected}
              onRefresh={refreshModels}
            />
          )}
          {activePage === 'agents' && (
            <AgentsView
              models={models ?? []}
              connected={connected}
              onStartChat={handleStartChatWithAgent}
            />
          )}
          {activePage === 'dashboard' && <DashboardView />}
          {activePage === 'settings' && (
            <SettingsView
              settings={settings ?? {}}
              onSave={updateSettings}
            />
          )}
        </main>
      </div>
    </div>
  )
}
