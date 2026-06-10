import { NextRequest } from 'next/server'
import { callModel } from '@/lib/models/adapter'
import type { ModelProvider } from '@/types'

// Node runtime — edge runtime doesn't support all env vars
// and Ollama calls to localhost are meaningless on Vercel anyway
export const runtime = 'nodejs'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { messages, systemPrompt, model, provider, apiKey, maxTokens } = body

    // Ollama is local-only — on Vercel it will always fail
    // Return a clear error instead of hanging
    if (provider === 'ollama' && process.env.VERCEL) {
      return new Response(
        JSON.stringify({ error: 'Ollama is not available on Vercel. Switch to Anthropic, OpenAI, or OpenRouter in Settings.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      )
    }

    const response = await callModel({
      messages,
      systemPrompt,
      model,
      provider: provider as ModelProvider,
      apiKey,
      stream: true,
      maxTokens,
    })

    if (!response.ok) {
      const error = await response.text()
      return new Response(JSON.stringify({ error }), { status: response.status })
    }

    return new Response(response.body, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    })
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), { status: 500 })
  }
}
