import type { ModelProvider } from '@/types'

export interface ModelRequest {
  messages: { role: string; content: string }[]
  systemPrompt?: string
  model: string
  provider: ModelProvider
  apiKey?: string
  stream?: boolean
  maxTokens?: number
}

export interface ModelResponse {
  content: string
  usage?: { inputTokens: number; outputTokens: number }
}

// ── Route to the right provider ──────────────────────────────
export async function callModel(req: ModelRequest): Promise<Response> {
  switch (req.provider) {
    case 'ollama':
      return callOllama(req)
    case 'anthropic':
      return callAnthropic(req)
    case 'openai':
    case 'openrouter':
      return callOpenAICompat(req)
    default:
      throw new Error(`Unknown provider: ${req.provider}`)
  }
}

// ── Ollama (local dev) ────────────────────────────────────────
async function callOllama(req: ModelRequest): Promise<Response> {
  const ollamaUrl = process.env.OLLAMA_URL || 'http://localhost:11434'
  const messages = req.systemPrompt
    ? [{ role: 'system', content: req.systemPrompt }, ...req.messages]
    : req.messages

  return fetch(`${ollamaUrl}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: req.model || 'llama3',
      messages,
      stream: req.stream ?? true,
      options: { num_predict: req.maxTokens || 2048 },
    }),
  })
}

// ── Anthropic Claude ──────────────────────────────────────────
async function callAnthropic(req: ModelRequest): Promise<Response> {
  const key = req.apiKey || process.env.ANTHROPIC_API_KEY
  if (!key) throw new Error('Anthropic API key not set')

  return fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': key,
      'anthropic-version': '2023-06-01',
      'anthropic-beta': 'messages-2023-12-15',
    },
    body: JSON.stringify({
      model: req.model || 'claude-3-5-haiku-20241022',
      max_tokens: req.maxTokens || 2048,
      system: req.systemPrompt,
      messages: req.messages,
      stream: req.stream ?? true,
    }),
  })
}

// ── OpenAI-compatible (OpenAI + OpenRouter) ───────────────────
async function callOpenAICompat(req: ModelRequest): Promise<Response> {
  const isOpenRouter = req.provider === 'openrouter'
  const baseUrl = isOpenRouter
    ? 'https://openrouter.ai/api/v1'
    : 'https://api.openai.com/v1'
  const key = req.apiKey || (isOpenRouter ? process.env.OPENROUTER_API_KEY : process.env.OPENAI_API_KEY)
  if (!key) throw new Error(`${req.provider} API key not set`)

  const messages = req.systemPrompt
    ? [{ role: 'system', content: req.systemPrompt }, ...req.messages]
    : req.messages

  return fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${key}`,
      ...(isOpenRouter && { 'HTTP-Referer': 'https://second-brain.vercel.app' }),
    },
    body: JSON.stringify({
      model: req.model,
      messages,
      stream: req.stream ?? true,
      max_tokens: req.maxTokens || 2048,
    }),
  })
}

// ── Available models per provider ────────────────────────────
export const AVAILABLE_MODELS = {
  ollama: [
    { id: 'qwen2.5-coder:7b', name: 'Qwen 2.5 Coder 7B', free: true },
    { id: 'qwen2.5-coder:1.5b', name: 'Qwen 2.5 Coder 1.5B', free: true },
    { id: 'llama3.2', name: 'Llama 3.2 3B', free: true },
    { id: 'nomic-embed-text', name: 'Nomic Embed Text', free: true },
  ],
  anthropic: [
    { id: 'claude-3-5-sonnet-20241022', name: 'Claude 3.5 Sonnet', free: false },
    { id: 'claude-3-5-haiku-20241022', name: 'Claude 3.5 Haiku', free: false },
    { id: 'claude-opus-4-5', name: 'Claude Opus 4.5', free: false },
  ],
  openrouter: [
    { id: 'meta-llama/llama-3-8b-instruct:free', name: 'Llama 3 8B (free)', free: true },
    { id: 'mistralai/mistral-7b-instruct:free', name: 'Mistral 7B (free)', free: true },
    { id: 'google/gemma-7b-it:free', name: 'Gemma 7B (free)', free: true },
  ],
  openai: [
    { id: 'gpt-4o', name: 'GPT-4o', free: false },
    { id: 'gpt-4o-mini', name: 'GPT-4o Mini', free: false },
  ],
}
