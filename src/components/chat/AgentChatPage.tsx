'use client'
import { useState, useRef, useEffect, useCallback } from 'react'
import { useAppStore } from '@/lib/store'
import { Send, Settings, ArrowLeft, Loader } from 'lucide-react'
import Link from 'next/link'
import type { AgentId, ChatMessage } from '@/types'

const COLOR_MAP: Record<AgentId, string> = {
  researcher: 'var(--researcher)',
  summarizer: 'var(--summarizer)',
  'task-manager': 'var(--taskmanager)',
  connector: 'var(--connector)',
}

interface AgentChatPageProps { agentId: AgentId }

export function AgentChatPage({ agentId }: AgentChatPageProps) {
  const { agents, addMessage, updateLastMessage, updateAgentStatus, setSettingsOpen, setActiveSettingsAgent } = useAppStore()
  const agent = agents[agentId]
  const color = COLOR_MAP[agentId]

  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [agent.messages])

  const sendMessage = useCallback(async () => {
    if (!input.trim() || isLoading) return

    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: input.trim(),
      agentId,
      timestamp: new Date(),
    }
    addMessage(agentId, userMsg)
    setInput('')
    setIsLoading(true)
    updateAgentStatus(agentId, 'thinking')

    // Placeholder for streaming response
    const assistantMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'assistant',
      content: '',
      agentId,
      timestamp: new Date(),
      isStreaming: true,
    }
    addMessage(agentId, assistantMsg)

    try {
      const messages = [...agent.messages, userMsg].map(m => ({
        role: m.role === 'user' ? 'user' : 'assistant',
        content: m.content,
      }))

      const res = await fetch('/api/agent/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages,
          systemPrompt: agent.config.systemPrompt,
          model: agent.config.model,
          provider: agent.config.provider,
          apiKey: agent.config.apiKey,
        }),
      })

      if (!res.ok) throw new Error(await res.text())

      const reader = res.body?.getReader()
      if (!reader) throw new Error('No stream')

      updateAgentStatus(agentId, 'working')
      const decoder = new TextDecoder()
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
            let chunk = ''
            if (json.type === 'content_block_delta') chunk = json.delta?.text || ''
            else if (json.choices?.[0]?.delta?.content) chunk = json.choices[0].delta.content
            else if (json.message?.content) chunk = json.message.content
            if (chunk) updateLastMessage(agentId, chunk)
          } catch { /* non-JSON */ }
        }
      }
    } catch (err) {
      updateLastMessage(agentId, `\n\n_Error: ${err}_`)
    } finally {
      setIsLoading(false)
      updateAgentStatus(agentId, 'idle')
    }
  }, [input, isLoading, agentId, agent, addMessage, updateLastMessage, updateAgentStatus])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div
        className="flex items-center gap-4 px-6 py-4 flex-shrink-0"
        style={{ borderBottom: '1px solid var(--border)', background: 'var(--surface)' }}
      >
        <Link href="/dashboard" className="p-1.5 rounded-lg hover:bg-white/5 transition-colors" style={{ color: 'var(--muted)' }}>
          <ArrowLeft size={16} />
        </Link>
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center text-lg"
          style={{ background: color + '20', border: `1px solid ${color}40` }}
        >
          {agent.config.icon}
        </div>
        <div className="flex-1 min-w-0">
          <h1 className="font-display font-bold text-sm" style={{ color: 'var(--text)' }}>
            {agent.config.name}
          </h1>
          <p className="text-xs truncate" style={{ color: 'var(--muted)' }}>{agent.config.description}</p>
        </div>
        <div className="flex items-center gap-2">
          {isLoading && (
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono" style={{ background: color + '15', color }}>
              <span className="thinking-dot" style={{ background: color }} />
              <span className="thinking-dot" style={{ background: color }} />
              <span className="thinking-dot" style={{ background: color }} />
            </div>
          )}
          <button
            onClick={() => { setActiveSettingsAgent(agentId); setSettingsOpen(true) }}
            className="p-1.5 rounded-lg hover:bg-white/5 transition-colors"
            style={{ color: 'var(--muted)' }}
          >
            <Settings size={16} />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
        {agent.messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center py-20">
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl mb-4"
              style={{ background: color + '15', border: `1px solid ${color}30` }}
            >
              {agent.config.icon}
            </div>
            <h2 className="font-display font-bold text-lg mb-2" style={{ color: 'var(--text)' }}>
              {agent.config.name} is ready
            </h2>
            <p className="text-sm max-w-xs" style={{ color: 'var(--muted)' }}>
              {agent.config.description}
            </p>
          </div>
        )}

        {agent.messages.map(msg => (
          <ChatBubble key={msg.id} message={msg} color={color} agentIcon={agent.config.icon} />
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="px-6 py-4 flex-shrink-0" style={{ borderTop: '1px solid var(--border)' }}>
        <div
          className="flex items-end gap-3 rounded-xl p-3"
          style={{ background: 'var(--surface-2)', border: `1px solid ${isLoading ? color + '40' : 'var(--border)'}`, transition: 'border-color 0.2s' }}
        >
          <textarea
            ref={textareaRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={`Message ${agent.config.name}...`}
            rows={1}
            className="flex-1 bg-transparent resize-none outline-none text-sm leading-relaxed"
            style={{
              color: 'var(--text)',
              fontFamily: 'var(--font-body)',
              maxHeight: '120px',
              overflowY: 'auto',
            }}
          />
          <button
            onClick={sendMessage}
            disabled={!input.trim() || isLoading}
            className="p-2 rounded-lg transition-all duration-200 flex-shrink-0"
            style={{
              background: input.trim() && !isLoading ? color : 'var(--border)',
              color: input.trim() && !isLoading ? '#000' : 'var(--muted)',
            }}
          >
            {isLoading ? <Loader size={16} className="animate-spin" /> : <Send size={16} />}
          </button>
        </div>
        <p className="text-xs mt-2 text-center" style={{ color: 'var(--muted)' }}>
          Enter to send · Shift+Enter for new line
        </p>
      </div>
    </div>
  )
}

function ChatBubble({ message, color, agentIcon }: { message: ChatMessage; color: string; agentIcon: string }) {
  const isUser = message.role === 'user'

  return (
    <div className={`flex gap-3 animate-fade-in ${isUser ? 'flex-row-reverse' : ''}`}>
      {/* Avatar */}
      <div
        className="w-7 h-7 rounded-lg flex items-center justify-center text-sm flex-shrink-0 mt-0.5"
        style={
          isUser
            ? { background: 'var(--accent-dim)', border: '1px solid var(--accent)30', color: 'var(--accent)' }
            : { background: color + '20', border: `1px solid ${color}40` }
        }
      >
        {isUser ? 'Y' : agentIcon}
      </div>

      {/* Bubble */}
      <div
        className="max-w-[75%] rounded-xl px-4 py-3 text-sm leading-relaxed prose-agent"
        style={
          isUser
            ? { background: 'var(--accent-dim)', color: 'var(--text)', border: '1px solid var(--accent)20' }
            : { background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--border)' }
        }
        dangerouslySetInnerHTML={{ __html: renderMarkdown(message.content) }}
      />
    </div>
  )
}

function renderMarkdown(text: string): string {
  if (!text) return '<span class="thinking-dot"></span><span class="thinking-dot"></span><span class="thinking-dot"></span>'
  return text
    .replace(/```(\w*)\n([\s\S]*?)```/g, '<pre><code>$2</code></pre>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(/^### (.+)$/gm, '<h3 style="font-family:var(--font-display);font-weight:700;font-size:0.9em;margin:0.75rem 0 0.25rem">$1</h3>')
    .replace(/^## (.+)$/gm, '<h2 style="font-family:var(--font-display);font-weight:700;font-size:1em;margin:1rem 0 0.25rem">$1</h2>')
    .replace(/^- (.+)$/gm, '<li>$1</li>')
    .replace(/(<li>[\s\S]*?<\/li>)/g, '<ul>$1</ul>')
    .replace(/\n\n/g, '</p><p>')
    .replace(/^(?!<[hup])(.+)$/gm, (m) => m.startsWith('<') ? m : `<p>${m}</p>`)
}
