'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRealtimeLeads } from '@/hooks/useRealtime'
import { supabase } from '@/lib/supabase'
import { Lead } from '@/lib/types'

function formatDateTime(dateString: string | undefined): string {
  if (!dateString) return '—'
  return new Date(dateString).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })
}

export default function FixedRoom() {
  const [leads,   setLeads]   = useState<Lead[]>([])
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState<string | null>(null)

  const fetchLeads = useCallback(async () => {
    setLoading(true)
    setError(null)
    const { data, error } = await supabase
      .from('leads')
      .select('*')
      .eq('room', 'FIXED')
      .order('booked_at', { ascending: false })
    if (error) setError(error.message)
    else setLeads(data || [])
    setLoading(false)
  }, [])

  useEffect(() => { fetchLeads() }, [fetchLeads])
  useRealtimeLeads(fetchLeads)

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-28 text-gray-400">
        <div className="w-8 h-8 border-2 border-gray-200 border-t-green-500 rounded-full animate-spin mb-3" />
        <p className="text-sm">Loading booked leads...</p>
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
        <p className="text-5xl mb-4">✅</p>
        <p className="font-semibold text-gray-700 text-lg">No booked leads yet</p>
        <p className="text-sm text-gray-400 mt-2">
          When you mark a lead as Booked, it appears here as a win.
        </p>
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-xl font-bold text-gray-900">✅ Fixed / Booked</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            {leads.length} job{leads.length !== 1 ? 's' : ''} booked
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

      {/* Win counter banner */}
      <div className="mb-5 bg-green-50 border border-green-200 rounded-xl
        p-4 flex items-center gap-3">
        <span className="text-3xl">🏆</span>
        <div>
          <p className="font-bold text-green-800 text-base">
            {leads.length} Lead{leads.length !== 1 ? 's' : ''} Booked
          </p>
          <p className="text-sm text-green-600">
            Great work. These are your closed deals.
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {leads.map((lead) => (
          <div
            key={lead.id}
            className="bg-white rounded-xl border border-green-200
              border-l-4 border-l-green-500 shadow-sm p-4"
          >
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="font-bold text-gray-900">
                {lead.full_name ?? 'Unknown'}
              </span>
              <span className="text-xs px-2 py-0.5 rounded-full font-semibold
                bg-green-100 text-green-700 border border-green-200">
                ✅ BOOKED
              </span>
            </div>

            <p className="text-sm text-gray-500">
              {lead.phone ?? '—'} · {lead.email ?? '—'}
            </p>
            <p className="text-sm text-gray-500">
              {lead.address}, {lead.city}, {lead.state}
            </p>

            <div className="mt-2 inline-flex items-center gap-2 text-sm
              font-medium px-3 py-1.5 rounded-lg bg-green-50 text-green-700">
              🎉 Booked on {formatDateTime(lead.booked_at)}
            </div>

            {lead.reason_line && (
              <p className="text-sm text-gray-600 mt-2 bg-gray-50
                rounded-lg px-3 py-2 border border-gray-100">
                💡 {lead.reason_line}
              </p>
            )}

            {lead.notes && (
              <p className="text-xs text-gray-400 mt-2">📝 {lead.notes}</p>
            )}

            <div className="mt-2 flex items-center gap-3">
              <span className="text-xs text-gray-300">Source: {lead.source ?? '—'}</span>
              <span className="text-xs text-gray-300">
                Received: {formatDateTime(lead.created_at)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}