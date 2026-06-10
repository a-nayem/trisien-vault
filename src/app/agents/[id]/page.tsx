// Server component — do NOT add 'use client' here
// generateStaticParams requires a server component
import { AgentChatPage } from '@/components/chat/AgentChatPage'
import type { AgentId } from '@/types'

interface Props {
  params: { id: string }
}

export default function AgentPage({ params }: Props) {
  return <AgentChatPage agentId={params.id as AgentId} />
}

export function generateStaticParams() {
  return [
    { id: 'researcher' },
    { id: 'summarizer' },
    { id: 'task-manager' },
    { id: 'connector' },
  ]
}
