'use client'

import { useCallback, useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Lead } from '@/lib/types'
import { useRealtimeLeads } from '@/hooks/useRealtime'

type ViewMode      = 'cards' | 'table'
type OutcomeAction = 'BOOKED' | 'FOLLOW_UP' | 'SCHEDULED' | 'WASTE'

// ── Design tokens ────────────────────────────────────────────
const AC: Record<string, {
  label: string; bg: string; color: string; border: string; stripe: string
}> = {
  CALL_NOW:   { label: 'CALL NOW',   bg: '#FEF2F2', color: '#DC2626', border: '#FECACA', stripe: '#DC2626' },
  CALL_NEXT:  { label: 'CALL NEXT',  bg: '#FFF7ED', color: '#EA580C', border: '#FED7AA', stripe: '#EA580C' },
  CALL_TODAY: { label: 'CALL TODAY', bg: '#FFFBEB', color: '#D97706', border: '#FDE68A', stripe: '#D97706' },
  FOLLOW_UP:  { label: 'FOLLOW UP',  bg: '#EFF6FF', color: '#2563EB', border: '#BFDBFE', stripe: '#2563EB' },
}

function getAC(action?: string) {
  return AC[action ?? ''] ?? {
    label: action ?? '—',
    bg: '#F9FAFB', color: '#374151', border: '#E5E7EB', stripe: '#9CA3AF',
  }
}

const POS_COLOR = (i: number) =>
  (['#DC2626', '#EA580C', '#D97706'] as const)[i] ?? '#6B7280'

const CONFIRM_BG: Record<OutcomeAction, string> = {
  BOOKED:    '#16A34A',
  FOLLOW_UP: '#2563EB',
  SCHEDULED: '#7C3AED',
  WASTE:     '#DC2626',
}
const CONFIRM_HV: Record<OutcomeAction, string> = {
  BOOKED:    '#15803D',
  FOLLOW_UP: '#1D4ED8',
  SCHEDULED: '#7E22CE',
  WASTE:     '#B91C1C',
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
  { label: '30 min',   minutes: 30   },
  { label: '1 hour',   minutes: 60   },
  { label: '2 hours',  minutes: 120  },
  { label: '24 hours', minutes: 1440 },
  { label: 'Custom…',  minutes: -1   },
]

function fmtTime(iso?: string) {
  if (!iso) return '—'
  return new Date(iso).toLocaleString('en-US', {
    month: 'short', day: 'numeric',
    hour: 'numeric', minute: '2-digit', hour12: true,
  })
}
function todayStr() {
  return new Date().toISOString().split('T')[0]
}

// ── Component ─────────────────────────────────────────────────
export default function MainLeads() {

  // ── State (all original) ─────────────────────────────────────
  const [leads,       setLeads]       = useState<Lead[]>([])
  const [loading,     setLoading]     = useState(true)
  const [error,       setError]       = useState<string | null>(null)
  const [viewMode,    setViewMode]    = useState<ViewMode>('cards')
  const [showScore,   setShowScore]   = useState(false)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)
  const [flashNew,    setFlashNew]    = useState(false)
  const [prevCount,   setPrevCount]   = useState(0)

  const [modalLead,    setModalLead]    = useState<Lead | null>(null)
  const [modalAction,  setModalAction]  = useState<OutcomeAction | null>(null)
  const [saving,       setSaving]       = useState(false)
  const [modalError,   setModalError]   = useState('')
  const [confirmHover, setConfirmHover] = useState(false)

  const [notes,       setNotes]       = useState('')
  const [followMins,  setFollowMins]  = useState(120)
  const [followDate,  setFollowDate]  = useState('')
  const [followTime,  setFollowTime]  = useState('10:00')
  const [schedDate,   setSchedDate]   = useState('')
  const [schedTime,   setSchedTime]   = useState('09:00')
  const [wasteReason, setWasteReason] = useState('BAD_LEAD')

  // ── Fetch (all original) ──────────────────────────────────────
  const fetchLeads = useCallback(async () => {
    const { data, error: err } = await supabase
      .from('v_active_queue')
      .select('*')
      .order('position', { ascending: true })
    if (!err && data) {
      if (data.length > prevCount && prevCount > 0) {
        setFlashNew(true)
        setTimeout(() => setFlashNew(false), 3000)
      }
      setPrevCount(data.length)
      setLeads(data)
      setLastUpdated(new Date())
    }
    if (err) setError(err.message)
    setLoading(false)
  }, [prevCount])

  useEffect(() => {
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768
    if (isMobile) setViewMode('cards')
    fetchLeads()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useRealtimeLeads(fetchLeads)

  useEffect(() => {
    const t = setInterval(fetchLeads, 30000)
    return () => clearInterval(t)
  }, [fetchLeads])

  // ── Modal handlers (all original) ────────────────────────────
  const openModal = (lead: Lead, action: OutcomeAction) => {
    setModalLead(lead); setModalAction(action)
    setNotes(''); setModalError(''); setSaving(false)
    setFollowMins(120); setFollowDate(''); setFollowTime('10:00')
    setSchedDate(''); setSchedTime('09:00'); setWasteReason('BAD_LEAD')
    setConfirmHover(false)
  }
  const closeModal = () => {
    if (saving) return
    setModalLead(null); setModalAction(null); setModalError('')
  }

  const confirmAction = async () => {
    if (!modalLead || !modalAction || saving) return
    setSaving(true); setModalError('')
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const u: Record<string, any> = {
      final_active_queue_eligible: false,
      updated_at: new Date().toISOString(),
      notes: notes.trim() || null,
    }
    if (modalAction === 'BOOKED') {
      u.status = 'BOOKED'; u.room = 'FIXED'; u.booked_at = new Date().toISOString()
    }
    if (modalAction === 'FOLLOW_UP') {
      let at: Date
      if (followMins === -1) {
        if (!followDate) { setModalError('Please pick a date.'); setSaving(false); return }
        at = new Date(`${followDate}T${followTime || '10:00'}:00`)
      } else at = new Date(Date.now() + followMins * 60000)
      u.status = 'WAITING_FOLLOW_UP'; u.room = 'WAITING'; u.follow_up_at = at.toISOString()
    }
    if (modalAction === 'SCHEDULED') {
      if (!schedDate) { setModalError('Please pick a date.'); setSaving(false); return }
      u.status = 'SCHEDULED'; u.room = 'SCHEDULED'
      u.scheduled_at = new Date(`${schedDate}T${schedTime || '09:00'}:00`).toISOString()
    }
    if (modalAction === 'WASTE') {
      u.status = wasteReason; u.room = 'WASTE'; u.closed_at = new Date().toISOString()
    }
    const { data: rows, error: err } = await supabase
      .from('leads').update(u).eq('id', modalLead.id)
      .select('id, room, status, final_active_queue_eligible')
    if (err) { setModalError(`Database error: ${err.message}`); setSaving(false); return }
    if (!rows || rows.length === 0) {
      setModalError('⚠️ Update blocked. Run: ALTER TABLE leads DISABLE ROW LEVEL SECURITY; in Supabase.')
      setSaving(false); return
    }
    setSaving(false); setModalLead(null); setModalAction(null); setModalError('')
    fetchLeads()
  }

  const fmtUpdated = () => lastUpdated
    ? lastUpdated.toLocaleTimeString('en-US', {
        hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true,
      })
    : ''

  // ── CSS: hover states + responsive ───────────────────────────
  const CSS = `
    @keyframes rf-spin { to { transform: rotate(360deg); } }
    @keyframes rf-pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.4;transform:scale(.75)} }
    .rf-phone:hover { color: #DC2626 !important; }
    .rf-tr:hover td { background: #FAFAFA !important; }
    .rf-btn:hover { opacity: .86 !important; }
    @media (max-width: 640px) {
      .rf-btn-row { display: grid !important; grid-template-columns: 1fr 1fr !important; }
      .rf-grid-2  { grid-template-columns: 1fr !important; }
    }
  `

  // ── Loading ───────────────────────────────────────────────────
  if (loading) return (
    <>
      <style>{CSS}</style>
      <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', paddingTop:100 }}>
        <div style={{ width:32, height:32, border:'3px solid #E4E4E7', borderTopColor:'#DC2626', borderRadius:'50%', animation:'rf-spin .7s linear infinite', marginBottom:16 }} />
        <p style={{ fontSize:14, color:'#A1A1AA', fontWeight:500 }}>Loading leads...</p>
      </div>
    </>
  )

  // ── Error ─────────────────────────────────────────────────────
  if (error) return (
    <>
      <style>{CSS}</style>
      <div style={{ background:'#FEF2F2', border:'1px solid #FECACA', borderRadius:14, padding:'20px 24px', maxWidth:480, margin:'0 24px' }}>
        <p style={{ fontWeight:700, color:'#B91C1C', fontSize:15, marginBottom:6 }}>Connection error</p>
        <p style={{ fontSize:13, color:'#B91C1C', marginBottom:12 }}>{error}</p>
        <button onClick={fetchLeads} style={{ fontSize:13, color:'#DC2626', background:'none', border:'none', cursor:'pointer', textDecoration:'underline', padding:0 }}>Try again</button>
      </div>
    </>
  )

  // ── Empty ─────────────────────────────────────────────────────
  if (leads.length === 0) return (
    <>
      <style>{CSS}</style>
      <div style={{ textAlign:'center', paddingTop:80, paddingBottom:80 }}>
        <div style={{ fontSize:48, marginBottom:16 }}>📭</div>
        <p style={{ fontSize:18, fontWeight:700, color:'#09090B', marginBottom:8 }}>No active leads</p>
        <p style={{ fontSize:14, color:'#71717A' }}>Board updates automatically — no refresh needed.</p>
      </div>
    </>
  )

  // ── Main render ───────────────────────────────────────────────
  return (
    <>
      <style>{CSS}</style>

      {/* ── OUTER CONTAINER — fixes left cutoff ── */}
      <div style={{ padding:'0 24px', boxSizing:'border-box' }}>

        {/* ── Flash banner ── */}
        {flashNew && (
          <div style={{
            background:'#DC2626', color:'#fff', borderRadius:12,
            padding:'12px 18px', display:'flex', alignItems:'center',
            justifyContent:'space-between', marginBottom:16,
            boxShadow:'0 4px 12px rgba(220,38,38,0.3)',
          }}>
            <div style={{ display:'flex', alignItems:'center', gap:10 }}>
              <span style={{ fontSize:18 }}>🔥</span>
              <span style={{ fontSize:14, fontWeight:700 }}>New higher-priority lead arrived!</span>
            </div>
            <button onClick={() => setFlashNew(false)} style={{
              background:'none', border:'none', color:'rgba(255,255,255,.75)',
              cursor:'pointer', fontSize:18, lineHeight:1, padding:'0 2px',
            }}>✕</button>
          </div>
        )}

        {/* ── Header row 1: title + controls ── */}
        <div style={{
          display:'flex', alignItems:'flex-start', justifyContent:'space-between',
          flexWrap:'wrap', gap:12, marginBottom:6,
        }}>
          <h2 style={{ fontSize:22, fontWeight:800, color:'#09090B', letterSpacing:'-0.5px', margin:0 }}>
            🔥 Main Leads
          </h2>

          <div style={{ display:'flex', alignItems:'center', gap:8, flexWrap:'wrap' }}>
            {/* View toggle */}
            <div style={{ display:'flex', background:'#F4F4F5', border:'1px solid #E4E4E7', borderRadius:9, padding:3, gap:2 }}>
              {(['cards','table'] as ViewMode[]).map(m => (
                <button key={m} onClick={() => setViewMode(m)} style={{
                  padding:'6px 14px', borderRadius:7, border:'none',
                  fontSize:13, fontWeight:600, cursor:'pointer',
                  fontFamily:'inherit', transition:'all 120ms',
                  background: viewMode===m ? '#FFFFFF' : 'transparent',
                  color: viewMode===m ? '#09090B' : '#71717A',
                  boxShadow: viewMode===m ? '0 1px 3px rgba(0,0,0,0.10)' : 'none',
                }}>
                  {m === 'cards' ? '🃏 Cards' : '📋 Table'}
                </button>
              ))}
            </div>

            {/* Score toggle */}
            <button onClick={() => setShowScore(s => !s)} style={{
              padding:'7px 14px', borderRadius:9,
              border:'1px solid #E4E4E7', fontSize:13, fontWeight:600,
              cursor:'pointer', fontFamily:'inherit', transition:'all 120ms',
              background: showScore ? '#09090B' : '#FFFFFF',
              color: showScore ? '#FFFFFF' : '#374151',
            }}>
              {showScore ? '🙈 Hide Score' : '👁 Show Score'}
            </button>

            {/* Refresh */}
            <button onClick={fetchLeads} style={{
              padding:'7px 12px', borderRadius:9,
              border:'1px solid #E4E4E7', fontSize:14, fontWeight:600,
              cursor:'pointer', background:'#FFFFFF', color:'#374151',
              fontFamily:'inherit',
            }}>
              🔄
            </button>
          </div>
        </div>

        {/* ── Header row 2: subtitle + live dot ── */}
        <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:20 }}>
          <span style={{ fontSize:13, color:'#71717A' }}>
            {leads.length} lead{leads.length !== 1 ? 's' : ''} in queue &nbsp;·&nbsp; call in exact order
          </span>
          {lastUpdated && (
            <span style={{ display:'flex', alignItems:'center', gap:5, fontSize:12, color:'#A1A1AA' }}>
              <span style={{
                width:6, height:6, borderRadius:'50%',
                background:'#16A34A', flexShrink:0,
                display:'inline-block',
                animation:'rf-pulse 2s ease-in-out infinite',
              }} />
              Updated {fmtUpdated()}
            </span>
          )}
        </div>

        {/* ── Score legend ── */}
        {showScore && (
          <div style={{ display:'flex', flexWrap:'wrap', gap:8, marginBottom:16 }}>
            {[
              { l:'HOT 80–100', bg:'#FEF2F2', c:'#DC2626', b:'#FECACA' },
              { l:'WARM 60–79', bg:'#FFF7ED', c:'#EA580C', b:'#FED7AA' },
              { l:'MED 40–59',  bg:'#FFFBEB', c:'#D97706', b:'#FDE68A' },
              { l:'COLD 0–39', bg:'#EFF6FF', c:'#2563EB', b:'#BFDBFE' },
            ].map(s => (
              <span key={s.l} style={{
                fontSize:11, fontWeight:600, padding:'3px 10px', borderRadius:100,
                background:s.bg, color:s.c, border:`1px solid ${s.b}`,
              }}>{s.l}</span>
            ))}
          </div>
        )}

        {/* ════════════════════════════════════════════════ */}
        {/* CARD VIEW                                       */}
        {/* ════════════════════════════════════════════════ */}
        {viewMode === 'cards' && leads.map(lead => {
          const pos = (lead.position ?? 1) - 1
          const ac  = getAC(lead.final_action)
          const pc  = POS_COLOR(pos)
          return (
            <div key={lead.id} style={{
              background:'#FFFFFF',
              border:'1px solid #E4E4E7',
              borderRadius:14,
              boxShadow:'0 2px 8px rgba(0,0,0,0.05)',
              marginBottom:12,
              overflow:'hidden',
              position:'relative',
            }}>
              {/* Left accent stripe */}
              <div style={{
                position:'absolute', left:0, top:0, bottom:0,
                width:4, background:ac.stripe,
              }} />

              {/* Card body — extra left padding to clear stripe */}
              <div style={{ padding:'20px 20px 20px 24px' }}>

                {/* Row 1: Position + Name + Badge */}
                <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:12, flexWrap:'wrap' }}>
                  <div style={{
                    width:32, height:32, borderRadius:8, flexShrink:0,
                    background:pc, color:'#FFFFFF',
                    fontWeight:800, fontSize:13,
                    display:'flex', alignItems:'center', justifyContent:'center',
                  }}>
                    #{lead.position}
                  </div>

                  <span style={{
                    fontSize:18, fontWeight:800, color:'#09090B',
                    letterSpacing:'-0.3px', flex:1, minWidth:0,
                    overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap',
                  }}>
                    {lead.full_name ?? 'Unknown'}
                  </span>

                  <span style={{
                    fontSize:11, fontWeight:700,
                    padding:'3px 10px', borderRadius:100,
                    background:ac.bg, color:ac.color,
                    border:`1px solid ${ac.border}`,
                    flexShrink:0, letterSpacing:'0.02em',
                  }}>
                    {ac.label}
                  </span>

                  {lead.follow_up_due && (
                    <span style={{
                      fontSize:11, fontWeight:700,
                      padding:'3px 10px', borderRadius:100,
                      background:'#F5F3FF', color:'#7C3AED',
                      border:'1px solid #DDD6FE', flexShrink:0,
                    }}>
                      ⚡ Due
                    </span>
                  )}

                  {showScore && (
                    <span style={{ fontSize:22, fontWeight:800, color:'#09090B', marginLeft:'auto', flexShrink:0 }}>
                      {lead.score ?? '—'}
                    </span>
                  )}
                </div>

                {/* Row 2: Contact info */}
                <div className="rf-grid-2" style={{
                  display:'grid', gridTemplateColumns:'1fr 1fr',
                  gap:'4px 16px', marginBottom:12,
                }}>
                  <a href={`tel:${lead.phone ?? ''}`} className="rf-phone" style={{
                    fontSize:15, fontWeight:700, color:'#09090B',
                    textDecoration:'none', display:'flex', alignItems:'center', gap:6,
                    transition:'color 120ms',
                  }}>
                    📞 {lead.phone ?? '—'}
                  </a>

                  <span style={{
                    fontSize:13, color:'#52525B',
                    display:'flex', alignItems:'center', gap:6,
                    overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap',
                  }}>
                    ✉️ {lead.email ?? '—'}
                  </span>

                  <span style={{ fontSize:13, color:'#71717A', gridColumn:'1 / -1', display:'flex', alignItems:'center', gap:6 }}>
                    📍 {lead.address ?? '—'}, {lead.city ?? ''}, {lead.state ?? ''}
                  </span>

                  <span style={{ fontSize:11, color:'#A1A1AA', gridColumn:'1 / -1' }}>
                    📥 Received {fmtTime(lead.created_at)}
                  </span>
                </div>

                {/* Row 3: Reason line */}
                {lead.reason_line && (
                  <div style={{
                    background:'#F8F7F4', border:'1px solid #E4E4E7',
                    borderRadius:10, padding:'10px 14px 10px 18px',
                    marginBottom:8, position:'relative', overflow:'hidden',
                  }}>
                    <div style={{
                      position:'absolute', left:0, top:0, bottom:0,
                      width:3, borderRadius:'2px 0 0 2px', background:ac.stripe,
                    }} />
                    <span style={{ fontSize:13, color:'#374151', lineHeight:1.5 }}>
                      💡 {lead.reason_line}
                    </span>
                  </div>
                )}

                {/* Row 4: Recommended action */}
                {lead.recommended_action && (
                  <p style={{ fontSize:12, color:'#A1A1AA', margin:'0 0 14px' }}>
                    👉 {lead.recommended_action}
                  </p>
                )}

                {/* Row 5: Action buttons */}
                <div style={{ borderTop:'1px solid #F4F4F5', paddingTop:14, marginTop:lead.recommended_action || lead.reason_line ? 0 : 14 }}>
                  <div className="rf-btn-row" style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
                    {[
                      { a:'BOOKED'    as OutcomeAction, l:'✅ Booked',    bg:'#16A34A', c:'#fff', bdr:'none' },
                      { a:'FOLLOW_UP' as OutcomeAction, l:'⏳ Follow Up', bg:'#2563EB', c:'#fff', bdr:'none' },
                      { a:'SCHEDULED' as OutcomeAction, l:'📅 Schedule',  bg:'#7C3AED', c:'#fff', bdr:'none' },
                      { a:'WASTE'     as OutcomeAction, l:'🗑️ Waste',    bg:'#F4F4F5', c:'#374151', bdr:'1px solid #E4E4E7' },
                    ].map(b => (
                      <button key={b.a} onClick={() => openModal(lead, b.a)} className="rf-btn" style={{
                        flex:1, padding:'9px 16px', borderRadius:9,
                        border:b.bdr, cursor:'pointer', fontSize:13, fontWeight:700,
                        background:b.bg, color:b.c,
                        transition:'opacity 150ms', fontFamily:'inherit',
                      }}>
                        {b.l}
                      </button>
                    ))}
                  </div>
                </div>

              </div>
            </div>
          )
        })}

        {/* ════════════════════════════════════════════════ */}
        {/* TABLE VIEW                                      */}
        {/* ════════════════════════════════════════════════ */}
        {viewMode === 'table' && (
          <div style={{
            background:'#FFFFFF', border:'1px solid #E4E4E7',
            borderRadius:14, overflow:'hidden',
          }}>
            <div style={{ overflowX:'auto' }}>
              <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
                <thead>
                  <tr style={{ background:'#F8F7F4', borderBottom:'1px solid #E4E4E7' }}>
                    {['#','Action','Name','Phone','Location','Reason',
                      ...(showScore ? ['Score'] : []), 'Actions'].map(h => (
                      <th key={h} style={{
                        padding:'12px 16px', textAlign:'left',
                        fontSize:11, fontWeight:700, color:'#71717A',
                        textTransform:'uppercase', letterSpacing:'0.5px',
                        whiteSpace:'nowrap',
                      }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {leads.map(lead => {
                    const pos = (lead.position ?? 1) - 1
                    const ac  = getAC(lead.final_action)
                    const pc  = POS_COLOR(pos)
                    return (
                      <tr key={lead.id} className="rf-tr" style={{ borderBottom:'1px solid #F4F4F5' }}>
                        <td style={{ padding:'14px 16px' }}>
                          <div style={{
                            width:28, height:28, borderRadius:7,
                            background:pc, color:'#fff',
                            fontWeight:800, fontSize:11,
                            display:'flex', alignItems:'center', justifyContent:'center',
                          }}>
                            #{lead.position}
                          </div>
                        </td>
                        <td style={{ padding:'14px 16px' }}>
                          <span style={{
                            fontSize:11, fontWeight:700,
                            padding:'3px 10px', borderRadius:100,
                            background:ac.bg, color:ac.color,
                            border:`1px solid ${ac.border}`,
                            whiteSpace:'nowrap',
                          }}>{ac.label}</span>
                          {lead.follow_up_due && (
                            <div style={{ marginTop:4 }}>
                              <span style={{
                                fontSize:10, fontWeight:700,
                                padding:'2px 8px', borderRadius:100,
                                background:'#F5F3FF', color:'#7C3AED',
                                border:'1px solid #DDD6FE',
                              }}>⚡ Due</span>
                            </div>
                          )}
                        </td>
                        <td style={{ padding:'14px 16px' }}>
                          <div style={{ fontWeight:700, color:'#09090B', marginBottom:2 }}>
                            {lead.full_name ?? '—'}
                          </div>
                          <div style={{ fontSize:11, color:'#A1A1AA' }}>
                            {fmtTime(lead.created_at)}
                          </div>
                        </td>
                        <td style={{ padding:'14px 16px' }}>
                          <a href={`tel:${lead.phone ?? ''}`} className="rf-phone" style={{
                            fontSize:13, fontWeight:600, color:'#09090B',
                            textDecoration:'none', whiteSpace:'nowrap',
                            transition:'color 120ms',
                          }}>{lead.phone ?? '—'}</a>
                        </td>
                        <td style={{ padding:'14px 16px' }}>
                          <span style={{ fontSize:13, color:'#52525B', whiteSpace:'nowrap' }}>
                            {lead.city ?? '—'}, {lead.state ?? ''}
                          </span>
                        </td>
                        <td style={{ padding:'14px 16px', maxWidth:220 }}>
                          <span style={{
                            fontSize:13, color:'#52525B',
                            display:'-webkit-box',
                            WebkitLineClamp:2,
                            WebkitBoxOrient:'vertical',
                            overflow:'hidden',
                          } as React.CSSProperties}>{lead.reason_line ?? '—'}</span>
                        </td>
                        {showScore && (
                          <td style={{ padding:'14px 16px', textAlign:'center' }}>
                            <span style={{ fontWeight:700, color:'#09090B' }}>{lead.score ?? '—'}</span>
                          </td>
                        )}
                        <td style={{ padding:'14px 16px' }}>
                          <div style={{ display:'flex', gap:5, flexWrap:'wrap' }}>
                            {[
                              { a:'BOOKED'    as OutcomeAction, l:'✅ Booked',    bg:'#16A34A', c:'#fff', bdr:'none' },
                              { a:'FOLLOW_UP' as OutcomeAction, l:'⏳ Follow',   bg:'#2563EB', c:'#fff', bdr:'none' },
                              { a:'SCHEDULED' as OutcomeAction, l:'📅 Sched',   bg:'#7C3AED', c:'#fff', bdr:'none' },
                              { a:'WASTE'     as OutcomeAction, l:'🗑️',         bg:'#F4F4F5', c:'#374151', bdr:'1px solid #E4E4E7' },
                            ].map(b => (
                              <button key={b.a} onClick={() => openModal(lead, b.a)} className="rf-btn" style={{
                                padding:'5px 10px', borderRadius:7,
                                border:b.bdr, fontSize:11, fontWeight:700,
                                background:b.bg, color:b.c,
                                cursor:'pointer', whiteSpace:'nowrap',
                                transition:'opacity 150ms', fontFamily:'inherit',
                              }}>{b.l}</button>
                            ))}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>{/* end outer container */}

      {/* ════════════════════════════════════════════════════ */}
      {/* MODAL — flex column + scrollable body + sticky foot */}
      {/* ════════════════════════════════════════════════════ */}
      {modalLead && modalAction && (
        <div
          onClick={e => { if (e.target === e.currentTarget) closeModal() }}
          style={{
            position:'fixed', inset:0, zIndex:99999,
            background:'rgba(0,0,0,0.55)', backdropFilter:'blur(4px)',
            display:'flex', alignItems:'center', justifyContent:'center', padding:16,
          }}
        >
          <div style={{
            background:'#FFFFFF', borderRadius:20,
            width:'100%', maxWidth:460,
            boxShadow:'0 32px 64px rgba(0,0,0,0.25)',
            overflow:'hidden',
            display:'flex',         // ← FIX
            flexDirection:'column', // ← FIX
            maxHeight:'90vh',       // ← FIX prevents overflow
          }}>

            {/* Colored top strip */}
            <div style={{ height:5, background:CONFIRM_BG[modalAction], flexShrink:0 }} />

            {/* ── Scrollable body ── */}
            <div style={{ flex:1, overflowY:'auto', padding:'24px 24px 0' }}>

              <h2 style={{ fontSize:20, fontWeight:800, color:'#111827', margin:'0 0 4px' }}>
                {MODAL_TITLE[modalAction]}
              </h2>
              <p style={{ fontSize:14, color:'#6B7280', margin:'0 0 20px' }}>
                {modalLead.full_name} · {modalLead.phone}
              </p>

              {/* BOOKED */}
              {modalAction === 'BOOKED' && (
                <div style={{
                  background:'#F0FDF4', border:'1px solid #BBF7D0',
                  borderRadius:12, padding:16, marginBottom:20,
                }}>
                  <p style={{ color:'#15803D', fontWeight:600, fontSize:15, margin:0 }}>
                    🎉 This lead will move to Fixed / Booked room.
                  </p>
                </div>
              )}

              {/* FOLLOW UP */}
              {modalAction === 'FOLLOW_UP' && (
                <div style={{ marginBottom:20 }}>
                  <p style={{ fontSize:14, fontWeight:700, color:'#374151', margin:'0 0 12px' }}>
                    Follow up in:
                  </p>
                  <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8, marginBottom:16 }}>
                    {FOLLOW_PRESETS.map(opt => (
                      <button key={opt.minutes} type="button"
                        onClick={() => setFollowMins(opt.minutes)} style={{
                          padding:'11px 14px', borderRadius:12,
                          fontSize:14, fontWeight:600, cursor:'pointer',
                          transition:'all 150ms', fontFamily:'inherit',
                          border: followMins===opt.minutes ? `2px solid ${CONFIRM_BG.FOLLOW_UP}` : '1.5px solid #E5E7EB',
                          background: followMins===opt.minutes ? CONFIRM_BG.FOLLOW_UP : '#FFFFFF',
                          color: followMins===opt.minutes ? '#FFFFFF' : '#374151',
                        }}>{opt.label}</button>
                    ))}
                  </div>
                  {followMins === -1 && (
                    <div style={{ background:'#F8FAFC', border:'1px solid #E2E8F0', borderRadius:12, padding:16 }}>
                      <div style={{ marginBottom:12 }}>
                        <label style={{ fontSize:12, color:'#64748B', fontWeight:500, display:'block', marginBottom:6 }}>📅 Date</label>
                        <input type="date" value={followDate} min={todayStr()}
                          onChange={e => setFollowDate(e.target.value)} style={{
                            width:'100%', padding:'10px 12px',
                            border:'1.5px solid #E2E8F0', borderRadius:10,
                            fontSize:15, color:'#1E293B', background:'#fff',
                            cursor:'pointer', boxSizing:'border-box',
                            fontFamily:'inherit', outline:'none',
                          }} />
                      </div>
                      <div>
                        <label style={{ fontSize:12, color:'#64748B', fontWeight:500, display:'block', marginBottom:6 }}>🕐 Time</label>
                        <input type="time" value={followTime}
                          onChange={e => setFollowTime(e.target.value)} style={{
                            width:'100%', padding:'10px 12px',
                            border:'1.5px solid #E2E8F0', borderRadius:10,
                            fontSize:15, color:'#1E293B', background:'#fff',
                            cursor:'pointer', boxSizing:'border-box',
                            fontFamily:'inherit', outline:'none',
                          }} />
                      </div>
                      {followDate && (
                        <p style={{ fontSize:13, color:'#2563EB', fontWeight:600, margin:'10px 0 0' }}>
                          ✓ {new Date(`${followDate}T${followTime||'10:00'}:00`).toLocaleString('en-US', {
                            weekday:'short', month:'short', day:'numeric',
                            hour:'numeric', minute:'2-digit', hour12:true,
                          })}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* SCHEDULED */}
              {modalAction === 'SCHEDULED' && (
                <div style={{ marginBottom:20 }}>
                  <p style={{ fontSize:14, fontWeight:700, color:'#374151', margin:'0 0 12px' }}>Meeting date and time:</p>
                  <div style={{ background:'#FAF5FF', border:'1px solid #E9D5FF', borderRadius:12, padding:16 }}>
                    <div style={{ marginBottom:12 }}>
                      <label style={{ fontSize:12, color:'#6B21A8', fontWeight:500, display:'block', marginBottom:6 }}>📅 Date</label>
                      <input type="date" value={schedDate} min={todayStr()}
                        onChange={e => setSchedDate(e.target.value)} style={{
                          width:'100%', padding:'10px 12px',
                          border:'1.5px solid #E9D5FF', borderRadius:10,
                          fontSize:15, color:'#1E293B', background:'#fff',
                          cursor:'pointer', boxSizing:'border-box',
                          fontFamily:'inherit', outline:'none',
                        }} />
                    </div>
                    <div>
                      <label style={{ fontSize:12, color:'#6B21A8', fontWeight:500, display:'block', marginBottom:6 }}>🕐 Time</label>
                      <input type="time" value={schedTime}
                        onChange={e => setSchedTime(e.target.value)} style={{
                          width:'100%', padding:'10px 12px',
                          border:'1.5px solid #E9D5FF', borderRadius:10,
                          fontSize:15, color:'#1E293B', background:'#fff',
                          cursor:'pointer', boxSizing:'border-box',
                          fontFamily:'inherit', outline:'none',
                        }} />
                    </div>
                    {schedDate && (
                      <p style={{ fontSize:13, color:'#7C3AED', fontWeight:600, margin:'10px 0 0' }}>
                        ✓ {new Date(`${schedDate}T${schedTime||'09:00'}:00`).toLocaleString('en-US', {
                          weekday:'short', month:'short', day:'numeric',
                          hour:'numeric', minute:'2-digit', hour12:true,
                        })}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* WASTE */}
              {modalAction === 'WASTE' && (
                <div style={{ marginBottom:20 }}>
                  <p style={{ fontSize:14, fontWeight:700, color:'#374151', margin:'0 0 12px' }}>Reason for wasting:</p>
                  <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8 }}>
                    {WASTE_REASONS.map(r => (
                      <button key={r.value} type="button"
                        onClick={() => setWasteReason(r.value)} style={{
                          padding:'11px 14px', borderRadius:12,
                          fontSize:13, fontWeight:600, cursor:'pointer',
                          textAlign:'left', transition:'all 150ms',
                          fontFamily:'inherit',
                          border: wasteReason===r.value ? `2px solid ${CONFIRM_BG.WASTE}` : '1.5px solid #E5E7EB',
                          background: wasteReason===r.value ? CONFIRM_BG.WASTE : '#FFFFFF',
                          color: wasteReason===r.value ? '#FFFFFF' : '#374151',
                        }}>{r.label}</button>
                    ))}
                  </div>
                </div>
              )}

              {/* Notes */}
              <div style={{ marginBottom:16 }}>
                <label style={{ fontSize:13, fontWeight:600, color:'#374151', display:'block', marginBottom:6 }}>
                  Notes <span style={{ color:'#9CA3AF', fontWeight:400 }}>(optional)</span>
                </label>
                <textarea
                  value={notes} onChange={e => setNotes(e.target.value)}
                  placeholder="Add notes about this call..."
                  rows={3} style={{
                    width:'100%', padding:'10px 14px',
                    border:'1.5px solid #E5E7EB', borderRadius:10,
                    fontSize:14, resize:'none', boxSizing:'border-box',
                    fontFamily:'inherit', color:'#374151', outline:'none',
                  }} />
              </div>

              {/* Error */}
              {modalError && (
                <div style={{
                  background:'#FEF2F2', border:'1px solid #FECACA',
                  borderRadius:10, padding:'12px 16px', marginBottom:16,
                  color:'#B91C1C', fontSize:13, fontWeight:500,
                }}>⚠️ {modalError}</div>
              )}

              <div style={{ height:8 }} />
            </div>{/* end scrollable body */}

            {/* ── Sticky footer — ALWAYS visible ── */}
            <div style={{
              flexShrink:0,
              padding:'16px 24px 24px',
              borderTop:'1px solid #F4F4F5',
              background:'#FFFFFF',
              display:'flex', gap:12,
            }}>
              <button type="button" onClick={closeModal} disabled={saving} style={{
                flex:1, padding:'14px', borderRadius:14,
                border:'1.5px solid #E5E7EB',
                background:'#FFFFFF', color:'#374151',
                fontSize:15, fontWeight:700,
                cursor: saving ? 'not-allowed' : 'pointer',
                opacity: saving ? 0.5 : 1,
                transition:'all 150ms', fontFamily:'inherit',
              }}>
                Cancel
              </button>
              <button type="button" onClick={confirmAction} disabled={saving}
                onMouseEnter={() => setConfirmHover(true)}
                onMouseLeave={() => setConfirmHover(false)} style={{
                  flex:1, padding:'14px', borderRadius:14, border:'none',
                  background: saving ? '#9CA3AF' : confirmHover ? CONFIRM_HV[modalAction] : CONFIRM_BG[modalAction],
                  color:'#FFFFFF', fontSize:15, fontWeight:800,
                  cursor: saving ? 'not-allowed' : 'pointer',
                  transition:'background 150ms',
                  boxShadow: saving ? 'none' : `0 4px 14px ${CONFIRM_BG[modalAction]}40`,
                  fontFamily:'inherit',
                }}>
                {saving ? '⏳ Saving...' : 'Confirm ✓'}
              </button>
            </div>

          </div>
        </div>
      )}
    </>
  )
}