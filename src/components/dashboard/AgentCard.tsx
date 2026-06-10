'use client'
import type { AgentId, AgentStatus, AgentConfig } from '@/types'

const COLOR_MAP: Record<AgentId, string> = {
  researcher: 'var(--researcher)',
  summarizer: 'var(--summarizer)',
  'task-manager': 'var(--taskmanager)',
  connector: 'var(--connector)',
}

const GLOW_MAP: Record<AgentId, string> = {
  researcher: 'var(--glow-researcher)',
  summarizer: 'var(--glow-summarizer)',
  'task-manager': 'var(--glow-taskmanager)',
  connector: 'var(--glow-connector)',
}

const STATUS_LABELS: Record<AgentStatus, string> = {
  idle: 'Idle',
  thinking: 'Thinking...',
  working: 'Working...',
  error: 'Error',
}

interface AgentCardProps {
  agentId: AgentId
  emoji: string
  tagline: string
  status: AgentStatus
  messageCount: number
  config: AgentConfig
  onClick: () => void
}

export function AgentCard({ agentId, emoji, tagline, status, messageCount, config, onClick }: AgentCardProps) {
  const color = COLOR_MAP[agentId]
  const glow = GLOW_MAP[agentId]
  const isActive = status !== 'idle'

  return (
    <button
      onClick={onClick}
      className="text-left rounded-2xl p-6 transition-all duration-300 group"
      style={{
        background: 'var(--surface)',
        border: `1px solid ${isActive ? color + '40' : 'var(--border)'}`,
        boxShadow: isActive ? glow : 'none',
      }}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
          style={{ background: color + '15', border: `1px solid ${color}30` }}
        >
          {emoji}
        </div>
        <div className="flex items-center gap-2">
          <span
            className="agent-dot"
            style={{ background: isActive ? color : 'var(--border-bright)' }}
          />
          <span className="text-xs font-mono" style={{ color: isActive ? color : 'var(--muted)' }}>
            {STATUS_LABELS[status]}
          </span>
        </div>
      </div>

      {/* Name */}
      <h3
        className="font-display font-bold text-lg mb-1 group-hover:text-white transition-colors"
        style={{ color: 'var(--text)' }}
      >
        {config.name}
      </h3>
      <p className="text-xs mb-4" style={{ color: 'var(--muted)' }}>{tagline}</p>

      {/* Footer */}
      <div className="flex items-center justify-between">
        <span className="text-xs font-mono" style={{ color: 'var(--muted)' }}>
          {messageCount} messages
        </span>
        <span
          className="text-xs px-2 py-0.5 rounded-full font-mono"
          style={{ background: color + '15', color }}
        >
          {config.provider} · {config.model.split('/').pop()?.split(':')[0] || config.model}
        </span>
      </div>
    </button>
  )
}
