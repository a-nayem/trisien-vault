'use client'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AgentId, AgentConfig, ChatMessage, AgentStatus, Task, Project, KnowledgeNode, AgentEvent } from '@/types'
import { DEFAULT_CONFIGS } from '@/lib/agents/registry'

interface AgentState {
  status: AgentStatus
  messages: ChatMessage[]
  config: AgentConfig
}

interface AppStore {
  // ── Agent states ─────────────────────────────────────────
  agents: Record<AgentId, AgentState>
  activeAgentId: AgentId | null
  setActiveAgent: (id: AgentId | null) => void
  updateAgentStatus: (id: AgentId, status: AgentStatus) => void
  addMessage: (id: AgentId, msg: ChatMessage) => void
  updateLastMessage: (id: AgentId, chunk: string) => void
  updateAgentConfig: (id: AgentId, config: Partial<AgentConfig>) => void

  // ── Activity feed ────────────────────────────────────────
  activityFeed: AgentEvent[]
  addEvent: (event: AgentEvent) => void

  // ── Knowledge ────────────────────────────────────────────
  knowledge: KnowledgeNode[]
  addKnowledge: (node: KnowledgeNode) => void
  updateKnowledge: (id: string, updates: Partial<KnowledgeNode>) => void
  deleteKnowledge: (id: string) => void

  // ── Tasks ────────────────────────────────────────────────
  tasks: Task[]
  projects: Project[]
  addTask: (task: Task) => void
  updateTask: (id: string, updates: Partial<Task>) => void
  deleteTask: (id: string) => void
  addProject: (project: Project) => void

  // ── UI ───────────────────────────────────────────────────
  sidebarOpen: boolean
  setSidebarOpen: (open: boolean) => void
  settingsOpen: boolean
  setSettingsOpen: (open: boolean) => void
  activeSettingsAgent: AgentId | null
  setActiveSettingsAgent: (id: AgentId | null) => void
}

const makeDefaultAgentState = (id: AgentId): AgentState => ({
  status: 'idle',
  messages: [],
  config: {
    ...DEFAULT_CONFIGS[id],
    provider: 'ollama',
    model: 'qwen2.5-coder:7b',
    apiKey: '',
  },
})

export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      // ── Agents ─────────────────────────────────────────────
      agents: {
        researcher: makeDefaultAgentState('researcher'),
        summarizer: makeDefaultAgentState('summarizer'),
        'task-manager': makeDefaultAgentState('task-manager'),
        connector: makeDefaultAgentState('connector'),
      },
      activeAgentId: null,
      setActiveAgent: (id) => set({ activeAgentId: id }),
      updateAgentStatus: (id, status) =>
        set(s => ({ agents: { ...s.agents, [id]: { ...s.agents[id], status } } })),
      addMessage: (id, msg) =>
        set(s => ({ agents: { ...s.agents, [id]: { ...s.agents[id], messages: [...s.agents[id].messages, msg] } } })),
      updateLastMessage: (id, chunk) =>
        set(s => {
          const msgs = [...s.agents[id].messages]
          if (msgs.length === 0) return s
          const last = { ...msgs[msgs.length - 1], content: msgs[msgs.length - 1].content + chunk }
          msgs[msgs.length - 1] = last
          return { agents: { ...s.agents, [id]: { ...s.agents[id], messages: msgs } } }
        }),
      updateAgentConfig: (id, config) =>
        set(s => ({ agents: { ...s.agents, [id]: { ...s.agents[id], config: { ...s.agents[id].config, ...config } } } })),

      // ── Activity feed ────────────────────────────────────
      activityFeed: [],
      addEvent: (event) =>
        set(s => ({ activityFeed: [event, ...s.activityFeed].slice(0, 200) })),

      // ── Knowledge ────────────────────────────────────────
      knowledge: [],
      addKnowledge: (node) => set(s => ({ knowledge: [...s.knowledge, node] })),
      updateKnowledge: (id, updates) =>
        set(s => ({ knowledge: s.knowledge.map(n => n.id === id ? { ...n, ...updates } : n) })),
      deleteKnowledge: (id) =>
        set(s => ({ knowledge: s.knowledge.filter(n => n.id !== id) })),

      // ── Tasks ─────────────────────────────────────────────
      tasks: [],
      projects: [],
      addTask: (task) => set(s => ({ tasks: [...s.tasks, task] })),
      updateTask: (id, updates) =>
        set(s => ({ tasks: s.tasks.map(t => t.id === id ? { ...t, ...updates } : t) })),
      deleteTask: (id) => set(s => ({ tasks: s.tasks.filter(t => t.id !== id) })),
      addProject: (project) => set(s => ({ projects: [...s.projects, project] })),

      // ── UI ────────────────────────────────────────────────
      sidebarOpen: true,
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      settingsOpen: false,
      setSettingsOpen: (open) => set({ settingsOpen: open }),
      activeSettingsAgent: null,
      setActiveSettingsAgent: (id) => set({ activeSettingsAgent: id }),
    }),
    {
      name: 'second-brain-store',
      partialize: (s) => ({
        agents: Object.fromEntries(
          Object.entries(s.agents).map(([k, v]) => [k, { config: v.config, messages: v.messages.slice(-50) }])
        ),
        knowledge: s.knowledge,
        tasks: s.tasks,
        projects: s.projects,
      }),
    }
  )
)
