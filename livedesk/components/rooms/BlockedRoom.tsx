'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRealtimeLeads } from '@/hooks/useRealtime'
import { supabase } from '@/lib/supabase'
import { Lead } from '@/lib/types'
import { moveLeadToMain } from '@/lib/actions'

export default function BlockedRoom() {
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
      .eq('room', 'BLOCKED')
      .order('created_at', { ascending: false })
    if (error) setError(error.message)
    else setLeads(data || [])
    setLoading(false)
  }, [])

  useEffect(() => { fetchLeads() }, [fetchLeads])
  useRealtimeLeads(fetchLeads)

  const handleUnblock = async (lead: Lead) => {
    if (!confirm(`Unblock ${lead.full_name ?? 'this lead'} and move to Main Leads?`)) return
    setActioningId(lead.id)
    const { error } = await moveLeadToMain(lead.id, lead.status, lead.room)
    if (error) alert('Error: ' + error.message)
    else fetchLeads()
    setActioningId(null)
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-28 text-gray-400">
        <div className="w-8 h-8 border-2 border-gray-200 border-t-gray-500 rounded-full animate-spin mb-3" />
        <p className="text-sm">Loading blocked leads...</p>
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
        <p className="text-5xl mb-4">🚫</p>
        <p className="font-semibold text-gray-700 text-lg">No blocked leads</p>
        <p className="text-sm text-gray-400 mt-2">
          Leads blocked by Watcher or manually held appear here.
          PO Box, renter, missing phone, and invalid leads land here.
        </p>
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-xl font-bold text-gray-900">🚫 Blocked / Hold</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            {leads.length} lead{leads.length !== 1 ? 's' : ''} on hold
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
          const holdText =
            lead.hold_reason ?? lead.watcher_reason ?? 'No reason recorded'

          return (
            <div
              key={lead.id}
              className="bg-white rounded-xl border border-gray-200
                border-l-4 border-l-gray-400 shadow-sm p-4
                hover:shadow-md transition-shadow"
            >
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="font-bold text-gray-900">
                  {lead.full_name ?? 'Unknown'}
                </span>
                <span className="text-xs px-2 py-0.5 rounded-full font-semibold
                  bg-gray-100 text-gray-600 border border-gray-200">
                  🚫 BLOCKED
                </span>
                {lead.watcher_severity && (
                  <span className="text-xs px-2 py-0.5 rounded-full font-semibold
                    bg-red-100 text-red-600 border border-red-200">
                    {lead.watcher_severity}
                  </span>
                )}
              </div>

              <p className="text-sm text-gray-500">
                {lead.phone ?? 'No phone'} · {lead.email ?? 'No email'}
              </p>
              <p className="text-sm text-gray-500">
                {lead.address ?? 'No address'}, {lead.city ?? ''}, {lead.state ?? ''}
              </p>

              {/* Hold reason */}
              <div className="mt-2 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
                <p className="text-sm text-red-700 font-medium">
                  🔒 {holdText}
                </p>
              </div>

              {lead.recommended_action && (
                <p className="text-xs text-gray-400 mt-2">
                  👉 {lead.recommended_action}
                </p>
              )}

              <div className="flex gap-2 mt-3 flex-wrap">
                <button
                  onClick={() => handleUnblock(lead)}
                  disabled={isActioning}
                  className="text-sm px-4 py-2 bg-gray-900 hover:bg-gray-700
                    text-white rounded-lg font-semibold transition disabled:opacity-50"
                >
                  {isActioning ? 'Moving...' : '🔓 Unblock → Main Leads'}
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}