'use client'
import { Sidebar } from '@/components/dashboard/Sidebar'
import { ActivityFeed } from '@/components/dashboard/ActivityFeed'
import { SettingsModal } from '@/components/ui/SettingsModal'
import { useAppStore } from '@/lib/store'
import { eventBus } from '@/lib/agents/event-bus'
import { useEffect } from 'react'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { addEvent } = useAppStore()

  useEffect(() => {
    const unsub = eventBus.onAll(event => addEvent(event))
    return unsub
  }, [addEvent])

  return (
    <div className="flex h-screen w-screen overflow-hidden" style={{ background: 'var(--bg)' }}>
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-hidden min-w-0">
        {children}
      </main>
      <ActivityFeed />
      <SettingsModal />
    </div>
  )
}
