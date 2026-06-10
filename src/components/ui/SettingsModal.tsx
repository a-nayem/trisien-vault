'use client'
import { useAppStore } from '@/lib/store'
import { X, Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
import type { AgentId, ModelProvider } from '@/types'
import { AVAILABLE_MODELS } from '@/lib/models/adapter'

const AGENTS: AgentId[] = ['researcher', 'summarizer', 'task-manager', 'connector']

const COLOR_MAP: Record<AgentId, string> = {
  researcher: 'var(--researcher)',
  summarizer: 'var(--summarizer)',
  'task-manager': 'var(--taskmanager)',
  connector: 'var(--connector)',
}

export function SettingsModal() {
  const { settingsOpen, setSettingsOpen, activeSettingsAgent, setActiveSettingsAgent, agents, updateAgentConfig } = useAppStore()
  const [showKeys, setShowKeys] = useState<Record<string, boolean>>({})

  if (!settingsOpen) return null

  const activeId = activeSettingsAgent || 'researcher'
  const agent = agents[activeId]
  const color = COLOR_MAP[activeId]

  const toggleKey = (id: string) => setShowKeys(s => ({ ...s, [id]: !s[id] }))

  const providers: ModelProvider[] = ['ollama', 'anthropic', 'openrouter', 'openai']
  const models = AVAILABLE_MODELS[agent.config.provider] || []

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.7)' }}>
      <div
        className="w-full max-w-2xl rounded-2xl overflow-hidden"
        style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4" style={{ borderBottom: '1px solid var(--border)' }}>
          <h2 className="font-display font-bold text-base" style={{ color: 'var(--text)' }}>Settings</h2>
          <button onClick={() => setSettingsOpen(false)} className="p-1.5 rounded-lg hover:bg-white/5" style={{ color: 'var(--muted)' }}>
            <X size={16} />
          </button>
        </div>

        <div className="flex" style={{ height: '480px' }}>
          {/* Agent tabs */}
          <div className="w-44 flex-shrink-0 py-3" style={{ borderRight: '1px solid var(--border)' }}>
            {AGENTS.map(id => {
              const a = agents[id]
              const isActive = activeId === id
              const c = COLOR_MAP[id]
              return (
                <button
                  key={id}
                  onClick={() => setActiveSettingsAgent(id)}
                  className="w-full flex items-center gap-3 px-4 py-3 transition-colors text-left"
                  style={{
                    background: isActive ? c + '15' : 'transparent',
                    borderLeft: isActive ? `2px solid ${c}` : '2px solid transparent',
                    color: isActive ? c : 'var(--muted)',
                  }}
                >
                  <span>{a.config.icon}</span>
                  <span className="text-sm">{a.config.name}</span>
                </button>
              )
            })}
          </div>

          {/* Config panel */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            <div>
              <h3 className="font-display font-bold text-sm mb-1" style={{ color }}>
                {agent.config.icon} {agent.config.name}
              </h3>
              <p className="text-xs" style={{ color: 'var(--muted)' }}>{agent.config.description}</p>
            </div>

            {/* Provider */}
            <div className="space-y-2">
              <label className="text-xs font-mono uppercase tracking-wider" style={{ color: 'var(--muted)' }}>Provider</label>
              <div className="grid grid-cols-2 gap-2">
                {providers.map(p => (
                  <button
                    key={p}
                    onClick={() => updateAgentConfig(activeId, { provider: p, model: AVAILABLE_MODELS[p]?.[0]?.id || '' })}
                    className="py-2 px-3 rounded-lg text-sm text-left transition-all"
                    style={{
                      background: agent.config.provider === p ? color + '20' : 'var(--surface-2)',
                      border: `1px solid ${agent.config.provider === p ? color + '60' : 'var(--border)'}`,
                      color: agent.config.provider === p ? color : 'var(--muted)',
                    }}
                  >
                    {p === 'ollama' ? '🦙 Ollama (local)' : p === 'anthropic' ? '🔵 Anthropic' : p === 'openrouter' ? '🌐 OpenRouter' : '🟢 OpenAI'}
                  </button>
                ))}
              </div>
            </div>

            {/* Model */}
            <div className="space-y-2">
              <label className="text-xs font-mono uppercase tracking-wider" style={{ color: 'var(--muted)' }}>Model</label>
              <select
                value={agent.config.model}
                onChange={e => updateAgentConfig(activeId, { model: e.target.value })}
                className="w-full rounded-lg px-3 py-2 text-sm outline-none"
                style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', color: 'var(--text)' }}
              >
                {models.map(m => (
                  <option key={m.id} value={m.id}>{m.name}{m.free ? ' (free)' : ''}</option>
                ))}
              </select>
            </div>

            {/* API Key (not needed for Ollama) */}
            {agent.config.provider !== 'ollama' && (
              <div className="space-y-2">
                <label className="text-xs font-mono uppercase tracking-wider" style={{ color: 'var(--muted)' }}>API Key</label>
                <div className="flex gap-2">
                  <input
                    type={showKeys[activeId] ? 'text' : 'password'}
                    value={agent.config.apiKey}
                    onChange={e => updateAgentConfig(activeId, { apiKey: e.target.value })}
                    placeholder={`Enter ${agent.config.provider} API key...`}
                    className="flex-1 rounded-lg px-3 py-2 text-sm outline-none font-mono"
                    style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', color: 'var(--text)' }}
                  />
                  <button
                    onClick={() => toggleKey(activeId)}
                    className="px-3 rounded-lg"
                    style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', color: 'var(--muted)' }}
                  >
                    {showKeys[activeId] ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
                <p className="text-xs" style={{ color: 'var(--muted)' }}>Stored locally in your browser. Never sent to our servers.</p>
              </div>
            )}

            {agent.config.provider === 'ollama' && (
              <div className="rounded-xl p-4 text-xs" style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', color: 'var(--muted)' }}>
                <strong style={{ color: 'var(--text)' }}>Ollama running locally</strong><br />
                Make sure Ollama is running: <code className="font-mono" style={{ color }}>ollama serve</code><br />
                Pull a model: <code className="font-mono" style={{ color }}>ollama pull {agent.config.model}</code>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
