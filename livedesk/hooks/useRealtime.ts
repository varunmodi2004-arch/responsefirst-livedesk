import { useEffect, useRef } from 'react'
import { supabase } from '@/lib/supabase'

// A simple counter so every hook instance gets a unique channel name.
// Supabase throws "cannot add callbacks after subscribe()" when two
// instances share the same channel name — this prevents that entirely.
let instanceCounter = 0

export function useRealtimeLeads(onUpdate: () => void) {
  // Always call the latest version of onUpdate without re-subscribing
  const callbackRef = useRef(onUpdate)
  useEffect(() => {
    callbackRef.current = onUpdate
  }, [onUpdate])

  useEffect(() => {
    // Each mount gets its own unique channel name
    const channelName = `leads-realtime-${++instanceCounter}`

    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: '*',       // INSERT, UPDATE, DELETE
          schema: 'public',
          table: 'leads',
        },
        () => {
          callbackRef.current()
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          console.log(`✅ Realtime connected [${channelName}]`)
        }
      })

    return () => {
      supabase.removeChannel(channel)
    }
  }, []) // Runs once per mount — unique name prevents the conflict
}