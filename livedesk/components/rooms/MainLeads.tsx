'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Lead } from '@/lib/types'

const actionConfig: Record<string, { label: string; classes: string }> = {
  CALL_NOW: {
    label: 'CALL NOW',
    classes: 'bg-red-100 text-red-700 border border-red-200',
  },
  CALL_NEXT: {
    label: 'CALL NEXT',
    classes: 'bg-orange-100 text-orange-700 border border-orange-200',
  },
  CALL_TODAY: {
    label: 'CALL TODAY',
    classes: 'bg-yellow-100 text-yellow-700 border border-yellow-200',
  },
  FOLLOW_UP: {
    label: 'FOLLOW UP',
    classes: 'bg-blue-100 text-blue-700 border border-blue-200',
  },
}

const positionColors = [
  'bg-red-600',
  'bg-red-500',
  'bg-orange-500',
  'bg-orange-400',
  'bg-yellow-500',
  'bg-yellow-400',
]

export default function MainLeads() {
  const [leads, setLeads] = useState<Lead[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchLeads()
  }, [])

  const fetchLeads = async () => {
    setLoading(true)
    setError(null)
    const { data, error } = await supabase
      .from('v_active_queue')
      .select('*')
      .order('position', { ascending: true })

    if (error) {
      setError(error.message)
    } else {
      setLeads(data || [])
    }
    setLoading(false)
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-gray-400">
        <div className="w-8 h-8 border-2 border-gray-200 border-t-red-500 rounded-full animate-spin mb-3" />
        <p className="text-sm">Loading leads...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-red-700 max-w-xl">
        <p className="font-semibold">Connection error</p>
        <p className="text-sm mt-1">{error}</p>
        <button
          onClick={fetchLeads}
          className="mt-3 text-sm underline hover:no-underline"
        >
          Try again
        </button>
      </div>
    )
  }

  if (leads.length === 0) {
    return (
      <div className="text-center py-24">
        <p className="text-5xl mb-4">📭</p>
        <p className="font-semibold text-gray-700 text-lg">No active leads in queue</p>
        <p className="text-sm text-gray-400 mt-2">
          Leads with final_active_queue_eligible = true will appear here
        </p>
      </div>
    )
  }

  return (
    <div>
      {/* Room Header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-xl font-bold text-gray-900">🔥 Main Leads</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            {leads.length} lead{leads.length !== 1 ? 's' : ''} in queue — call in order
          </p>
        </div>
        <button
          onClick={fetchLeads}
          className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 px-3 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 transition"
        >
          🔄 Refresh
        </button>
      </div>

      {/* Lead Cards */}
      <div className="space-y-3">
        {leads.map((lead) => {
          const pos = (lead.position ?? 1) - 1
          const posColor = positionColors[pos] ?? 'bg-gray-700'
          const action = actionConfig[lead.final_action ?? ''] ?? {
            label: lead.final_action ?? '—',
            classes: 'bg-gray-100 text-gray-600 border border-gray-200',
          }

          return (
            <div
              key={lead.id}
              className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 flex items-start gap-4 hover:shadow-md transition-shadow"
            >
              {/* Position Badge */}
              <div
                className={`flex-shrink-0 w-11 h-11 ${posColor} text-white rounded-xl flex items-center justify-center font-bold text-sm`}
              >
                #{lead.position}
              </div>

              {/* Lead Info */}
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="font-semibold text-gray-900 text-base">
                    {lead.full_name ?? 'Unknown'}
                  </span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${action.classes}`}>
                    {action.label}
                  </span>
                  {lead.follow_up_due && (
                    <span className="text-xs px-2 py-0.5 rounded-full font-semibold bg-purple-100 text-purple-700 border border-purple-200 animate-pulse">
                      ⚡ Follow-up Due
                    </span>
                  )}
                </div>

                <p className="text-sm text-gray-500">
                  {lead.phone ?? '—'} · {lead.email ?? '—'}
                </p>
                <p className="text-sm text-gray-500">
                  {lead.address}, {lead.city}, {lead.state}
                </p>

                {lead.reason_line && (
                  <p className="text-sm text-gray-700 mt-2 bg-gray-50 rounded-lg px-3 py-2 border border-gray-100">
                    💡 {lead.reason_line}
                  </p>
                )}

                {lead.recommended_action && (
                  <p className="text-xs text-gray-400 mt-1.5">
                    👉 {lead.recommended_action}
                  </p>
                )}
              </div>

              {/* Score */}
              <div className="flex-shrink-0 text-right">
                <div className="text-2xl font-bold text-gray-900">{lead.score}</div>
                <div className="text-xs text-gray-400">score</div>
              </div>
            </div>
          )
        })}
      </div>

      <p className="text-center text-xs text-gray-400 mt-8 pb-4">
        Table view, card view, score toggle + action buttons coming in Phase 5 & 7
      </p>
    </div>
  )
}