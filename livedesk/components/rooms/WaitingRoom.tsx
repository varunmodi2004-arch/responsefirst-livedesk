'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRealtimeLeads } from '@/hooks/useRealtime'
import { supabase } from '@/lib/supabase'
import { Lead } from '@/lib/types'
import { moveLeadToMain } from '@/lib/actions'

// ── Countdown helper (preserved from original) ───────────────
function formatFollowUp(dateString: string | undefined): {
  display: string
  countdown: string
  isOverdue: boolean
} {
  if (!dateString) return { display: '—', countdown: '—', isOverdue: false }
  const now      = new Date()
  const target   = new Date(dateString)
  const diffMs   = target.getTime() - now.getTime()
  const diffMins = Math.round(diffMs / 60000)
  const display  = target.toLocaleString('en-US', {
    month: 'short', day: 'numeric',
    hour: 'numeric', minute: '2-digit', hour12: true,
  })
  if (diffMins <= 0) {
    const abs  = Math.abs(diffMins)
    const hrs  = Math.floor(abs / 60)
    const mins = abs % 60
    const text = abs < 60
      ? `${abs}m overdue`
      : `${hrs}h${mins > 0 ? ` ${mins}m` : ''} overdue`
    return { display, countdown: text, isOverdue: true }
  }
  if (diffMins < 60) return { display, countdown: `in ${diffMins}m`, isOverdue: false }
  const hrs  = Math.floor(diffMins / 60)
  const mins = diffMins % 60
  return { display, countdown: `in ${hrs}h${mins > 0 ? ` ${mins}m` : ''}`, isOverdue: false }
}

// ── Room color ───────────────────────────────────────────────
const ACCENT = '#D97706' // amber

export default function WaitingRoom() {
  const [leads,        setLeads]        = useState<Lead[]>([])
  const [loading,      setLoading]      = useState(true)
  const [error,        setError]        = useState<string | null>(null)
  const [actioningId,  setActioningId]  = useState<string | null>(null)
  const [confirmingId, setConfirmingId] = useState<string | null>(null)
  const [pillHoverId,  setPillHoverId]  = useState<string | null>(null)

  // ── Fetch ────────────────────────────────────────────────
  const fetchLeads = useCallback(async () => {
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
    // refresh every 60s so overdue badges appear
    const interval = setInterval(fetchLeads, 60000)
    return () => clearInterval(interval)
  }, [fetchLeads])

  useRealtimeLeads(fetchLeads)

  // ── Move to main (direct, used by inline confirm) ────────
  const handleMoveToMain = async (lead: Lead) => {
    setActioningId(lead.id)
    const { error } = await moveLeadToMain(lead.id, lead.status, lead.room)
    if (error) alert('Error: ' + error.message)
    else fetchLeads()
    setActioningId(null)
  }

  // ── Loading ──────────────────────────────────────────────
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
      <div style={{ textAlign: 'center', paddingTop: 80 }}>
        <p style={{ fontSize: 48, marginBottom: 16 }}>⏳</p>
        <p style={{ fontSize: 18, fontWeight: 700, color: '#09090B', marginBottom: 8 }}>
          No leads waiting
        </p>
        <p style={{ fontSize: 14, color: '#71717A' }}>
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

      {/* ── Header ── */}
      <div style={{
        display: 'flex', flexWrap: 'wrap', alignItems: 'center',
        justifyContent: 'space-between', gap: 12, marginBottom: 20,
      }}>
        <div>
          <h2 style={{
            fontSize: 22, fontWeight: 800, color: '#09090B',
            letterSpacing: '-0.5px', margin: 0,
          }}>
            ⏳ Waiting Room
          </h2>
          <p style={{ fontSize: 13, color: '#71717A', margin: '4px 0 0' }}>
            {leads.length} lead{leads.length !== 1 ? 's' : ''} waiting · sorted by follow-up time
            {overdueCount > 0 && (
              <span style={{ color: '#DC2626', fontWeight: 700, marginLeft: 8 }}>
                · {overdueCount} overdue ⚡
              </span>
            )}
          </p>
        </div>
        <button
          onClick={fetchLeads}
          style={{
            background: '#FFFFFF', border: '1px solid #E4E4E7',
            borderRadius: 9, padding: '7px 14px',
            fontSize: 13, color: '#52525B',
            cursor: 'pointer', fontFamily: 'inherit',
          }}
        >
          🔄 Refresh
        </button>
      </div>

      {/* ── Overdue banner ── */}
      {overdueCount > 0 && (
        <div style={{
          background: '#FEF2F2', border: '1px solid #FECACA',
          borderRadius: 12, padding: '12px 16px',
          display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16,
        }}>
          <span style={{ fontSize: 20 }}>⚡</span>
          <p style={{ fontSize: 13, fontWeight: 600, color: '#991B1B', margin: 0 }}>
            {overdueCount} lead{overdueCount !== 1 ? 's are' : ' is'} overdue for follow-up — move them to Main Leads now.
          </p>
        </div>
      )}

      {/* ── Lead cards ── */}
      {leads.map((lead) => {
        const { display, countdown, isOverdue } = formatFollowUp(lead.follow_up_at)
        const isActioning   = actioningId  === lead.id
        const isConfirming  = confirmingId === lead.id
        const isPillHovered = pillHoverId  === lead.id
        const stripeColor   = isOverdue ? '#DC2626' : ACCENT

        return (
          <div
            key={lead.id}
            style={{
              position: 'relative',
              background: '#FFFFFF',
              border: '1px solid #E4E4E7',
              borderRadius: 14,
              boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
              marginBottom: 12,
              overflow: 'hidden',
            }}
          >
            {/* Left accent stripe */}
            <div style={{
              position: 'absolute', left: 0, top: 0, bottom: 0,
              width: 4, background: stripeColor,
            }} />

            {/* Card body */}
            <div style={{ padding: '20px 20px 20px 24px' }}>

              {/* Row 1 — Name + status badge + ↩ pill */}
              <div style={{
                display: 'flex', alignItems: 'center',
                gap: 10, marginBottom: 12,
              }}>
                <span style={{
                  fontSize: 18, fontWeight: 800, color: '#09090B',
                  letterSpacing: '-0.3px', flex: 1,
                  minWidth: 0, overflow: 'hidden',
                  textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                }}>
                  {lead.full_name ?? 'Unknown'}
                </span>

                {/* Status badge */}
                {isOverdue ? (
                  <span
                    className="animate-pulse"
                    style={{
                      fontSize: 11, fontWeight: 700,
                      textTransform: 'uppercase',
                      padding: '3px 10px', borderRadius: 100,
                      background: '#FEF2F2', color: '#DC2626',
                      border: '1px solid #FECACA', flexShrink: 0,
                    }}
                  >
                    ⚡ OVERDUE
                  </span>
                ) : (
                  <span style={{
                    fontSize: 11, fontWeight: 700,
                    textTransform: 'uppercase',
                    padding: '3px 10px', borderRadius: 100,
                    background: '#FFFBEB', color: '#D97706',
                    border: '1px solid #FDE68A', flexShrink: 0,
                  }}>
                    ⏳ WAITING
                  </span>
                )}

                {/* ↩ Main pill */}
                <button
                  onClick={() => setConfirmingId(isConfirming ? null : lead.id)}
                  onMouseEnter={() => setPillHoverId(lead.id)}
                  onMouseLeave={() => setPillHoverId(null)}
                  style={{
                    fontSize: 11, fontWeight: 700,
                    padding: '4px 10px', borderRadius: 100,
                    background: isPillHovered ? '#DC2626' : '#FEF2F2',
                    color: isPillHovered ? '#FFFFFF' : '#DC2626',
                    border: '1px solid #FECACA',
                    cursor: 'pointer',
                    transition: 'all 150ms',
                    flexShrink: 0,
                    fontFamily: 'inherit',
                  }}
                >
                  ↩ Main
                </button>
              </div>

              {/* Inline confirm bar */}
              {isConfirming && (
                <div style={{
                  background: '#FEF2F2', border: '1px solid #FECACA',
                  borderRadius: 8, padding: '10px 12px', marginBottom: 12,
                  display: 'flex', alignItems: 'center',
                  gap: 10, flexWrap: 'wrap',
                }}>
                  <span style={{
                    fontSize: 12, color: '#374151',
                    fontWeight: 600, flex: 1,
                  }}>
                    Move this lead back to Main Leads?
                  </span>
                  <button
                    onClick={() => { handleMoveToMain(lead); setConfirmingId(null) }}
                    disabled={isActioning}
                    style={{
                      fontSize: 12, fontWeight: 700,
                      padding: '5px 12px', borderRadius: 6,
                      background: '#DC2626', color: '#fff',
                      border: 'none', cursor: isActioning ? 'not-allowed' : 'pointer',
                      opacity: isActioning ? 0.6 : 1, fontFamily: 'inherit',
                    }}
                  >
                    {isActioning ? 'Moving...' : 'Confirm'}
                  </button>
                  <button
                    onClick={() => setConfirmingId(null)}
                    style={{
                      fontSize: 12, fontWeight: 700,
                      padding: '5px 12px', borderRadius: 6,
                      background: '#fff', color: '#374151',
                      border: '1px solid #E4E4E7',
                      cursor: 'pointer', fontFamily: 'inherit',
                    }}
                  >
                    Cancel
                  </button>
                </div>
              )}

              {/* Row 2 — Contact info */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '4px 16px',
                marginBottom: 12,
              }}>
                <a
                  href={`tel:${lead.phone}`}
                  style={{
                    fontSize: 15, fontWeight: 700, color: '#09090B',
                    textDecoration: 'none',
                    display: 'flex', alignItems: 'center', gap: 6,
                  }}
                >
                  📞 {lead.phone ?? '—'}
                </a>

                <span style={{
                  fontSize: 13, color: '#52525B',
                  overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                }}>
                  ✉️ {lead.email ?? '—'}
                </span>

                <span style={{ fontSize: 13, color: '#71717A', gridColumn: '1 / -1' }}>
                  📍 {[lead.address, lead.city, lead.state].filter(Boolean).join(', ')}
                </span>

                {lead.created_at && (
                  <span style={{ fontSize: 11, color: '#A1A1AA', gridColumn: '1 / -1' }}>
                    📥 Received {new Date(lead.created_at).toLocaleString('en-US', {
                      month: 'short', day: 'numeric',
                      hour: 'numeric', minute: '2-digit', hour12: true,
                    })}
                  </span>
                )}
              </div>

              {/* Countdown timer pill */}
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: 8,
                padding: '8px 14px', borderRadius: 10, marginBottom: 10,
                background: isOverdue ? '#FEF2F2' : '#FFFBEB',
                border: `1px solid ${isOverdue ? '#FECACA' : '#FDE68A'}`,
              }}>
                {isOverdue ? (
                  <span
                    className="animate-pulse"
                    style={{ fontSize: 12, fontWeight: 700, color: '#DC2626' }}
                  >
                    🔴 Overdue by {countdown.replace(' overdue', '')} · was {display}
                  </span>
                ) : (
                  <span style={{ fontSize: 12, fontWeight: 600, color: '#D97706' }}>
                    ⏱ Follow up {countdown} · {display}
                  </span>
                )}
              </div>

              {/* Row 3 — Reason box */}
              {lead.reason_line && (
                <div style={{
                  position: 'relative',
                  background: '#F8F7F4',
                  border: '1px solid #E4E4E7',
                  borderRadius: 10,
                  padding: '10px 14px 10px 18px',
                  marginBottom: 8,
                  overflow: 'hidden',
                }}>
                  <div style={{
                    position: 'absolute', left: 0, top: 0, bottom: 0,
                    width: 3, borderRadius: '2px 0 0 2px',
                    background: stripeColor,
                  }} />
                  <span style={{ fontSize: 13, color: '#374151', lineHeight: 1.5 }}>
                    💡 {lead.reason_line}
                  </span>
                </div>
              )}

              {/* Row 4 — Recommended action */}
              {lead.recommended_action && (
                <p style={{ fontSize: 12, color: '#A1A1AA', marginBottom: 14 }}>
                  👉 {lead.recommended_action}
                </p>
              )}

              {/* Notes */}
              {lead.notes && (
                <p style={{ fontSize: 12, color: '#A1A1AA', marginBottom: 10 }}>
                  📝 {lead.notes}
                </p>
              )}

              {/* Row 5 — Action buttons */}
              <div style={{
                borderTop: '1px solid #F4F4F5',
                paddingTop: 14,
                display: 'flex', gap: 8, flexWrap: 'wrap',
              }}>
                <button
                  onClick={() => handleMoveToMain(lead)}
                  disabled={isActioning}
                  style={{
                    fontSize: 13, fontWeight: 700,
                    padding: '9px 16px', borderRadius: 9,
                    background: isOverdue ? '#DC2626' : '#09090B',
                    color: '#fff', border: 'none',
                    cursor: isActioning ? 'not-allowed' : 'pointer',
                    opacity: isActioning ? 0.6 : 1,
                    transition: 'opacity 150ms',
                    flex: 1, fontFamily: 'inherit',
                  }}
                >
                  {isActioning ? '⏳ Moving...' : '🔥 Move to Main Leads Now'}
                </button>
              </div>

            </div>
          </div>
        )
      })}
    </div>
  )
}