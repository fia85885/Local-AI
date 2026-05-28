// Ollama API helper
export function getOllamaUrl(): string {
  // In production, this would come from settings DB. For now, use env or default.
  return process.env.OLLAMA_URL || 'http://localhost:11434'
}

export async function checkOllamaConnection(baseUrl?: string): Promise<boolean> {
  try {
    const url = baseUrl || getOllamaUrl()
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 3000)
    const res = await fetch(`${url}/api/tags`, {
      signal: controller.signal,
      cache: 'no-store',
    })
    clearTimeout(timeout)
    return res?.ok ?? false
  } catch {
    return false
  }
}
