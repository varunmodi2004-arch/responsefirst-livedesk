'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRealtimeLeads } from '@/hooks/useRealtime'
import { supabase } from '@/lib/supabase'
import { Lead } from '@/lib/types'

const reasonLabels: Record<string, string> = {
  BAD_LEAD:       '❌ Bad Lead',
  WRONG_NUMBER:   '📵 Wrong Number',
  NOT_INTERESTED: '🙅 Not Interested',
  NOT_QUALIFIED:  '🚫 Not Qualified',
  DUPLICATE:      '📋 Duplicate',
  SPAM:           '🗑️ Spam / Junk',
  CLOSED:         '🔒 Closed',
}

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

export default function WasteRoom() {
  const [leads,   setLeads]   = useState<Lead[]>([])
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState<string | null>(null)

  const fetchLeads = useCallback(async () => {
    setLoading(true)
    setError(null)
    const { data, error } = await supabase
      .from('leads')
      .select('*')
      .eq('room', 'WASTE')
      .order('closed_at', { ascending: false })
    if (error) setError(error.message)
    else setLeads(data || [])
    setLoading(false)
  }, [])

  useEffect(() => { fetchLeads() }, [fetchLeads])
  useRealtimeLeads(fetchLeads)

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-28 text-gray-400">
        <div className="w-8 h-8 border-2 border-gray-200 border-t-rose-400 rounded-full animate-spin mb-3" />
        <p className="text-sm">Loading closed leads...</p>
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
        <p className="text-5xl mb-4">🗑️</p>
        <p className="font-semibold text-gray-700 text-lg">No waste leads</p>
        <p className="text-sm text-gray-400 mt-2">
          Bad leads, wrong numbers, and closed leads appear here.
        </p>
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-xl font-bold text-gray-900">🗑️ Waste / Closed</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            {leads.length} closed lead{leads.length !== 1 ? 's' : ''}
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
          const reasonLabel =
            reasonLabels[lead.status ?? ''] ?? lead.status ?? '—'

          return (
            <div
              key={lead.id}
              className="bg-white rounded-xl border border-rose-100
                border-l-4 border-l-rose-300 shadow-sm p-4 opacity-75"
            >
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="font-semibold text-gray-600">
                  {lead.full_name ?? 'Unknown'}
                </span>
                <span className="text-xs px-2 py-0.5 rounded-full font-semibold
                  bg-rose-100 text-rose-700 border border-rose-200">
                  {reasonLabel}
                </span>
              </div>

              <p className="text-sm text-gray-400">
                {lead.phone ?? '—'} · {lead.email ?? '—'}
              </p>
              <p className="text-sm text-gray-400">
                {lead.address ?? '—'}, {lead.city ?? ''}, {lead.state ?? ''}
              </p>

              <p className="text-xs text-gray-400 mt-2">
                🗓 Closed: {formatDateTime(lead.closed_at)}
              </p>

              {lead.notes && (
                <p className="text-xs text-gray-400 mt-1">
                  📝 {lead.notes}
                </p>
              )}

              <p className="text-xs text-gray-300 mt-1">
                Source: {lead.source ?? '—'}
              </p>
            </div>
          )
        })}
      </div>
    </div>
  )
}