import { BaseAgent } from './base-agent'
import type { AgentConfig, ChatMessage, ToolCall } from '@/types'

// ── Researcher ───────────────────────────────────────────────
export class ResearcherAgent extends BaseAgent {
  constructor(config: AgentConfig) { super(config) }

  async chat(messages: ChatMessage[], onChunk: (c: string) => void, onToolCall?: (t: ToolCall) => void) {
    this.emit('status', 'Researching...')
    return super.chat(messages, onChunk, onToolCall)
  }
}

// ── Summarizer ───────────────────────────────────────────────
export class SummarizerAgent extends BaseAgent {
  constructor(config: AgentConfig) { super(config) }

  async chat(messages: ChatMessage[], onChunk: (c: string) => void, onToolCall?: (t: ToolCall) => void) {
    this.emit('status', 'Summarizing...')
    return super.chat(messages, onChunk, onToolCall)
  }

  async generateDailyBriefing(knowledgeItems: string[]): Promise<string> {
    const prompt = `Generate a concise daily briefing from these knowledge items:\n\n${knowledgeItems.join('\n\n')}\n\nFormat: ## Today's Briefing\n### Key Insights\n### Action Items\n### Connections to Explore`
    let result = ''
    await this.chat(
      [{ id: 'briefing', role: 'user', content: prompt, agentId: this.id, timestamp: new Date() }],
      chunk => { result += chunk },
    )
    return result
  }
}

// ── Task Manager ─────────────────────────────────────────────
export class TaskManagerAgent extends BaseAgent {
  constructor(config: AgentConfig) { super(config) }

  async chat(messages: ChatMessage[], onChunk: (c: string) => void, onToolCall?: (t: ToolCall) => void) {
    this.emit('status', 'Planning...')
    return super.chat(messages, onChunk, onToolCall)
  }

  async breakDownGoal(goal: string): Promise<string> {
    const prompt = `Break down this goal into concrete, actionable tasks:\n\n"${goal}"\n\nFor each task include: title, description, estimated time, priority (low/medium/high/urgent), and success criteria. Format as a numbered list.`
    let result = ''
    await this.chat(
      [{ id: 'breakdown', role: 'user', content: prompt, agentId: this.id, timestamp: new Date() }],
      chunk => { result += chunk },
    )
    return result
  }
}

// ── Connector ────────────────────────────────────────────────
export class ConnectorAgent extends BaseAgent {
  constructor(config: AgentConfig) { super(config) }

  async chat(messages: ChatMessage[], onChunk: (c: string) => void, onToolCall?: (t: ToolCall) => void) {
    this.emit('status', 'Finding connections...')
    return super.chat(messages, onChunk, onToolCall)
  }

  async findConnections(topic: string, knowledgeItems: string[]): Promise<string> {
    const prompt = `Find non-obvious connections between "${topic}" and these knowledge items:\n\n${knowledgeItems.slice(0, 10).join('\n\n')}\n\nLook for: shared themes, cause-and-effect relationships, contradictions, and opportunities.`
    let result = ''
    await this.chat(
      [{ id: 'connections', role: 'user', content: prompt, agentId: this.id, timestamp: new Date() }],
      chunk => { result += chunk },
    )
    return result
  }
}
