'use client'
import { useAppStore } from '@/lib/store'
import { AgentCard } from '@/components/dashboard/AgentCard'
import { useRouter } from 'next/navigation'
import type { AgentId } from '@/types'

const AGENTS: { id: AgentId; emoji: string; tagline: string }[] = [
  { id: 'researcher', emoji: '🔍', tagline: 'Search · Discover · Save' },
  { id: 'summarizer', emoji: '📝', tagline: 'Digest · Brief · Tag' },
  { id: 'task-manager', emoji: '✅', tagline: 'Plan · Track · Prioritize' },
  { id: 'connector', emoji: '🔗', tagline: 'Link · Pattern · Reveal' },
]

export default function DashboardPage() {
  const { agents, knowledge, tasks } = useAppStore()
  const router = useRouter()

  const totalMessages = Object.values(agents).reduce((sum, a) => sum + a.messages.length, 0)

  return (
    <div className="flex-1 overflow-auto p-8">
      {/* Header */}
      <div className="mb-10">
        <h1 className="font-display text-3xl font-bold tracking-tight" style={{ color: 'var(--text)' }}>
          Second Brain
        </h1>
        <p className="mt-1" style={{ color: 'var(--muted)' }}>
          Your agents are ready. What do you want to work on?
        </p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-4 mb-10">
        {[
          { label: 'Knowledge nodes', value: knowledge.length },
          { label: 'Active tasks', value: tasks.filter(t => t.status !== 'done').length },
          { label: 'Messages sent', value: totalMessages },
        ].map(stat => (
          <div key={stat.label} className="glass rounded-xl p-5">
            <div className="font-display text-3xl font-bold" style={{ color: 'var(--accent)' }}>
              {stat.value}
            </div>
            <div className="text-xs mt-1" style={{ color: 'var(--muted)' }}>{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Agent grid */}
      <div className="grid grid-cols-2 gap-5">
        {AGENTS.map(({ id, emoji, tagline }) => (
          <AgentCard
            key={id}
            agentId={id}
            emoji={emoji}
            tagline={tagline}
            status={agents[id].status}
            messageCount={agents[id].messages.length}
            config={agents[id].config}
            onClick={() => router.push(`/agents/${id}`)}
          />
        ))}
      </div>
    </div>
  )
}
