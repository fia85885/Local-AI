'use client'

import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  MessageSquare, Bot, LayoutDashboard, Settings, Plus,
  ChevronLeft, ChevronRight, Search, Trash2, Boxes,
  Circle, Zap
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { ConversationSummary } from '@/hooks/use-conversations'

interface SidebarProps {
  collapsed: boolean
  onToggle: () => void
  conversations: ConversationSummary[]
  activeConversationId: string | null
  onSelectConversation: (id: string) => void
  onNewChat: () => void
  onDeleteConversation: (id: string) => void
  activePage: string
  onNavigate: (page: string) => void
  connected: boolean
  activeModel: string | null
}

const NAV_ITEMS = [
  { id: 'chat', label: 'Chat', icon: MessageSquare },
  { id: 'models', label: 'Models', icon: Boxes },
  { id: 'agents', label: 'Agents', icon: Bot },
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'settings', label: 'Settings', icon: Settings },
]

export function Sidebar({
  collapsed,
  onToggle,
  conversations,
  activeConversationId,
  onSelectConversation,
  onNewChat,
  onDeleteConversation,
  activePage,
  onNavigate,
  connected,
  activeModel,
}: SidebarProps) {
  const [searchQuery, setSearchQuery] = useState('')

  const filteredConversations = useMemo(() => {
    if (!searchQuery?.trim()) return conversations ?? []
    const q = searchQuery.toLowerCase()
    return (conversations ?? []).filter((c: ConversationSummary) =>
      c?.title?.toLowerCase()?.includes(q)
    )
  }, [conversations, searchQuery])

  const formatTime = (dateStr: string) => {
    try {
      const d = new Date(dateStr)
      const now = new Date()
      const diff = now.getTime() - d.getTime()
      if (diff < 60000) return 'Just now'
      if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`
      if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`
      if (diff < 604800000) return `${Math.floor(diff / 86400000)}d ago`
      return d.toLocaleDateString()
    } catch {
      return ''
    }
  }

  return (
    <TooltipProvider delayDuration={0}>
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? 60 : 280 }}
        transition={{ duration: 0.25, ease: [0.25, 0.1, 0.25, 1] }}
        className="flex flex-col h-full border-r border-border/50 bg-card/50 relative flex-shrink-0 overflow-hidden"
      >
        {/* Toggle button – sits on the sidebar border for easy discovery */}
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              onClick={onToggle}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className={cn(
                "absolute -right-[14px] top-[18px] z-50 w-7 h-7 rounded-full",
                "bg-background border-2 border-primary/40 text-muted-foreground",
                "flex items-center justify-center transition-all duration-200",
                "shadow-[0_0_8px_rgba(var(--primary-rgb,99,102,241),0.15)]",
                "hover:shadow-[0_0_14px_rgba(var(--primary-rgb,99,102,241),0.35)]",
                "hover:border-primary/70 hover:text-primary hover:scale-110 hover:bg-primary/5",
                "cursor-pointer active:scale-95",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
              )}
            >
              {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
          </TooltipTrigger>
          <TooltipContent side="right" sideOffset={8} className="text-xs">
            {collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          </TooltipContent>
        </Tooltip>

        {/* Logo area */}
        <div
          onClick={onNewChat}
          className="p-3 flex items-center gap-2 min-h-[56px] cursor-pointer select-none"
        >
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
            <Zap className="w-4 h-4 text-primary" />
          </div>
          <AnimatePresence>
            {!collapsed && (
              <motion.span
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: 'auto' }}
                exit={{ opacity: 0, width: 0 }}
                className="font-display font-bold text-lg tracking-tight whitespace-nowrap overflow-hidden"
              >
                FAK AI
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        {/* New Chat button */}
        <div className="px-2 pb-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                onClick={onNewChat}
                variant="outline"
                size={collapsed ? 'icon-sm' : 'sm'}
                className={cn(
                  'w-full border-dashed border-border/50 hover:border-primary/50 hover:bg-primary/5 transition-all',
                  collapsed && 'h-8 w-8 mx-auto'
                )}
              >
                <Plus className="w-4 h-4" />
                {!collapsed && <span className="ml-1">New Chat</span>}
              </Button>
            </TooltipTrigger>
            {collapsed && <TooltipContent side="right">New Chat</TooltipContent>}
          </Tooltip>
        </div>

        {/* Navigation */}
        <nav className="px-2 space-y-0.5">
          {NAV_ITEMS.map((item: any) => (
            <Tooltip key={item?.id}>
              <TooltipTrigger asChild>
                <button
                  onClick={() => onNavigate?.(item?.id)}
                  className={cn(
                    'w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm transition-all duration-150',
                    'hover:bg-accent/80',
                    activePage === item?.id
                      ? 'bg-accent text-accent-foreground font-medium'
                      : 'text-muted-foreground hover:text-foreground',
                    collapsed && 'justify-center px-0'
                  )}
                >
                  <item.icon className="w-4 h-4 flex-shrink-0" />
                  {!collapsed && <span className="truncate">{item?.label}</span>}
                </button>
              </TooltipTrigger>
              {collapsed && <TooltipContent side="right">{item?.label}</TooltipContent>}
            </Tooltip>
          ))}
        </nav>

        {/* Chat history */}
        <AnimatePresence>
          {!collapsed && activePage === 'chat' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 flex flex-col min-h-0 mt-3"
            >
              <div className="px-3 pb-2">
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                  <Input
                    value={searchQuery}
                    onChange={(e: any) => setSearchQuery(e?.target?.value ?? '')}
                    placeholder="Search chats..."
                    className="h-8 pl-8 text-xs bg-background/50 border-border/30"
                    size="sm"
                  />
                </div>
              </div>
              <div className="px-2 pb-1">
                <span className="text-[10px] uppercase tracking-wider text-muted-foreground/60 px-1.5">Recent</span>
              </div>
              <ScrollArea className="flex-1">
                <div className="px-2 space-y-0.5">
                  {(filteredConversations ?? []).length === 0 ? (
                    <p className="text-xs text-muted-foreground/50 text-center py-6">No conversations yet</p>
                  ) : (
                    (filteredConversations ?? []).map((conv: ConversationSummary) => (
                      <motion.div
                        key={conv?.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        className={cn(
                          'group flex items-center gap-2 px-2.5 py-2 rounded-lg cursor-pointer text-sm transition-all duration-150',
                          'hover:bg-accent/50',
                          activeConversationId === conv?.id
                            ? 'bg-accent text-accent-foreground'
                            : 'text-muted-foreground hover:text-foreground'
                        )}
                        onClick={() => onSelectConversation?.(conv?.id)}
                      >
                        <MessageSquare className="w-3.5 h-3.5 flex-shrink-0 opacity-50" />
                        <div className="flex-1 min-w-0">
                          <p className="truncate text-xs font-medium">{conv?.title ?? 'New Chat'}</p>
                          <p className="text-[10px] text-muted-foreground/50 truncate">
                            {formatTime(conv?.updatedAt ?? conv?.createdAt ?? '')}
                          </p>
                        </div>
                        <button
                          onClick={(e: any) => {
                            e?.stopPropagation?.()
                            onDeleteConversation?.(conv?.id)
                          }}
                          className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-destructive/10 hover:text-destructive transition-all"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </motion.div>
                    ))
                  )}
                </div>
              </ScrollArea>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bottom status */}
        <div className="mt-auto border-t border-border/30 p-3">
          <div className="flex items-center gap-2">
            <Circle
              className={cn(
                'w-2.5 h-2.5 flex-shrink-0',
                connected ? 'fill-emerald-500 text-emerald-500' : 'fill-red-500 text-red-500'
              )}
            />
            {!collapsed && (
              <div className="min-w-0">
                <p className="text-[10px] text-muted-foreground truncate">
                  {connected ? 'Ollama Connected' : 'Ollama Offline'}
                </p>
                {activeModel && (
                  <p className="text-[10px] text-muted-foreground/50 truncate">{activeModel}</p>
                )}
              </div>
            )}
          </div>
        </div>
      </motion.aside>
    </TooltipProvider>
  )
}
