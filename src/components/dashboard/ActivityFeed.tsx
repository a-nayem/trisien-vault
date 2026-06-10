'use client'
import { useAppStore } from '@/lib/store'
import { formatDistanceToNow } from 'date-fns'
import type { AgentId } from '@/types'

const COLOR_MAP: Record<AgentId, string> = {
  researcher: 'var(--researcher)',
  summarizer: 'var(--summarizer)',
  'task-manager': 'var(--taskmanager)',
  connector: 'var(--connector)',
}

const EMOJI_MAP: Record<AgentId, string> = {
  researcher: '🔍',
  summarizer: '📝',
  'task-manager': '✅',
  connector: '🔗',
}

export function ActivityFeed() {
  const { activityFeed } = useAppStore()

  return (
    <aside
      className="flex flex-col flex-shrink-0"
      style={{
        width: '260px',
        background: 'var(--surface)',
        borderLeft: '1px solid var(--border)',
      }}
    >
      <div className="px-4 py-4" style={{ borderBottom: '1px solid var(--border)' }}>
        <h2 className="font-display font-bold text-xs uppercase tracking-widest" style={{ color: 'var(--muted)' }}>
          Activity
        </h2>
      </div>

      <div className="flex-1 overflow-y-auto py-2">
        {activityFeed.length === 0 ? (
          <div className="px-4 py-8 text-center">
            <p className="text-xs" style={{ color: 'var(--muted)' }}>
              No activity yet. Start chatting with an agent.
            </p>
          </div>
        ) : (
          activityFeed.map(event => {
            const color = COLOR_MAP[event.agentId]
            const emoji = EMOJI_MAP[event.agentId]
            return (
              <div
                key={event.id}
                className="px-4 py-3 transition-colors hover:bg-white/5 animate-slide-up"
                style={{ borderBottom: '1px solid var(--border)' }}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs">{emoji}</span>
                  <span className="text-xs font-medium" style={{ color }}>
                    {event.agentId.replace('-', ' ')}
                  </span>
                  <span className="text-xs ml-auto font-mono" style={{ color: 'var(--muted)' }}>
                    {formatDistanceToNow(event.timestamp, { addSuffix: true })}
                  </span>
                </div>
                <p className="text-xs leading-relaxed line-clamp-2" style={{ color: 'var(--muted)' }}>
                  {event.content}
                </p>
              </div>
            )
          })
        )}
      </div>
    </aside>
  )
}
