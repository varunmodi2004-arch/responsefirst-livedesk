'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRealtimeLeads } from '@/hooks/useRealtime'
import { supabase } from '@/lib/supabase'
import { Lead } from '@/lib/types'
import { moveLeadToMain } from '@/lib/actions'

function formatFollowUp(dateString: string | undefined): {
  display: string
  countdown: string
  isOverdue: boolean
} {
  if (!dateString) {
    return { display: '—', countdown: '—', isOverdue: false }
  }

  const now = new Date()
  const target = new Date(dateString)
  const diffMs = target.getTime() - now.getTime()
  const diffMins = Math.round(diffMs / 60000)

  const display = target.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })

  if (diffMins <= 0) {
    const abs = Math.abs(diffMins)
    const hrs = Math.floor(abs / 60)
    const mins = abs % 60
    const text =
      abs < 60
        ? `${abs}m overdue`
        : `${hrs}h ${mins > 0 ? mins + 'm ' : ''}overdue`
    return { display, countdown: text, isOverdue: true }
  }

  if (diffMins < 60) {
    return { display, countdown: `in ${diffMins}m`, isOverdue: false }
  }

  const hrs = Math.floor(diffMins / 60)
  const mins = diffMins % 60
  return {
    display,
    countdown: `in ${hrs}h${mins > 0 ? ` ${mins}m` : ''}`,
    isOverdue: false,
  }
}

export default function WaitingRoom() {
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
      .eq('room', 'WAITING')
      .order('follow_up_at', { ascending: true })

    if (error) setError(error.message)
    else setLeads(data || [])
    setLoading(false)
  }, [])

  useEffect(() => {
    fetchLeads()
    // auto refresh every 60 seconds so overdue badge appears
    const interval = setInterval(fetchLeads, 60000)
    return () => clearInterval(interval)
  }, [fetchLeads])
  
  useRealtimeLeads(fetchLeads)

  const handleMoveToMain = async (lead: Lead) => {
    setActioningId(lead.id)
    const { error } = await moveLeadToMain(lead.id, lead.status, lead.room)
    if (error) alert('Error: ' + error.message)
    else fetchLeads()
    setActioningId(null)
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-28 text-gray-400">
        <div className="w-8 h-8 border-2 border-gray-200 border-t-amber-500 rounded-full animate-spin mb-3" />
        <p className="text-sm">Loading waiting room...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-red-700 max-w-xl">
        <p className="font-semibold">Error loading waiting room</p>
        <p className="text-sm mt-1">{error}</p>
        <button onClick={fetchLeads} className="mt-3 text-sm underline">Try again</button>
      </div>
    )
  }

  if (leads.length === 0) {
    return (
      <div className="text-center py-28">
        <p className="text-5xl mb-4">⏳</p>
        <p className="font-semibold text-gray-700 text-lg">No leads waiting</p>
        <p className="text-sm text-gray-400 mt-2">
          When you click Follow Up on a lead, it appears here with a countdown timer.
        </p>
      </div>
    )
  }

  const overdueCount = leads.filter(
    (l) => l.follow_up_at && new Date(l.follow_up_at) <= new Date()
  ).length

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-xl font-bold text-gray-900">⏳ Waiting Room</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            {leads.length} lead{leads.length !== 1 ? 's' : ''} waiting
            {overdueCount > 0 && (
              <span className="ml-2 font-semibold text-purple-600">
                · {overdueCount} overdue ⚡
              </span>
            )}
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

      {/* Overdue alert banner */}
      {overdueCount > 0 && (
        <div className="mb-4 bg-purple-50 border border-purple-200 rounded-xl
          px-4 py-3 flex items-center gap-3">
          <span className="text-xl">⚡</span>
          <p className="text-sm font-semibold text-purple-800">
            {overdueCount} lead{overdueCount !== 1 ? 's are' : ' is'} overdue for
            follow-up. Move them to Main Leads now.
          </p>
        </div>
      )}

      {/* Lead Cards */}
      <div className="space-y-3">
        {leads.map((lead) => {
          const { display, countdown, isOverdue } = formatFollowUp(lead.follow_up_at)
          const isActioning = actioningId === lead.id

          return (
            <div
              key={lead.id}
              className={`bg-white rounded-xl shadow-sm p-4 border
                hover:shadow-md transition-shadow
                ${isOverdue
                  ? 'border-purple-200 border-l-4 border-l-purple-500'
                  : 'border-gray-200 border-l-4 border-l-amber-400'
                }`}
            >
              {/* Name + badges */}
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="font-bold text-gray-900">
                  {lead.full_name ?? 'Unknown'}
                </span>
                {isOverdue ? (
                  <span className="text-xs px-2 py-0.5 rounded-full font-semibold
                    bg-purple-100 text-purple-700 border border-purple-200 animate-pulse">
                    ⚡ Follow-up Due
                  </span>
                ) : (
                  <span className="text-xs px-2 py-0.5 rounded-full font-semibold
                    bg-amber-100 text-amber-700 border border-amber-200">
                    ⏳ Waiting
                  </span>
                )}
              </div>

              {/* Contact */}
              <p className="text-sm text-gray-500">
                {lead.phone ?? '—'} · {lead.email ?? '—'}
              </p>
              <p className="text-sm text-gray-500">
                {lead.address}, {lead.city}, {lead.state}
              </p>

              {/* Timer */}
              <div className={`mt-2 inline-flex items-center gap-2 text-sm
                font-medium px-3 py-1.5 rounded-lg
                ${isOverdue
                  ? 'bg-purple-50 text-purple-700'
                  : 'bg-amber-50 text-amber-700'
                }`}
              >
                🕐 Follow up at {display}
                <span className="font-bold">({countdown})</span>
              </div>

              {/* Reason */}
              {lead.reason_line && (
                <p className="text-sm text-gray-700 mt-2 bg-gray-50
                  rounded-lg px-3 py-2 border border-gray-100">
                  💡 {lead.reason_line}
                </p>
              )}

              {/* Notes */}
              {lead.notes && (
                <p className="text-xs text-gray-400 mt-1.5">📝 {lead.notes}</p>
              )}

              {/* Actions */}
              <div className="flex gap-2 mt-3 flex-wrap">
                <button
                  onClick={() => handleMoveToMain(lead)}
                  disabled={isActioning}
                  className={`text-sm px-4 py-2 rounded-lg font-semibold
                    text-white transition disabled:opacity-50
                    ${isOverdue
                      ? 'bg-purple-600 hover:bg-purple-700'
                      : 'bg-gray-900 hover:bg-gray-700'
                    }`}
                >
                  {isActioning ? 'Moving...' : '🔥 Move to Main Leads Now'}
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}