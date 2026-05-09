'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRealtimeLeads } from '@/hooks/useRealtime'
import { supabase } from '@/lib/supabase'
import { Lead } from '@/lib/types'
import { moveLeadToMain } from '@/lib/actions'

// ── Helper (preserved from original) ────────────────────────
function formatDateTime(dateString: string | undefined): string {
  if (!dateString) return '—'
  return new Date(dateString).toLocaleString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
    hour: 'numeric', minute: '2-digit', hour12: true,
  })
}

// ── Room color ───────────────────────────────────────────────
const ACCENT = '#16A34A' // green

export default function FixedRoom() {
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
      .eq('room', 'FIXED')
      .order('booked_at', { ascending: false })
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
      <div style={{ textAlign: 'center', paddingTop: 80 }}>
        <p style={{ fontSize: 48, marginBottom: 16 }}>✅</p>
        <p style={{ fontSize: 18, fontWeight: 700, color: '#09090B', marginBottom: 8 }}>
          No booked leads yet
        </p>
        <p style={{ fontSize: 14, color: '#71717A' }}>
          When you mark a lead as Booked, it appears here as a win.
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
            ✅ Fixed / Booked
          </h2>
          <p style={{ fontSize: 13, color: '#71717A', margin: '4px 0 0' }}>
            {leads.length} job{leads.length !== 1 ? 's' : ''} closed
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

      {/* ── Win counter card ── */}
      <div style={{
        background: '#FFFFFF',
        border: '1px solid #E4E4E7',
        borderRadius: 12,
        padding: '20px 24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
      }}>
        <div>
          <p style={{
            fontSize: 10, fontWeight: 700, color: '#A1A1AA',
            letterSpacing: '1px', textTransform: 'uppercase', margin: '0 0 4px',
          }}>
            TOTAL BOOKED
          </p>
          <p style={{
            fontSize: 40, fontWeight: 800, color: '#16A34A',
            letterSpacing: '-1px', margin: 0, lineHeight: 1,
          }}>
            {leads.length}
          </p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <p style={{ fontSize: 36, margin: '0 0 4px' }}>🏆</p>
          <p style={{
            fontSize: 12, color: '#71717A', fontStyle: 'italic', margin: 0,
          }}>
            Great work. These are your closed deals.
          </p>
        </div>
      </div>

      {/* ── Lead cards ── */}
      {leads.map((lead) => {
        const isActioning   = actioningId  === lead.id
        const isConfirming  = confirmingId === lead.id
        const isPillHovered = pillHoverId  === lead.id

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
              width: 4, background: ACCENT,
            }} />

            {/* Card body */}
            <div style={{ padding: '20px 20px 20px 24px' }}>

              {/* Row 1 — Name + badge + ↩ pill */}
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

                {/* BOOKED badge */}
                <span style={{
                  fontSize: 11, fontWeight: 700, textTransform: 'uppercase',
                  padding: '3px 10px', borderRadius: 100,
                  background: '#F0FDF4', color: '#16A34A',
                  border: '1px solid #BBF7D0', flexShrink: 0,
                }}>
                  ✅ BOOKED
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

              {/* Booked time chip */}
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: 8,
                padding: '8px 14px', borderRadius: 10, marginBottom: 10,
                background: '#F0FDF4', border: '1px solid #BBF7D0',
              }}>
                <span style={{ fontSize: 13, fontWeight: 700, color: '#16A34A' }}>
                  🎉 Booked on {formatDateTime(lead.booked_at)}
                </span>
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
                    background: ACCENT,
                  }} />
                  <span style={{ fontSize: 13, color: '#374151', lineHeight: 1.5 }}>
                    💡 {lead.reason_line}
                  </span>
                </div>
              )}

              {/* Notes */}
              {lead.notes && (
                <p style={{ fontSize: 12, color: '#A1A1AA', marginBottom: 10 }}>
                  📝 {lead.notes}
                </p>
              )}

              {/* Meta row */}
              <div style={{
                display: 'flex', gap: 16,
                paddingTop: 10,
                borderTop: '1px solid #F4F4F5',
              }}>
                <span style={{ fontSize: 11, color: '#D1D5DB' }}>
                  Source: {lead.source ?? '—'}
                </span>
              </div>

            </div>
          </div>
        )
      })}
    </div>
  )
}