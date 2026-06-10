import type { AgentConfig, AgentId, ChatMessage, AgentEvent, ToolCall } from '@/types'
import { callModel } from '@/lib/models/adapter'
import { eventBus } from './event-bus'

export abstract class BaseAgent {
  readonly config: AgentConfig

  constructor(config: AgentConfig) {
    this.config = config
  }

  get id(): AgentId { return this.config.id }
  get name(): string { return this.config.name }
  get color(): string { return this.config.color }

  // ── Core chat method — override for custom behavior ──────
  async chat(
    messages: ChatMessage[],
    onChunk: (chunk: string) => void,
    onToolCall?: (call: ToolCall) => void,
  ): Promise<string> {
    const formatted = messages.map(m => ({
      role: m.role === 'assistant' ? 'assistant' : 'user',
      content: m.content,
    }))

    this.emit('status', `thinking`)

    const response = await callModel({
      messages: formatted,
      systemPrompt: this.config.systemPrompt,
      model: this.config.model,
      provider: this.config.provider,
      apiKey: this.config.apiKey,
      stream: true,
    })

    if (!response.ok) {
      const err = await response.text()
      this.emit('error', err)
      throw new Error(`Model error: ${err}`)
    }

    const fullText = await this.streamResponse(response, onChunk)
    this.emit('message', fullText)
    return fullText
  }

  // ── Stream SSE or newline-delimited JSON ─────────────────
  private async streamResponse(
    response: Response,
    onChunk: (chunk: string) => void,
  ): Promise<string> {
    const reader = response.body?.getReader()
    if (!reader) throw new Error('No response body')

    const decoder = new TextDecoder()
    let fullText = ''
    let buffer = ''

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() || ''

      for (const line of lines) {
        const trimmed = line.trim()
        if (!trimmed || trimmed === 'data: [DONE]') continue

        const data = trimmed.startsWith('data: ') ? trimmed.slice(6) : trimmed

        try {
          const json = JSON.parse(data)
          // Anthropic SSE
          if (json.type === 'content_block_delta') {
            const chunk = json.delta?.text || ''
            fullText += chunk
            onChunk(chunk)
          }
          // OpenAI SSE
          else if (json.choices?.[0]?.delta?.content) {
            const chunk = json.choices[0].delta.content
            fullText += chunk
            onChunk(chunk)
          }
          // Ollama
          else if (json.message?.content) {
            const chunk = json.message.content
            fullText += chunk
            onChunk(chunk)
          }
        } catch {
          // non-JSON line, skip
        }
      }
    }

    return fullText
  }

  // ── Emit events to the global activity feed ──────────────
  protected emit(type: AgentEvent['type'], content: string, metadata?: Record<string, unknown>) {
    eventBus.emit({
      id: crypto.randomUUID(),
      agentId: this.id,
      type,
      content,
      timestamp: new Date(),
      metadata,
    })
  }

  // ── Subclasses can override this to add tools ────────────
  getTools(): string[] {
    return this.config.tools
  }

  // ── Default system prompt fallback ───────────────────────
  getSystemPrompt(): string {
    return this.config.systemPrompt
  }
}
