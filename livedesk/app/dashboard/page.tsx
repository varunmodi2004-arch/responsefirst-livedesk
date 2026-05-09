'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { RoomType } from '@/lib/types'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/components/AuthProvider'
import { useRealtimeLeads } from '@/hooks/useRealtime'
import Header from '@/components/Header'
import RoomTabs from '@/components/RoomTabs'
import MainLeads from '@/components/rooms/MainLeads'
import WaitingRoom from '@/components/rooms/WaitingRoom'
import ScheduledRoom from '@/components/rooms/ScheduledRoom'
import FixedRoom from '@/components/rooms/FixedRoom'
import BlockedRoom from '@/components/rooms/BlockedRoom'
import WasteRoom from '@/components/rooms/WasteRoom'

export default function Dashboard() {
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  const [activeRoom,  setActiveRoom]  = useState<RoomType>('MAIN')
  const [roomCounts,  setRoomCounts]  = useState<Record<string, number>>({})

  // ── Redirect to login if not authenticated ──
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login')
    }
    if (!authLoading && user && !user.user_metadata?.onboarding_complete) {
      router.push('/onboarding')
    }
  }, [user, authLoading, router])

  // ── Fetch live room counts ──
  const fetchCounts = useCallback(async () => {
    if (!user) return

    const [{ data: allLeads }, { data: queueLeads }] = await Promise.all([
      supabase.from('leads').select('room'),
      supabase.from('v_active_queue').select('id'),
    ])

    const counts: Record<string, number> = {}
    allLeads?.forEach((lead) => {
      if (lead.room) counts[lead.room] = (counts[lead.room] ?? 0) + 1
    })
    counts['MAIN'] = queueLeads?.length ?? 0
    setRoomCounts(counts)
  }, [user])

  useEffect(() => {
    if (user) fetchCounts()
  }, [user, fetchCounts])

  // ── Update counts in realtime ──
  useRealtimeLeads(fetchCounts)

  // ── Loading screen ──
  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center
        justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-2 border-gray-700
            border-t-white rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-400 text-sm">Loading your desk...</p>
        </div>
      </div>
    )
  }

  // ── Not logged in — show nothing while redirecting ──
  if (!user) return null
  if (user && !user.user_metadata?.onboarding_complete) return null

  const renderRoom = () => {
    switch (activeRoom) {
      case 'MAIN':      return <MainLeads />
      case 'WAITING':   return <WaitingRoom />
      case 'SCHEDULED': return <ScheduledRoom />
      case 'FIXED':     return <FixedRoom />
      case 'BLOCKED':   return <BlockedRoom />
      case 'WASTE':     return <WasteRoom />
      default:          return <MainLeads />
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <RoomTabs
        activeRoom={activeRoom}
        setActiveRoom={setActiveRoom}
        roomCounts={roomCounts}
      />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {renderRoom()}
      </main>
    </div>
  )
}