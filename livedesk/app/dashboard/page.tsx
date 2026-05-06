'use client'

import { useState } from 'react'
import { RoomType } from '@/lib/types'
import Header from '@/components/Header'
import RoomTabs from '@/components/RoomTabs'
import MainLeads from '@/components/rooms/MainLeads'
import WaitingRoom from '@/components/rooms/WaitingRoom'
import ScheduledRoom from '@/components/rooms/ScheduledRoom'
import FixedRoom from '@/components/rooms/FixedRoom'
import BlockedRoom from '@/components/rooms/BlockedRoom'
import WasteRoom from '@/components/rooms/WasteRoom'

export default function Dashboard() {
  const [activeRoom, setActiveRoom] = useState<RoomType>('MAIN')

  const renderRoom = () => {
    if (activeRoom === 'MAIN') return <MainLeads />
    if (activeRoom === 'WAITING') return <WaitingRoom />
    if (activeRoom === 'SCHEDULED') return <ScheduledRoom />
    if (activeRoom === 'FIXED') return <FixedRoom />
    if (activeRoom === 'BLOCKED') return <BlockedRoom />
    if (activeRoom === 'WASTE') return <WasteRoom />

    return <MainLeads />
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <RoomTabs
        activeRoom={activeRoom}
        setActiveRoom={setActiveRoom}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {renderRoom()}
      </main>
    </div>
  )
}