'use client'

import { useCallback, useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Lead } from '@/lib/types'
import { useRealtimeLeads } from '@/hooks/useRealtime'   // ← NEW (from Code 2)

type ViewMode      = 'cards' | 'table'
type OutcomeAction = 'BOOKED' | 'FOLLOW_UP' | 'SCHEDULED' | 'WASTE'

// ── Action badge style ──────────────────────────────────────
const ACTION_STYLE: Record<string, { label: string; bg: string; color: string; border: string }> = {
  CALL_NOW:   { label: 'CALL NOW',   bg: '#fee2e2', color: '#b91c1c', border: '#fca5a5' },
  CALL_NEXT:  { label: 'CALL NEXT',  bg: '#ffedd5', color: '#c2410c', border: '#fdba74' },
  CALL_TODAY: { label: 'CALL TODAY', bg: '#fef9c3', color: '#854d0e', border: '#fde047' },
  FOLLOW_UP:  { label: 'FOLLOW UP',  bg: '#dbeafe', color: '#1d4ed8', border: '#93c5fd' },
}

// ── Position colors ─────────────────────────────────────────
const POS_BG = ['#dc2626','#ef4444','#f97316','#fb923c','#eab308','#ca8a04']

// ── Modal confirm button colors ─────────────────────────────
const CONFIRM_BG: Record<OutcomeAction, string> = {
  BOOKED:    '#16a34a',
  FOLLOW_UP: '#2563eb',
  SCHEDULED: '#9333ea',
  WASTE:     '#dc2626',
}

const CONFIRM_HOVER: Record<OutcomeAction, string> = {
  BOOKED:    '#15803d',
  FOLLOW_UP: '#1d4ed8',
  SCHEDULED: '#7e22ce',
  WASTE:     '#b91c1c',
}

const MODAL_TITLE: Record<OutcomeAction, string> = {
  BOOKED:    '✅ Mark as Fixed / Booked',
  FOLLOW_UP: '⏳ Schedule Follow Up',
  SCHEDULED: '📅 Schedule a Meeting',
  WASTE:     '🗑️ Waste This Lead',
}

const WASTE_REASONS = [
  { value: 'BAD_LEAD',       label: '❌ Bad Lead' },
  { value: 'WRONG_NUMBER',   label: '📵 Wrong Number' },
  { value: 'NOT_INTERESTED', label: '🙅 Not Interested' },
  { value: 'NOT_QUALIFIED',  label: '🚫 Not Qualified' },
  { value: 'DUPLICATE',      label: '📋 Duplicate' },
]

const FOLLOW_PRESETS = [
  { label: '30 minutes', minutes: 30 },
  { label: '1 hour',     minutes: 60 },
  { label: '2 hours',    minutes: 120 },
  { label: '24 hours',   minutes: 1440 },
  { label: 'Custom date/time', minutes: -1 },
]

// ── Helper ──────────────────────────────────────────────────
function getActionStyle(action?: string) {
  return ACTION_STYLE[action ?? ''] ?? {
    label: action ?? '—',
    bg: '#f3f4f6', color: '#374151', border: '#d1d5db',
  }
}

function formatTime(dateStr?: string) {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleString('en-US', {
    month: 'short', day: 'numeric',
    hour: 'numeric', minute: '2-digit', hour12: true,
  })
}

// ── Today's date in YYYY-MM-DD for date input min ──────────
function todayStr() {
  return new Date().toISOString().split('T')[0]
}

// ── COMPONENT ───────────────────────────────────────────────
export default function MainLeads() {
  const [leads,       setLeads]       = useState<Lead[]>([])
  const [loading,     setLoading]     = useState(true)
  const [error,       setError]       = useState<string | null>(null)   // ← NEW
  const [viewMode,    setViewMode]    = useState<ViewMode>('cards')
  const [showScore,   setShowScore]   = useState(false)

  // NEW from Code 2 ────────────────────────────────────────
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)
  const [flashNew,    setFlashNew]    = useState(false)
  const [prevCount,   setPrevCount]   = useState(0)
  // ────────────────────────────────────────────────────────

  // Modal
  const [modalLead,   setModalLead]   = useState<Lead | null>(null)
  const [modalAction, setModalAction] = useState<OutcomeAction | null>(null)
  const [saving,      setSaving]      = useState(false)
  const [modalError,  setModalError]  = useState('')
  const [confirmHover, setConfirmHover] = useState(false)

  // Form fields
  const [notes,       setNotes]       = useState('')
  const [followMins,  setFollowMins]  = useState(120)
  const [followDate,  setFollowDate]  = useState('')
  const [followTime,  setFollowTime]  = useState('10:00')
  const [schedDate,   setSchedDate]   = useState('')
  const [schedTime,   setSchedTime]   = useState('09:00')
  const [wasteReason, setWasteReason] = useState('BAD_LEAD')

  // ── Fetch ────────────────────────────────────────────────
  const fetchLeads = useCallback(async () => {
    const { data, error } = await supabase
      .from('v_active_queue')
      .select('*')
      .order('position', { ascending: true })

    if (!error && data) {
      // NEW: flash banner when a new lead arrives ──────────
      if (data.length > prevCount && prevCount > 0) {
        setFlashNew(true)
        setTimeout(() => setFlashNew(false), 3000)
      }
      setPrevCount(data.length)
      // ─────────────────────────────────────────────────────
      setLeads(data)
      setLastUpdated(new Date())   // ← NEW
    }

    if (error) setError(error.message)   // ← NEW
    setLoading(false)
  }, [prevCount])

  useEffect(() => {
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768
    if (isMobile) setViewMode('cards')
    fetchLeads()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // NEW: Realtime subscription ────────────────────────────
  useRealtimeLeads(fetchLeads)

  // NEW: 30-second polling fallback ───────────────────────
  useEffect(() => {
    const interval = setInterval(fetchLeads, 30000)
    return () => clearInterval(interval)
  }, [fetchLeads])
  // ────────────────────────────────────────────────────────

  // ── Open modal ───────────────────────────────────────────
  const openModal = (lead: Lead, action: OutcomeAction) => {
    setModalLead(lead)
    setModalAction(action)
    setNotes('')
    setModalError('')
    setSaving(false)
    setFollowMins(120)
    setFollowDate('')
    setFollowTime('10:00')
    setSchedDate('')
    setSchedTime('09:00')
    setWasteReason('BAD_LEAD')
    setConfirmHover(false)
  }

  const closeModal = () => {
    if (saving) return
    setModalLead(null)
    setModalAction(null)
    setModalError('')
  }

  // ── Confirm action ───────────────────────────────────────
  const confirmAction = async () => {
    if (!modalLead || !modalAction || saving) return

    setSaving(true)
    setModalError('')

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const updates: Record<string, any> = {
      final_active_queue_eligible: false,
      updated_at: new Date().toISOString(),
      notes: notes.trim() || null,
    }

    // ── BOOKED ──
    if (modalAction === 'BOOKED') {
      updates.status    = 'BOOKED'
      updates.room      = 'FIXED'
      updates.booked_at = new Date().toISOString()
    }

    // ── FOLLOW UP ──
    if (modalAction === 'FOLLOW_UP') {
      let followUpAt: Date

      if (followMins === -1) {
        if (!followDate) {
          setModalError('Please pick a date.')
          setSaving(false)
          return
        }
        const timeStr = followTime || '10:00'
        followUpAt = new Date(`${followDate}T${timeStr}:00`)
      } else {
        followUpAt = new Date(Date.now() + followMins * 60 * 1000)
      }

      updates.status       = 'WAITING_FOLLOW_UP'
      updates.room         = 'WAITING'
      updates.follow_up_at = followUpAt.toISOString()
    }

    // ── SCHEDULED ──
    if (modalAction === 'SCHEDULED') {
      if (!schedDate) {
        setModalError('Please pick a date.')
        setSaving(false)
        return
      }
      const timeStr = schedTime || '09:00'
      updates.status       = 'SCHEDULED'
      updates.room         = 'SCHEDULED'
      updates.scheduled_at = new Date(`${schedDate}T${timeStr}:00`).toISOString()
    }

    // ── WASTE ──
    if (modalAction === 'WASTE') {
      updates.status    = wasteReason
      updates.room      = 'WASTE'
      updates.closed_at = new Date().toISOString()
    }

    const { data: updatedRows, error } = await supabase
      .from('leads')
      .update(updates)
      .eq('id', modalLead.id)
      .select('id, room, status, final_active_queue_eligible')

    console.log('Update result → error:', error, '| rows changed:', updatedRows)

    if (error) {
      setModalError(`Database error: ${error.message}`)
      setSaving(false)
      return
    }

    // ── RLS silent block check ──
    // Supabase returns no error but 0 rows if RLS blocks the update
    if (!updatedRows || updatedRows.length === 0) {
      setModalError(
        '⚠️ Update blocked by database security policy. ' +
        'Go to Supabase → SQL Editor and run: ' +
        'ALTER TABLE leads DISABLE ROW LEVEL SECURITY;'
      )
      setSaving(false)
      return
    }

    console.log('✅ Lead updated successfully:', updatedRows[0])

    // ── Success — close modal and refresh ──
    setSaving(false)
    setModalLead(null)
    setModalAction(null)
    setModalError('')
    fetchLeads()
  }

  // ── NEW: format last updated time ───────────────────────
  const formatLastUpdated = () => {
    if (!lastUpdated) return ''
    return lastUpdated.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    })
  }

  // ── Loading ──────────────────────────────────────────────
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-28
        text-gray-400">
        <div className="w-8 h-8 border-2 border-gray-200 border-t-red-500
          rounded-full animate-spin mb-3" />
        <p className="text-sm">Loading leads...</p>
      </div>
    )
  }

  // ── NEW: Error state ─────────────────────────────────────
  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-6
        text-red-700 max-w-xl">
        <p className="font-semibold mb-1">Connection error</p>
        <p className="text-sm">{error}</p>
        <button onClick={fetchLeads}
          className="mt-3 text-sm underline hover:no-underline">
          Try again
        </button>
      </div>
    )
  }

  // ── Empty ────────────────────────────────────────────────
  if (leads.length === 0) {
    return (
      <div className="text-center py-28">
        <p className="text-5xl mb-4">📭</p>
        <p className="font-semibold text-gray-700 text-lg">
          No active leads in queue
        </p>
        <p className="text-sm text-gray-400 mt-2">
          Leads appear here automatically when they become eligible.
          The board is live — no need to refresh.
        </p>
        <button onClick={fetchLeads}
          className="mt-4 text-sm text-gray-500 underline">
          Refresh
        </button>
      </div>
    )
  }

  // ── Render ───────────────────────────────────────────────
  return (
    <div>

      {/* ── NEW: New Lead Flash Banner ── */}
      {flashNew && (
        <div className="mb-4 bg-red-500 text-white rounded-xl px-4 py-3
          flex items-center justify-between shadow-lg">
          <div className="flex items-center gap-3">
            <span className="text-xl animate-bounce">🔥</span>
            <p className="font-semibold">New higher-priority lead arrived!</p>
          </div>
          <button
            onClick={() => setFlashNew(false)}
            className="text-white/70 hover:text-white text-sm"
          >
            ✕
          </button>
        </div>
      )}

      {/* ── Header bar ── */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h2 className="text-xl font-bold text-gray-900">🔥 Main Leads</h2>
          <div className="flex items-center gap-3 mt-0.5">
            <p className="text-sm text-gray-500">
              {leads.length} lead{leads.length !== 1 ? 's' : ''} in queue
              &nbsp;·&nbsp; call in exact order
            </p>
            {/* NEW: live pulse + last updated time */}
            {lastUpdated && (
              <span className="text-xs text-gray-400 flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-green-400 rounded-full
                  inline-block animate-pulse" />
                Updated {formatLastUpdated()}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">

          {/* View toggle */}
          <div className="flex bg-gray-100 rounded-xl p-1 border border-gray-200">
            <button
              onClick={() => setViewMode('cards')}
              className={`px-3 py-1.5 rounded-lg text-sm font-semibold
                transition-all ${
                viewMode === 'cards'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              🃏 Cards
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`px-3 py-1.5 rounded-lg text-sm font-semibold
                transition-all ${
                viewMode === 'table'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              📋 Table
            </button>
          </div>

          {/* Score toggle */}
          <button
            onClick={() => setShowScore(s => !s)}
            className={`px-3 py-1.5 rounded-xl text-sm font-semibold
              border transition-all ${
              showScore
                ? 'bg-gray-900 text-white border-gray-900'
                : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
            }`}
          >
            {showScore ? '🙈 Hide Score' : '👁 Show Score'}
          </button>

          {/* Refresh */}
          <button
            onClick={fetchLeads}
            className="px-3 py-1.5 rounded-xl text-sm text-gray-500
              border border-gray-200 bg-white hover:bg-gray-50 transition"
          >
            🔄 Refresh
          </button>
        </div>
      </div>

      {/* ── NEW: Score Legend (shown when score is visible) ── */}
      {showScore && (
        <div className="mb-4 flex flex-wrap gap-2 items-center">
          <span className="text-xs text-gray-400 font-medium">Score:</span>
          {[
            { label: 'HOT 80–100', cls: 'bg-red-100 text-red-700 border-red-200' },
            { label: 'WARM 60–79', cls: 'bg-orange-100 text-orange-700 border-orange-200' },
            { label: 'MED 40–59',  cls: 'bg-yellow-100 text-yellow-700 border-yellow-200' },
            { label: 'COLD 0–39',  cls: 'bg-blue-100 text-blue-700 border-blue-200' },
          ].map((item) => (
            <span key={item.label}
              className={`text-xs px-2 py-0.5 rounded-full font-medium
                border ${item.cls}`}>
              {item.label}
            </span>
          ))}
        </div>
      )}

      {/* ══════════════════════════════════════════════════ */}
      {/* CARD VIEW                                         */}
      {/* ══════════════════════════════════════════════════ */}
      {viewMode === 'cards' && (
        <div className="space-y-4">
          {leads.map((lead) => {
            const pos   = (lead.position ?? 1) - 1
            const bgCol = POS_BG[pos] ?? '#6b7280'
            const ac    = getActionStyle(lead.final_action)

            return (
              <div key={lead.id}
                className="bg-white rounded-2xl border border-gray-200
                  shadow-sm hover:shadow-md transition-shadow overflow-hidden">

                {/* Top colored strip based on action */}
                <div style={{
                  height: 4,
                  background: ac.border,
                }} />

                <div className="p-5">
                  {/* Row 1: position + name + badge */}
                  <div className="flex items-start gap-3 mb-3">
                    <div style={{
                      width: 44, height: 44, borderRadius: 12,
                      background: bgCol, color: '#fff',
                      display: 'flex', alignItems: 'center',
                      justifyContent: 'center', fontWeight: 800,
                      fontSize: 14, flexShrink: 0,
                    }}>
                      #{lead.position}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-gray-900 text-base">
                          {lead.full_name ?? 'Unknown'}
                        </span>
                        <span style={{
                          fontSize: 11, fontWeight: 700,
                          padding: '2px 10px', borderRadius: 100,
                          background: ac.bg, color: ac.color,
                          border: `1px solid ${ac.border}`,
                        }}>
                          {ac.label}
                        </span>
                        {lead.follow_up_due && (
                          <span style={{
                            fontSize: 11, fontWeight: 700,
                            padding: '2px 10px', borderRadius: 100,
                            background: '#f3e8ff', color: '#7e22ce',
                            border: '1px solid #d8b4fe',
                          }}>
                            ⚡ Follow-up Due
                          </span>
                        )}
                        {showScore && (
                          <span className="ml-auto font-bold text-2xl
                            text-gray-900">
                            {lead.score}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Row 2: contact info */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1
                    text-sm text-gray-500 mb-3 pl-1">
                    <span>📞 {lead.phone ?? '—'}</span>
                    <span className="truncate">✉️ {lead.email ?? '—'}</span>
                    <span className="sm:col-span-2 truncate">
                      📍 {lead.address ?? '—'}, {lead.city ?? ''},{' '}
                      {lead.state ?? ''}
                    </span>
                    <span className="sm:col-span-2 text-xs text-gray-400">
                      📥 Received {formatTime(lead.created_at)}
                    </span>
                  </div>

                  {/* Row 3: reason line */}
                  {lead.reason_line && (
                    <div className="bg-gray-50 rounded-xl px-4 py-2.5
                      border border-gray-100 text-sm text-gray-700 mb-3">
                      💡 {lead.reason_line}
                    </div>
                  )}

                  {/* Row 4: recommended action */}
                  {lead.recommended_action && (
                    <p className="text-xs text-gray-400 mb-3">
                      👉 {lead.recommended_action}
                    </p>
                  )}

                  {/* Row 5: ACTION BUTTONS */}
                  <div className="flex flex-wrap gap-2 pt-2 border-t
                    border-gray-100">
                    <button
                      onClick={() => openModal(lead, 'BOOKED')}
                      className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl
                        text-sm font-bold text-white transition-all
                        bg-green-500 hover:bg-green-600 active:scale-95"
                    >
                      ✅ Booked
                    </button>
                    <button
                      onClick={() => openModal(lead, 'FOLLOW_UP')}
                      className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl
                        text-sm font-bold text-white transition-all
                        bg-blue-500 hover:bg-blue-600 active:scale-95"
                    >
                      ⏳ Follow Up
                    </button>
                    <button
                      onClick={() => openModal(lead, 'SCHEDULED')}
                      className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl
                        text-sm font-bold text-white transition-all
                        bg-purple-500 hover:bg-purple-600 active:scale-95"
                    >
                      📅 Schedule
                    </button>
                    <button
                      onClick={() => openModal(lead, 'WASTE')}
                      className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl
                        text-sm font-bold transition-all
                        bg-gray-100 hover:bg-gray-200 text-gray-700
                        active:scale-95"
                    >
                      🗑️ Waste
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* ══════════════════════════════════════════════════ */}
      {/* TABLE VIEW                                        */}
      {/* ══════════════════════════════════════════════════ */}
      {viewMode === 'table' && (
        <div className="overflow-x-auto rounded-2xl border border-gray-200
          shadow-sm">
          <table className="w-full text-sm bg-white">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                {['#', 'Action', 'Name', 'Phone', 'Location',
                  'Reason', showScore ? 'Score' : null,
                  'Actions'].filter(Boolean).map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs
                    font-semibold text-gray-500 uppercase tracking-wider
                    whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {leads.map((lead) => {
                const pos   = (lead.position ?? 1) - 1
                const bgCol = POS_BG[pos] ?? '#6b7280'
                const ac    = getActionStyle(lead.final_action)

                return (
                  <tr key={lead.id}
                    className="hover:bg-gray-50 transition-colors">
                    {/* Position */}
                    <td className="px-4 py-3">
                      <div style={{
                        width: 36, height: 36, borderRadius: 10,
                        background: bgCol, color: '#fff',
                        display: 'flex', alignItems: 'center',
                        justifyContent: 'center', fontWeight: 800,
                        fontSize: 12,
                      }}>
                        #{lead.position}
                      </div>
                    </td>

                    {/* Action badge */}
                    <td className="px-4 py-3">
                      <span style={{
                        fontSize: 11, fontWeight: 700,
                        padding: '3px 10px', borderRadius: 100,
                        background: ac.bg, color: ac.color,
                        border: `1px solid ${ac.border}`,
                        whiteSpace: 'nowrap',
                      }}>
                        {ac.label}
                      </span>
                      {lead.follow_up_due && (
                        <div style={{
                          fontSize: 10, fontWeight: 700,
                          padding: '2px 8px', borderRadius: 100,
                          background: '#f3e8ff', color: '#7e22ce',
                          border: '1px solid #d8b4fe',
                          marginTop: 4, display: 'inline-block',
                        }}>
                          ⚡ Due
                        </div>
                      )}
                    </td>

                    {/* Name */}
                    <td className="px-4 py-3">
                      <div className="font-semibold text-gray-900">
                        {lead.full_name ?? '—'}
                      </div>
                      <div className="text-xs text-gray-400 mt-0.5">
                        {formatTime(lead.created_at)}
                      </div>
                    </td>

                    {/* Phone */}
                    <td className="px-4 py-3">
                      <a href={`tel:${lead.phone ?? ''}`}
                        className="text-gray-700 hover:text-blue-600
                          font-medium whitespace-nowrap">
                        {lead.phone ?? '—'}
                      </a>
                    </td>

                    {/* Location */}
                    <td className="px-4 py-3 text-gray-500 text-xs
                      whitespace-nowrap">
                      {lead.city ?? '—'}, {lead.state ?? ''}
                    </td>

                    {/* Reason */}
                    <td className="px-4 py-3 max-w-xs">
                      <span className="text-gray-600 text-xs line-clamp-2">
                        {lead.reason_line ?? '—'}
                      </span>
                    </td>

                    {/* Score */}
                    {showScore && (
                      <td className="px-4 py-3 text-center">
                        <span className="font-bold text-gray-900">
                          {lead.score ?? '—'}
                        </span>
                      </td>
                    )}

                    {/* Action buttons */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <button
                          onClick={() => openModal(lead, 'BOOKED')}
                          className="px-2.5 py-1.5 rounded-lg text-xs
                            font-bold text-white bg-green-500
                            hover:bg-green-600 transition whitespace-nowrap"
                        >
                          ✅ Booked
                        </button>
                        <button
                          onClick={() => openModal(lead, 'FOLLOW_UP')}
                          className="px-2.5 py-1.5 rounded-lg text-xs
                            font-bold text-white bg-blue-500
                            hover:bg-blue-600 transition whitespace-nowrap"
                        >
                          ⏳ Follow Up
                        </button>
                        <button
                          onClick={() => openModal(lead, 'SCHEDULED')}
                          className="px-2.5 py-1.5 rounded-lg text-xs
                            font-bold text-white bg-purple-500
                            hover:bg-purple-600 transition whitespace-nowrap"
                        >
                          📅 Schedule
                        </button>
                        <button
                          onClick={() => openModal(lead, 'WASTE')}
                          className="px-2.5 py-1.5 rounded-lg text-xs
                            font-bold bg-gray-100 hover:bg-gray-200
                            text-gray-700 transition whitespace-nowrap"
                        >
                          🗑️ Waste
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* ══════════════════════════════════════════════════ */}
      {/* MODAL — uses pure inline styles, no Tailwind      */}
      {/* This avoids any CSS conflict on critical UI       */}
      {/* ══════════════════════════════════════════════════ */}
      {modalLead && modalAction && (
        <div
          onClick={(e) => { if (e.target === e.currentTarget) closeModal() }}
          style={{
            position: 'fixed', inset: 0, zIndex: 99999,
            background: 'rgba(0,0,0,0.55)',
            backdropFilter: 'blur(4px)',
            display: 'flex', alignItems: 'center',
            justifyContent: 'center', padding: 16,
          }}
        >
          <div style={{
            background: '#fff', borderRadius: 20,
            width: '100%', maxWidth: 460,
            boxShadow: '0 32px 64px rgba(0,0,0,0.25)',
            overflow: 'hidden',
          }}>

            {/* Modal header strip */}
            <div style={{
              height: 5,
              background: CONFIRM_BG[modalAction],
            }} />

            <div style={{ padding: '24px 24px 0' }}>
              {/* Title */}
              <h2 style={{
                fontSize: 20, fontWeight: 800,
                color: '#111827', marginBottom: 4,
              }}>
                {MODAL_TITLE[modalAction]}
              </h2>
              <p style={{ fontSize: 14, color: '#6b7280', marginBottom: 20 }}>
                {modalLead.full_name} · {modalLead.phone}
              </p>

              {/* ── BOOKED content ── */}
              {modalAction === 'BOOKED' && (
                <div style={{
                  background: '#f0fdf4',
                  border: '1px solid #bbf7d0',
                  borderRadius: 12, padding: 16, marginBottom: 20,
                }}>
                  <p style={{
                    color: '#15803d', fontWeight: 600, fontSize: 15,
                  }}>
                    🎉 This lead will move to Fixed / Booked room.
                  </p>
                </div>
              )}

              {/* ── FOLLOW UP content ── */}
              {modalAction === 'FOLLOW_UP' && (
                <div style={{ marginBottom: 20 }}>
                  <p style={{
                    fontSize: 14, fontWeight: 700,
                    color: '#374151', marginBottom: 12,
                  }}>
                    Follow up in:
                  </p>

                  {/* Preset buttons grid */}
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: 8, marginBottom: 16,
                  }}>
                    {FOLLOW_PRESETS.map((opt) => (
                      <button
                        key={opt.minutes}
                        type="button"
                        onClick={() => setFollowMins(opt.minutes)}
                        style={{
                          padding: '11px 14px',
                          borderRadius: 12,
                          fontSize: 14, fontWeight: 600,
                          cursor: 'pointer',
                          transition: 'all 0.15s',
                          border: followMins === opt.minutes
                            ? `2px solid ${CONFIRM_BG.FOLLOW_UP}`
                            : '1.5px solid #e5e7eb',
                          background: followMins === opt.minutes
                            ? CONFIRM_BG.FOLLOW_UP : '#fff',
                          color: followMins === opt.minutes
                            ? '#fff' : '#374151',
                        }}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  {/* Custom date + time — shows calendar picker */}
                  {followMins === -1 && (
                    <div style={{
                      background: '#f8fafc',
                      border: '1px solid #e2e8f0',
                      borderRadius: 12, padding: 16,
                    }}>
                      <p style={{
                        fontSize: 13, fontWeight: 600,
                        color: '#475569', marginBottom: 10,
                      }}>
                        Pick date and time:
                      </p>

                      {/* DATE — opens calendar in browser */}
                      <div style={{ marginBottom: 10 }}>
                        <label style={{
                          fontSize: 12, color: '#64748b',
                          display: 'block', marginBottom: 5,
                          fontWeight: 500,
                        }}>
                          📅 Date
                        </label>
                        <input
                          type="date"
                          value={followDate}
                          min={todayStr()}
                          onChange={e => setFollowDate(e.target.value)}
                          style={{
                            width: '100%', padding: '10px 12px',
                            border: '1.5px solid #e2e8f0',
                            borderRadius: 10, fontSize: 15,
                            color: '#1e293b', background: '#fff',
                            cursor: 'pointer', boxSizing: 'border-box',
                          }}
                        />
                      </div>

                      {/* TIME — simple dropdown style */}
                      <div>
                        <label style={{
                          fontSize: 12, color: '#64748b',
                          display: 'block', marginBottom: 5,
                          fontWeight: 500,
                        }}>
                          🕐 Time
                        </label>
                        <input
                          type="time"
                          value={followTime}
                          onChange={e => setFollowTime(e.target.value)}
                          style={{
                            width: '100%', padding: '10px 12px',
                            border: '1.5px solid #e2e8f0',
                            borderRadius: 10, fontSize: 15,
                            color: '#1e293b', background: '#fff',
                            cursor: 'pointer', boxSizing: 'border-box',
                          }}
                        />
                      </div>

                      {/* Preview */}
                      {followDate && (
                        <p style={{
                          fontSize: 13, color: '#2563eb',
                          fontWeight: 600, marginTop: 10,
                        }}>
                          ✓ Follow up: {new Date(`${followDate}T${followTime || '10:00'}:00`)
                            .toLocaleString('en-US', {
                              weekday: 'short', month: 'short',
                              day: 'numeric', hour: 'numeric',
                              minute: '2-digit', hour12: true,
                            })}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* ── SCHEDULED content ── */}
              {modalAction === 'SCHEDULED' && (
                <div style={{ marginBottom: 20 }}>
                  <p style={{
                    fontSize: 14, fontWeight: 700,
                    color: '#374151', marginBottom: 12,
                  }}>
                    Meeting date and time:
                  </p>

                  <div style={{
                    background: '#faf5ff',
                    border: '1px solid #e9d5ff',
                    borderRadius: 12, padding: 16,
                  }}>
                    {/* DATE */}
                    <div style={{ marginBottom: 10 }}>
                      <label style={{
                        fontSize: 12, color: '#6b21a8',
                        display: 'block', marginBottom: 5,
                        fontWeight: 500,
                      }}>
                        📅 Date
                      </label>
                      <input
                        type="date"
                        value={schedDate}
                        min={todayStr()}
                        onChange={e => setSchedDate(e.target.value)}
                        style={{
                          width: '100%', padding: '10px 12px',
                          border: '1.5px solid #e9d5ff',
                          borderRadius: 10, fontSize: 15,
                          color: '#1e293b', background: '#fff',
                          cursor: 'pointer', boxSizing: 'border-box',
                        }}
                      />
                    </div>

                    {/* TIME */}
                    <div>
                      <label style={{
                        fontSize: 12, color: '#6b21a8',
                        display: 'block', marginBottom: 5,
                        fontWeight: 500,
                      }}>
                        🕐 Time
                      </label>
                      <input
                        type="time"
                        value={schedTime}
                        onChange={e => setSchedTime(e.target.value)}
                        style={{
                          width: '100%', padding: '10px 12px',
                          border: '1.5px solid #e9d5ff',
                          borderRadius: 10, fontSize: 15,
                          color: '#1e293b', background: '#fff',
                          cursor: 'pointer', boxSizing: 'border-box',
                        }}
                      />
                    </div>

                    {/* Preview */}
                    {schedDate && (
                      <p style={{
                        fontSize: 13, color: '#7e22ce',
                        fontWeight: 600, marginTop: 10,
                      }}>
                        ✓ Meeting: {new Date(`${schedDate}T${schedTime || '09:00'}:00`)
                          .toLocaleString('en-US', {
                            weekday: 'short', month: 'short',
                            day: 'numeric', hour: 'numeric',
                            minute: '2-digit', hour12: true,
                          })}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* ── WASTE content ── */}
              {modalAction === 'WASTE' && (
                <div style={{ marginBottom: 20 }}>
                  <p style={{
                    fontSize: 14, fontWeight: 700,
                    color: '#374151', marginBottom: 12,
                  }}>
                    Reason for wasting:
                  </p>
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: 8,
                  }}>
                    {WASTE_REASONS.map(r => (
                      <button
                        key={r.value}
                        type="button"
                        onClick={() => setWasteReason(r.value)}
                        style={{
                          padding: '11px 14px',
                          borderRadius: 12,
                          fontSize: 13, fontWeight: 600,
                          cursor: 'pointer', textAlign: 'left',
                          transition: 'all 0.15s',
                          border: wasteReason === r.value
                            ? `2px solid ${CONFIRM_BG.WASTE}`
                            : '1.5px solid #e5e7eb',
                          background: wasteReason === r.value
                            ? CONFIRM_BG.WASTE : '#fff',
                          color: wasteReason === r.value
                            ? '#fff' : '#374151',
                        }}
                      >
                        {r.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* ── Notes ── */}
              <div style={{ marginBottom: 16 }}>
                <label style={{
                  fontSize: 13, fontWeight: 600,
                  color: '#374151', display: 'block', marginBottom: 6,
                }}>
                  Notes{' '}
                  <span style={{ color: '#9ca3af', fontWeight: 400 }}>
                    (optional)
                  </span>
                </label>
                <textarea
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  placeholder="Add notes about this call..."
                  rows={3}
                  style={{
                    width: '100%', padding: '10px 14px',
                    border: '1.5px solid #e5e7eb',
                    borderRadius: 10, fontSize: 14,
                    resize: 'none', boxSizing: 'border-box',
                    fontFamily: 'inherit', color: '#374151',
                  }}
                />
              </div>

              {/* ── Error message ── */}
              {modalError && (
                <div style={{
                  background: '#fef2f2',
                  border: '1px solid #fecaca',
                  borderRadius: 10, padding: '12px 16px',
                  marginBottom: 16, color: '#b91c1c',
                  fontSize: 13, fontWeight: 500,
                }}>
                  ⚠️ {modalError}
                </div>
              )}
            </div>

            {/* ── Footer buttons ── */}
            <div style={{
              display: 'flex', gap: 12,
              padding: '16px 24px 24px',
            }}>
              {/* Cancel */}
              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                style={{
                  flex: 1, padding: '14px',
                  borderRadius: 14,
                  border: '1.5px solid #e5e7eb',
                  background: '#fff', color: '#374151',
                  fontSize: 15, fontWeight: 700,
                  cursor: saving ? 'not-allowed' : 'pointer',
                  opacity: saving ? 0.5 : 1,
                  transition: 'all 0.15s',
                }}
              >
                Cancel
              </button>

              {/* Confirm — bright solid color, clearly clickable */}
              <button
                type="button"
                onClick={confirmAction}
                disabled={saving}
                onMouseEnter={() => setConfirmHover(true)}
                onMouseLeave={() => setConfirmHover(false)}
                style={{
                  flex: 1, padding: '14px',
                  borderRadius: 14, border: 'none',
                  background: saving
                    ? '#9ca3af'
                    : confirmHover
                      ? CONFIRM_HOVER[modalAction]
                      : CONFIRM_BG[modalAction],
                  color: '#fff',
                  fontSize: 15, fontWeight: 800,
                  cursor: saving ? 'not-allowed' : 'pointer',
                  transition: 'all 0.15s',
                  boxShadow: saving ? 'none'
                    : `0 4px 14px ${CONFIRM_BG[modalAction]}55`,
                }}
              >
                {saving ? '⏳ Saving...' : 'Confirm ✓'}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  )
}