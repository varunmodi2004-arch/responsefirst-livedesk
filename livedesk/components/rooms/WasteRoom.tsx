'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRealtimeLeads } from '@/hooks/useRealtime'
import { supabase } from '@/lib/supabase'
import { Lead } from '@/lib/types'
import { moveLeadToMain } from '@/lib/actions'

// ── Reason labels (preserved from original) ─────────────────
const reasonLabels: Record<string, string> = {
  BAD_LEAD:       '❌ Bad Lead',
  WRONG_NUMBER:   '📵 Wrong Number',
  NOT_INTERESTED: '🙅 Not Interested',
  NOT_QUALIFIED:  '🚫 Not Qualified',
  DUPLICATE:      '📋 Duplicate',
  SPAM:           '🗑️ Spam / Junk',
  CLOSED:         '🔒 Closed',
}

// ── Helper (preserved from original) ────────────────────────
function formatDateTime(dateString: string | undefined): string {
  if (!dateString) return '—'
  return new Date(dateString).toLocaleString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
    hour: 'numeric', minute: '2-digit', hour12: true,
  })
}

// ── Room color ───────────────────────────────────────────────
const ACCENT = '#E11D48' // rose

export default function WasteRoom() {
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
      .eq('room', 'WASTE')
      .order('closed_at', { ascending: false })
    if (error) setError(error.message)
    else setLeads(data || [])
    setLoading(false)
  }, [])

  useEffect(() => { fetchLeads() }, [fetchLeads])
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
      <div style={{ textAlign: 'center', paddingTop: 80 }}>
        <p style={{ fontSize: 48, marginBottom: 16 }}>🗑️</p>
        <p style={{ fontSize: 18, fontWeight: 700, color: '#09090B', marginBottom: 8 }}>
          No waste leads
        </p>
        <p style={{ fontSize: 14, color: '#71717A' }}>
          Bad leads, wrong numbers, and closed leads appear here.
        </p>
      </div>
    )
  }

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
            🗑️ Waste / Closed
          </h2>
          <p style={{ fontSize: 13, color: '#71717A', margin: '4px 0 0' }}>
            {leads.length} closed lead{leads.length !== 1 ? 's' : ''}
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

      {/* ── Lead cards ── */}
      {leads.map((lead) => {
        const isActioning   = actioningId  === lead.id
        const isConfirming  = confirmingId === lead.id
        const isPillHovered = pillHoverId  === lead.id
        const reasonLabel   = reasonLabels[lead.status ?? ''] ?? lead.status ?? '—'

        return (
          <div
            key={lead.id}
            style={{
              position: 'relative',
              background: '#FFFFFF',
              border: '1px solid #E4E4E7',
              borderRadius: 14,
              boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
              marginBottom: 12,
              overflow: 'hidden',
              opacity: 0.85,
            }}
          >
            {/* Left accent stripe */}
            <div style={{
              position: 'absolute', left: 0, top: 0, bottom: 0,
              width: 4, background: ACCENT,
            }} />

            {/* Card body */}
            <div style={{ padding: '20px 20px 20px 24px' }}>

              {/* Row 1 — Name + reason badge + ↩ pill */}
              <div style={{
                display: 'flex', alignItems: 'center',
                gap: 10, marginBottom: 12,
              }}>
                <span style={{
                  fontSize: 18, fontWeight: 800, color: '#374151',
                  letterSpacing: '-0.3px', flex: 1,
                  minWidth: 0, overflow: 'hidden',
                  textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                }}>
                  {lead.full_name ?? 'Unknown'}
                </span>

                {/* Waste reason badge */}
                <span style={{
                  fontSize: 11, fontWeight: 700, textTransform: 'uppercase',
                  padding: '3px 10px', borderRadius: 100,
                  background: '#FFF1F2', color: '#E11D48',
                  border: '1px solid #FECDD3', flexShrink: 0,
                }}>
                  {reasonLabel}
                </span>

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
                    cursor: 'pointer', transition: 'all 150ms',
                    flexShrink: 0, fontFamily: 'inherit',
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
                  <span style={{ fontSize: 12, color: '#374151', fontWeight: 600, flex: 1 }}>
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
                <span style={{
                  fontSize: 15, fontWeight: 600, color: '#6B7280',
                  display: 'flex', alignItems: 'center', gap: 6,
                }}>
                  📞 {lead.phone ?? '—'}
                </span>

                <span style={{
                  fontSize: 13, color: '#9CA3AF',
                  overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                }}>
                  ✉️ {lead.email ?? '—'}
                </span>

                <span style={{ fontSize: 13, color: '#9CA3AF', gridColumn: '1 / -1' }}>
                  📍 {[lead.address, lead.city, lead.state].filter(Boolean).join(', ')}
                </span>
              </div>

              {/* Closed time */}
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: 8,
                padding: '6px 12px', borderRadius: 8, marginBottom: 10,
                background: '#FFF1F2', border: '1px solid #FECDD3',
              }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: '#9F1239' }}>
                  🗓 Closed: {formatDateTime(lead.closed_at)}
                </span>
              </div>

              {/* Reason line if exists */}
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
                    background: ACCENT,
                  }} />
                  <span style={{ fontSize: 13, color: '#6B7280', lineHeight: 1.5 }}>
                    💡 {lead.reason_line}
                  </span>
                </div>
              )}

              {/* Notes */}
              {lead.notes && (
                <p style={{ fontSize: 12, color: '#A1A1AA', marginBottom: 6 }}>
                  📝 {lead.notes}
                </p>
              )}

              {/* Meta */}
              <p style={{ fontSize: 11, color: '#D1D5DB', marginTop: 8 }}>
                Source: {lead.source ?? '—'}
              </p>

            </div>
          </div>
        )
      })}
    </div>
  )
}