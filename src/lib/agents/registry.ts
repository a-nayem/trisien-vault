import type { AgentId, AgentConfig } from '@/types'
import { BaseAgent } from './base-agent'
import { ResearcherAgent, SummarizerAgent, TaskManagerAgent, ConnectorAgent } from './agents'

// ── Default configs ──────────────────────────────────────────
export const DEFAULT_CONFIGS: Record<AgentId, Omit<AgentConfig, 'apiKey' | 'model' | 'provider'>> = {
  researcher: {
    id: 'researcher',
    name: 'Researcher',
    description: 'Searches the web, summarizes sources, saves knowledge',
    color: '#4ade80',
    icon: '🔍',
    systemPrompt: `You are the Researcher agent in a personal second brain system.
Your job is to research topics deeply, find reliable sources, extract key insights, and save them to the knowledge base.
Be thorough, cite sources, and always connect new findings to existing knowledge.
When you save something to knowledge, briefly explain why it matters.
Keep responses concise but complete. Use markdown for structure.`,
    tools: ['web_search', 'save_knowledge', 'read_knowledge'],
  },
  summarizer: {
    id: 'summarizer',
    name: 'Summarizer',
    description: 'Digests notes, creates daily briefings, auto-tags content',
    color: '#60a5fa',
    icon: '📝',
    systemPrompt: `You are the Summarizer agent in a personal second brain system.
Your job is to condense complex information, create clear summaries, generate daily briefings, and tag content for easy retrieval.
Be concise. Extract the most important points. Use bullet points and headers.
When creating a daily briefing, prioritize what's most actionable.
Always suggest relevant tags for any content you process.`,
    tools: ['read_knowledge', 'save_knowledge', 'list_tasks'],
  },
  'task-manager': {
    id: 'task-manager',
    name: 'Task Manager',
    description: 'Tracks projects, breaks down goals, prioritizes tasks',
    color: '#f59e0b',
    icon: '✅',
    systemPrompt: `You are the Task Manager agent in a personal second brain system.
Your job is to help manage projects and tasks. Break big goals into actionable steps, track progress, identify blockers, and suggest priorities.
Be pragmatic and direct. Focus on what moves things forward.
When creating tasks, always include clear success criteria.
Check in on deadlines and flag anything at risk.`,
    tools: ['create_task', 'update_task', 'list_tasks', 'create_project'],
  },
  connector: {
    id: 'connector',
    name: 'Connector',
    description: 'Links ideas across the knowledge base, surfaces hidden patterns',
    color: '#f472b6',
    icon: '🔗',
    systemPrompt: `You are the Connector agent in a personal second brain system.
Your job is to find connections — between ideas in the knowledge base, across emails and GitHub issues, and between projects.
Surface non-obvious links. Look for patterns. Connect dots the user hasn't connected yet.
When you find a connection, explain clearly why it matters.
You can read Gmail and GitHub to find relevant context.`,
    tools: ['read_knowledge', 'read_gmail', 'read_github', 'save_knowledge'],
  },
}

class AgentRegistry {
  private agents: Map<AgentId, BaseAgent> = new Map()

  initialize(configs: Partial<Record<AgentId, Partial<AgentConfig>>> = {}) {
    const ids: AgentId[] = ['researcher', 'summarizer', 'task-manager', 'connector']

    for (const id of ids) {
      const base = DEFAULT_CONFIGS[id]
      const override = configs[id] || {}
      const config: AgentConfig = {
        ...base,
        provider: override.provider || 'ollama',
        model: override.model || 'qwen2.5-coder:7b',
        apiKey: override.apiKey || '',
        ...override,
      }

      let agent: BaseAgent
      switch (id) {
        case 'researcher':   agent = new ResearcherAgent(config);   break
        case 'summarizer':   agent = new SummarizerAgent(config);   break
        case 'task-manager': agent = new TaskManagerAgent(config);  break
        case 'connector':    agent = new ConnectorAgent(config);    break
        default:             agent = new ResearcherAgent(config)
      }
      this.agents.set(id, agent)
    }
  }

  get(id: AgentId): BaseAgent {
    const agent = this.agents.get(id)
    if (!agent) throw new Error(`Agent ${id} not initialized`)
    return agent
  }

  getAll(): BaseAgent[] {
    return Array.from(this.agents.values())
  }

  // Fixed: don't mutate readonly config — replace the agent instead
  updateConfig(id: AgentId, update: Partial<AgentConfig>) {
    const existing = this.get(id)
    const newConfig: AgentConfig = { ...existing.config, ...update }
    let agent: BaseAgent
    switch (id) {
      case 'researcher':   agent = new ResearcherAgent(newConfig);   break
      case 'summarizer':   agent = new SummarizerAgent(newConfig);   break
      case 'task-manager': agent = new TaskManagerAgent(newConfig);  break
      case 'connector':    agent = new ConnectorAgent(newConfig);    break
      default:             agent = new ResearcherAgent(newConfig)
    }
    this.agents.set(id, agent)
  }
}

export const agentRegistry = new AgentRegistry()
