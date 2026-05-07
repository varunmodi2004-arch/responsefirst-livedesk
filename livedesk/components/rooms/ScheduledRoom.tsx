'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRealtimeLeads } from '@/hooks/useRealtime'
import { supabase } from '@/lib/supabase'
import { Lead } from '@/lib/types'
import { markLeadAsBooked, moveLeadToMain } from '@/lib/actions'

function formatScheduled(dateString: string | undefined): string {
  if (!dateString) return '—'
  return new Date(dateString).toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })
}

function isUpcoming(dateString: string | undefined): boolean {
  if (!dateString) return false
  return new Date(dateString) > new Date()
}

export default function ScheduledRoom() {
  const [leads,       setLeads]       = useState<Lead[]>([])
  const [loading,     setLoading]     = useState(true)
  const [error,       setError]       = useState<string | null>(null)
  const [actioningId, setActioningId] = useState<string | null>(null)

  const fetchLeads = useCallback(async () => {
    setLoading(true)
    setError(null)
    const { data, error } = await supabase
      .from('leads')
      .select('*')
      .eq('room', 'SCHEDULED')
      .order('scheduled_at', { ascending: true })
    if (error) setError(error.message)
    else setLeads(data || [])
    setLoading(false)
  }, [])

  useEffect(() => { fetchLeads() }, [fetchLeads])
  useRealtimeLeads(fetchLeads)

  const handleBooked = async (lead: Lead) => {
    if (!confirm(`Mark ${lead.full_name ?? 'this lead'} as BOOKED?`)) return
    setActioningId(lead.id)
    const { error } = await markLeadAsBooked(lead.id, lead.status, lead.room)
    if (error) alert('Error: ' + error.message)
    else fetchLeads()
    setActioningId(null)
  }

  const handleMoveToMain = async (lead: Lead) => {
    if (!confirm(`Move ${lead.full_name ?? 'this lead'} back to Main Leads?`)) return
    setActioningId(lead.id)
    const { error } = await moveLeadToMain(lead.id, lead.status, lead.room)
    if (error) alert('Error: ' + error.message)
    else fetchLeads()
    setActioningId(null)
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-28 text-gray-400">
        <div className="w-8 h-8 border-2 border-gray-200 border-t-purple-500 rounded-full animate-spin mb-3" />
        <p className="text-sm">Loading scheduled meetings...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-red-700 max-w-xl">
        <p className="font-semibold">Error</p>
        <p className="text-sm mt-1">{error}</p>
        <button onClick={fetchLeads} className="mt-3 text-sm underline">Try again</button>
      </div>
    )
  }

  if (leads.length === 0) {
    return (
      <div className="text-center py-28">
        <p className="text-5xl mb-4">📅</p>
        <p className="font-semibold text-gray-700 text-lg">No scheduled meetings</p>
        <p className="text-sm text-gray-400 mt-2">
          When you click Schedule on a lead, it appears here with the meeting date and time.
        </p>
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-xl font-bold text-gray-900">📅 Scheduled Room</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            {leads.length} scheduled meeting{leads.length !== 1 ? 's' : ''}
          </p>
        </div>
        <button
          onClick={fetchLeads}
          className="px-3 py-1.5 rounded-lg text-sm text-gray-500
            border border-gray-200 hover:bg-gray-50 transition"
        >
          🔄 Refresh
        </button>
      </div>

      <div className="space-y-3">
        {leads.map((lead) => {
          const isActioning = actioningId === lead.id
          const upcoming = isUpcoming(lead.scheduled_at)

          return (
            <div
              key={lead.id}
              className="bg-white rounded-xl border border-purple-200
                border-l-4 border-l-purple-500 shadow-sm p-4
                hover:shadow-md transition-shadow"
            >
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="font-bold text-gray-900">
                  {lead.full_name ?? 'Unknown'}
                </span>
                <span className="text-xs px-2 py-0.5 rounded-full font-semibold
                  bg-purple-100 text-purple-700 border border-purple-200">
                  📅 Scheduled
                </span>
                {upcoming ? (
                  <span className="text-xs px-2 py-0.5 rounded-full font-semibold
                    bg-green-100 text-green-700 border border-green-200">
                    ✓ Upcoming
                  </span>
                ) : (
                  <span className="text-xs px-2 py-0.5 rounded-full font-semibold
                    bg-orange-100 text-orange-700 border border-orange-200">
                    ⚠️ Past Due
                  </span>
                )}
              </div>

              <p className="text-sm text-gray-500">
                {lead.phone ?? '—'} · {lead.email ?? '—'}
              </p>
              <p className="text-sm text-gray-500">
                {lead.address}, {lead.city}, {lead.state}
              </p>

              <div className="mt-2 inline-flex items-center gap-2 text-sm
                font-medium px-3 py-1.5 rounded-lg bg-purple-50 text-purple-700">
                📅 Meeting: {formatScheduled(lead.scheduled_at)}
              </div>

              {lead.notes && (
                <p className="text-sm text-gray-600 mt-2 bg-gray-50
                  rounded-lg px-3 py-2 border border-gray-100">
                  📝 {lead.notes}
                </p>
              )}

              <div className="flex gap-2 mt-3 flex-wrap">
                <button
                  onClick={() => handleBooked(lead)}
                  disabled={isActioning}
                  className="text-sm px-4 py-2 bg-green-500 hover:bg-green-600
                    text-white rounded-lg font-semibold transition disabled:opacity-50"
                >
                  {isActioning ? 'Saving...' : '✅ Mark as Booked'}
                </button>
                <button
                  onClick={() => handleMoveToMain(lead)}
                  disabled={isActioning}
                  className="text-sm px-4 py-2 bg-gray-100 hover:bg-gray-200
                    text-gray-700 rounded-lg font-semibold transition disabled:opacity-50"
                >
                  🔥 Back to Main Leads
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}