import type { AgentEvent } from '@/types'

type EventListener = (event: AgentEvent) => void

class EventBus {
  private listeners: Map<string, EventListener[]> = new Map()
  private globalListeners: EventListener[] = []
  private history: AgentEvent[] = []
  private maxHistory = 500

  emit(event: AgentEvent) {
    // Store in history
    this.history.push(event)
    if (this.history.length > this.maxHistory) {
      this.history.shift()
    }

    // Notify agent-specific listeners
    const agentListeners = this.listeners.get(event.agentId) || []
    agentListeners.forEach(fn => fn(event))

    // Notify global listeners (activity feed)
    this.globalListeners.forEach(fn => fn(event))
  }

  onAgent(agentId: string, fn: EventListener): () => void {
    const existing = this.listeners.get(agentId) || []
    this.listeners.set(agentId, [...existing, fn])
    return () => {
      const fns = this.listeners.get(agentId) || []
      this.listeners.set(agentId, fns.filter(f => f !== fn))
    }
  }

  onAll(fn: EventListener): () => void {
    this.globalListeners.push(fn)
    return () => {
      this.globalListeners = this.globalListeners.filter(f => f !== fn)
    }
  }

  getHistory(agentId?: string): AgentEvent[] {
    if (agentId) return this.history.filter(e => e.agentId === agentId)
    return [...this.history]
  }

  clear() {
    this.history = []
  }
}

// Singleton — one bus for the entire app
export const eventBus = new EventBus()
