'use client'

import { Bot } from 'lucide-react'

interface ModelLogoProps {
  model: string | null | undefined
  className?: string
}

export function ModelLogo({ model, className = 'w-4 h-4' }: ModelLogoProps) {
  if (!model) {
    return <Bot className={className} />
  }

  const name = model.toLowerCase()

  // 1. Meta (Llama / CodeLlama)
  if (name.includes('llama')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
        <defs>
          <linearGradient id="meta-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0064e0" />
            <stop offset="100%" stopColor="#00f5d4" />
          </linearGradient>
        </defs>
        <path
          d="M17.5 6C14.8 6 12.8 7.3 12 8.7C11.2 7.3 9.2 6 6.5 6C3.5 6 1 8.5 1 11.8C1 15.8 5 19.3 12 22C19 19.3 23 15.8 23 11.8C23 8.5 20.5 6 17.5 6ZM17.2 14.8C15.1 16.7 12 18.2 12 18.2C12 18.2 8.9 16.7 6.8 14.8C5.5 13.6 4.8 12.5 4.8 11.5C4.8 9.6 6.2 8.1 8.2 8.1C9.6 8.1 10.8 9 11.4 10.3L12 11.6L12.6 10.3C13.2 9 14.4 8.1 15.8 8.1C17.8 8.1 19.2 9.6 19.2 11.5C19.2 12.5 18.5 13.6 17.2 14.8Z"
          fill="url(#meta-grad)"
        />
      </svg>
    )
  }

  // 2. Google (Gemma)
  if (name.includes('gemma')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
        <defs>
          <linearGradient id="gemma-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3f51b5" />
            <stop offset="50%" stopColor="#e91e63" />
            <stop offset="100%" stopColor="#ffeb3b" />
          </linearGradient>
        </defs>
        <path
          d="M12 2C12 2 12.8 7.8 14.8 9.8C16.8 11.8 22 12 22 12C22 12 16.8 12.2 14.8 14.2C12.8 16.2 12 22 12 22C12 22 11.2 16.2 9.2 14.2C7.2 12.2 2 12 2 12C2 12 7.2 11.8 9.2 9.8C11.2 7.8 12 2 12 2Z"
          fill="url(#gemma-grad)"
        />
      </svg>
    )
  }

  // 3. DeepSeek (DeepSeek R1 / etc)
  if (name.includes('deepseek')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
        <defs>
          <linearGradient id="deepseek-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0d47a1" />
            <stop offset="100%" stopColor="#1976d2" />
          </linearGradient>
        </defs>
        <circle cx="12" cy="12" r="10.5" fill="url(#deepseek-grad)" />
        <path
          d="M12 7L13.25 10.75L17 12L13.25 13.25L12 17L10.75 13.25L7 12L10.75 10.75L12 7Z"
          fill="#ffffff"
        />
        <path
          d="M12 9.5L12.65 11.35L14.5 12L12.65 12.65L12 14.5L11.35 12.65L9.5 12L11.35 11.35L12 9.5Z"
          fill="#bbdefb"
        />
      </svg>
    )
  }

  // 4. Qwen (Alibaba)
  if (name.includes('qwen')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
        <defs>
          <linearGradient id="qwen-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ff5722" />
            <stop offset="100%" stopColor="#ff9800" />
          </linearGradient>
        </defs>
        <circle cx="12" cy="12" r="8" stroke="url(#qwen-grad)" strokeWidth="2.5" />
        <path
          d="M17.5 17.5L21.5 21.5"
          stroke="url(#qwen-grad)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
    )
  }

  // 5. Microsoft (Phi)
  if (name.includes('phi')) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg" className={className}>
        <rect x="2" y="2" width="9.2" height="9.2" fill="#f25022" />
        <rect x="12.8" y="2" width="9.2" height="9.2" fill="#7fba00" />
        <rect x="2" y="12.8" width="9.2" height="9.2" fill="#00a4ef" />
        <rect x="12.8" y="12.8" width="9.2" height="9.2" fill="#ffb900" />
      </svg>
    )
  }

  // 6. Mistral AI
  if (name.includes('mistral')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
        <defs>
          <linearGradient id="mistral-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f05a28" />
            <stop offset="100%" stopColor="#ff8a00" />
          </linearGradient>
        </defs>
        <path
          d="M12 2L3 7.5V16.5L12 22L21 16.5V7.5L12 2ZM7.5 9.2L12 6.5L16.5 9.2V14.8L12 17.5L7.5 14.8V9.2Z"
          fill="url(#mistral-grad)"
        />
      </svg>
    )
  }

  // 7. Mixedbread AI (mxbai)
  if (name.includes('mxbai')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
        <defs>
          <linearGradient id="mxbai-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#9c27b0" />
            <stop offset="100%" stopColor="#e040fb" />
          </linearGradient>
        </defs>
        <path d="M12 2L2 7L12 12L22 7L12 2Z" fill="url(#mxbai-grad)" />
        <path d="M2 17L12 22L22 17" stroke="url(#mxbai-grad)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M2 12L12 17L22 12" stroke="url(#mxbai-grad)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )
  }

  // 8. Stable Diffusion / Image Generation
  if (name.includes('stable-diffusion') || name.includes('prompt-generator')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
        <defs>
          <linearGradient id="sd-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ec4899" />
            <stop offset="50%" stopColor="#8b5cf6" />
            <stop offset="100%" stopColor="#3b82f6" />
          </linearGradient>
        </defs>
        <rect x="3" y="3" width="18" height="18" rx="4" stroke="url(#sd-grad)" strokeWidth="2" />
        <circle cx="8.5" cy="8.5" r="2.5" fill="url(#sd-grad)" />
        <path d="M4 20L9 13L13 18L16 14L20 20" stroke="url(#sd-grad)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )
  }

  // Default fallback (sleek AI assistant bot)
  return <Bot className={className} />
}
