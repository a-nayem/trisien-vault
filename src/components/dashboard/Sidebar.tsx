'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAppStore } from '@/lib/store'
import { Settings, LayoutDashboard, ChevronLeft, ChevronRight } from 'lucide-react'
import type { AgentId } from '@/types'

const AGENTS: { id: AgentId; emoji: string; label: string }[] = [
  { id: 'researcher', emoji: '🔍', label: 'Researcher' },
  { id: 'summarizer', emoji: '📝', label: 'Summarizer' },
  { id: 'task-manager', emoji: '✅', label: 'Task Manager' },
  { id: 'connector', emoji: '🔗', label: 'Connector' },
]

const COLOR_MAP: Record<AgentId, string> = {
  researcher: 'var(--researcher)',
  summarizer: 'var(--summarizer)',
  'task-manager': 'var(--taskmanager)',
  connector: 'var(--connector)',
}

export function Sidebar() {
  const { sidebarOpen, setSidebarOpen, agents, setSettingsOpen } = useAppStore()
  const pathname = usePathname()

  return (
    <aside
      className="flex flex-col transition-all duration-300 flex-shrink-0"
      style={{
        width: sidebarOpen ? '220px' : '60px',
        background: 'var(--surface)',
        borderRight: '1px solid var(--border)',
      }}
    >
      {/* Logo */}
      <div className="flex items-center justify-between px-4 py-5" style={{ borderBottom: '1px solid var(--border)' }}>
        {sidebarOpen && (
          <span className="font-display font-bold text-sm tracking-widest uppercase" style={{ color: 'var(--accent)' }}>
            2nd Brain
          </span>
        )}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="ml-auto rounded-lg p-1.5 transition-colors hover:bg-white/5"
          style={{ color: 'var(--muted)' }}
        >
          {sidebarOpen ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 space-y-1 px-2 overflow-y-auto">
        <NavItem
          href="/dashboard"
          active={pathname === '/dashboard'}
          icon={<LayoutDashboard size={16} />}
          label="Dashboard"
          open={sidebarOpen}
        />

        {sidebarOpen && (
          <p className="px-3 pt-4 pb-1 text-xs font-mono uppercase tracking-widest" style={{ color: 'var(--muted)' }}>
            Agents
          </p>
        )}

        {AGENTS.map(({ id, emoji, label }) => {
          const isActive = pathname === `/agents/${id}`
          const status = agents[id].status
          const color = COLOR_MAP[id]
          return (
            <Link
              key={id}
              href={`/agents/${id}`}
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 transition-all duration-150 group"
              style={{
                background: isActive ? `${color}15` : 'transparent',
                border: isActive ? `1px solid ${color}30` : '1px solid transparent',
                color: isActive ? color : 'var(--muted)',
              }}
            >
              <span className="text-sm flex-shrink-0">{emoji}</span>
              {sidebarOpen && (
                <>
                  <span className="text-sm font-medium truncate flex-1">{label}</span>
                  {status !== 'idle' && (
                    <span
                      className="agent-dot flex-shrink-0"
                      style={{ background: color }}
                    />
                  )}
                </>
              )}
            </Link>
          )
        })}
      </nav>

      {/* Settings */}
      <div className="px-2 py-3" style={{ borderTop: '1px solid var(--border)' }}>
        <button
          onClick={() => setSettingsOpen(true)}
          className="flex items-center gap-3 w-full rounded-lg px-3 py-2.5 transition-colors hover:bg-white/5"
          style={{ color: 'var(--muted)' }}
        >
          <Settings size={16} className="flex-shrink-0" />
          {sidebarOpen && <span className="text-sm">Settings</span>}
        </button>
      </div>
    </aside>
  )
}

function NavItem({ href, active, icon, label, open }: {
  href: string; active: boolean; icon: React.ReactNode; label: string; open: boolean
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 rounded-lg px-3 py-2.5 transition-all duration-150"
      style={{
        background: active ? 'var(--accent-dim)' : 'transparent',
        color: active ? 'var(--accent)' : 'var(--muted)',
      }}
    >
      <span className="flex-shrink-0">{icon}</span>
      {open && <span className="text-sm font-medium">{label}</span>}
    </Link>
  )
}
