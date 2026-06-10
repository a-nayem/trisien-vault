// ── Agent types ──────────────────────────────────────────────
export type AgentId = 'researcher' | 'summarizer' | 'task-manager' | 'connector'

export type AgentStatus = 'idle' | 'thinking' | 'working' | 'error'

export interface AgentConfig {
  id: AgentId
  name: string
  description: string
  color: string
  icon: string
  model: string
  apiKey: string
  provider: 'ollama' | 'anthropic' | 'openai' | 'openrouter'
  systemPrompt: string
  tools: string[]
}

export interface AgentEvent {
  id: string
  agentId: AgentId
  type: 'message' | 'tool_call' | 'tool_result' | 'error' | 'status'
  content: string
  timestamp: Date
  metadata?: Record<string, unknown>
}

// ── Chat types ────────────────────────────────────────────────
export interface ChatMessage {
  id: string
  role: 'user' | 'assistant' | 'system' | 'tool'
  content: string
  agentId: AgentId
  timestamp: Date
  toolCalls?: ToolCall[]
  isStreaming?: boolean
}

export interface ToolCall {
  id: string
  name: string
  input: Record<string, unknown>
  output?: string
  status: 'pending' | 'running' | 'done' | 'error'
}

// ── Knowledge types ───────────────────────────────────────────
export interface KnowledgeNode {
  id: string
  title: string
  content: string
  tags: string[]
  source?: string
  agentId?: AgentId
  createdAt: Date
  updatedAt: Date
  connections: string[] // other node IDs
}

export interface KnowledgeEdge {
  id: string
  from: string
  to: string
  label?: string
  weight: number
}

// ── Task types ────────────────────────────────────────────────
export type TaskStatus = 'todo' | 'in-progress' | 'done' | 'blocked'
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent'

export interface Task {
  id: string
  title: string
  description?: string
  status: TaskStatus
  priority: TaskPriority
  tags: string[]
  dueDate?: Date
  createdAt: Date
  updatedAt: Date
  agentNotes?: string
  projectId?: string
}

export interface Project {
  id: string
  name: string
  description?: string
  status: 'active' | 'paused' | 'done'
  tasks: string[]
  createdAt: Date
}

// ── Model types ───────────────────────────────────────────────
export type ModelProvider = 'ollama' | 'anthropic' | 'openai' | 'openrouter'

export interface ModelOption {
  id: string
  name: string
  provider: ModelProvider
  contextLength: number
  free: boolean
}
