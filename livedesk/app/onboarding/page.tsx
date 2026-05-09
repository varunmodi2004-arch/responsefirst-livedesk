'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

// ── US State → Timezone auto-suggest ──────────────────────────
const STATE_TZ: Record<string, string> = {
  // Central Time
  TX:'America/Chicago', OK:'America/Chicago', KS:'America/Chicago',
  NE:'America/Chicago', SD:'America/Chicago', ND:'America/Chicago',
  MN:'America/Chicago', IA:'America/Chicago', MO:'America/Chicago',
  AR:'America/Chicago', LA:'America/Chicago', WI:'America/Chicago',
  IL:'America/Chicago', TN:'America/Chicago', MS:'America/Chicago',
  AL:'America/Chicago',
  // Eastern Time
  NY:'America/New_York', FL:'America/New_York', GA:'America/New_York',
  NC:'America/New_York', SC:'America/New_York', VA:'America/New_York',
  WV:'America/New_York', MD:'America/New_York', DE:'America/New_York',
  NJ:'America/New_York', CT:'America/New_York', RI:'America/New_York',
  MA:'America/New_York', VT:'America/New_York', NH:'America/New_York',
  ME:'America/New_York', OH:'America/New_York', MI:'America/New_York',
  IN:'America/New_York', KY:'America/New_York', PA:'America/New_York',
  // Mountain Time
  CO:'America/Denver', WY:'America/Denver', MT:'America/Denver',
  NM:'America/Denver', UT:'America/Denver', ID:'America/Denver',
  // Arizona (no DST)
  AZ:'America/Phoenix',
  // Pacific Time
  CA:'America/Los_Angeles', OR:'America/Los_Angeles',
  WA:'America/Los_Angeles', NV:'America/Los_Angeles',
  // Alaska & Hawaii
  AK:'America/Anchorage', HI:'Pacific/Honolulu',
}

const TIMEZONES = [
  { value: 'America/Chicago',     label: 'Central Time (CT)' },
  { value: 'America/New_York',    label: 'Eastern Time (ET)' },
  { value: 'America/Denver',      label: 'Mountain Time (MT)' },
  { value: 'America/Phoenix',     label: 'Arizona — No DST' },
  { value: 'America/Los_Angeles', label: 'Pacific Time (PT)' },
  { value: 'America/Anchorage',   label: 'Alaska (AKT)' },
  { value: 'Pacific/Honolulu',    label: 'Hawaii (HST)' },
]

export default function OnboardingPage() {
  const [company,  setCompany]  = useState('')
  const [city,     setCity]     = useState('')
  const [state,    setState]    = useState('')
  const [timezone, setTimezone] = useState('America/Chicago')
  const [loading,  setLoading]  = useState(false)
  const [message,  setMessage]  = useState('')
  const [focused,  setFocused]  = useState<string | null>(null)
  const [hover,    setHover]    = useState(false)
  const router = useRouter()

  // Guard: redirect if not logged in or already onboarded
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        router.push('/login')
        return
      }
      if (session.user?.user_metadata?.onboarding_complete) {
        router.push('/dashboard')
      }
    })
  }, [router])

  // Auto-suggest timezone when state changes
  const handleStateChange = (val: string) => {
    const upper = val.toUpperCase().slice(0, 2)
    setState(upper)
    const suggested = STATE_TZ[upper]
    if (suggested) setTimezone(suggested)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!company.trim()) {
      setMessage('Please enter your company name.')
      return
    }
    if (!city.trim() || !state.trim()) {
      setMessage('Please enter your city and state.')
      return
    }

    setLoading(true)
    setMessage('')

    const { error } = await supabase.auth.updateUser({
      data: {
        company_name:        company.trim(),
        city:                city.trim(),
        state:               state.trim().toUpperCase(),
        timezone:            timezone,
        onboarding_complete: true,
      },
    })

    if (error) {
      setMessage(error.message)
      setLoading(false)
    } else {
      router.push('/dashboard')
    }
  }

  const inputStyle = (name: string): React.CSSProperties => ({
    width: '100%',
    padding: '12px 14px',
    border: `1.5px solid ${focused === name ? '#09090B' : '#E4E4E7'}`,
    borderRadius: 10,
    fontSize: 14,
    color: '#09090B',
    background: '#FFFFFF',
    outline: 'none',
    transition: 'border-color 150ms ease',
    fontFamily: 'inherit',
    boxSizing: 'border-box' as const,
    lineHeight: 1.5,
    WebkitAppearance: 'none' as const,
  })

  const selectStyle = (name: string): React.CSSProperties => ({
    ...inputStyle(name),
    cursor: 'pointer',
    appearance: 'none' as const,
    WebkitAppearance: 'none' as const,
    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%2371717A' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E")`,
    backgroundRepeat: 'no-repeat',
    backgroundPosition: 'right 14px center',
    paddingRight: '36px',
  })

  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontSize: 13,
    fontWeight: 600,
    color: '#374151',
    marginBottom: 6,
    letterSpacing: '-0.1px',
  }

  return (
    <>
      <style>{`
        *, *::before, *::after { box-sizing: border-box; }
        input:-webkit-autofill {
          -webkit-box-shadow: 0 0 0 30px white inset !important;
          -webkit-text-fill-color: #09090B !important;
        }
      `}</style>

      <div style={{
        minHeight: '100vh',
        background: '#F8F7F4',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '32px 20px',
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
      }}>
        <div style={{
          width: '100%',
          maxWidth: 480,
          background: '#FFFFFF',
          border: '1px solid #E4E4E7',
          borderRadius: 16,
          padding: '40px 36px',
          boxShadow: '0 4px 24px rgba(0,0,0,0.06)',
        }}>

          {/* ── Logo — red RF square matching login page ── */}
          <div style={{
            display: 'flex', alignItems: 'center',
            gap: 10, marginBottom: 32,
          }}>
            <div style={{
              width: 40, height: 40,
              background: '#DC2626', borderRadius: 10,
              display: 'flex', alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800, fontSize: 14,
              color: '#FFFFFF', letterSpacing: '-0.5px',
              flexShrink: 0,
            }}>
              RF
            </div>
            <div>
              <div style={{
                fontWeight: 800, fontSize: 15,
                color: '#09090B', letterSpacing: '-0.3px',
                lineHeight: 1.2,
              }}>
                ResponseFirst Live Desk
              </div>
              <div style={{
                fontSize: 10, color: '#A1A1AA',
                letterSpacing: '0.8px', marginTop: 2,
                textTransform: 'uppercase' as const,
              }}>
                Account Setup
              </div>
            </div>
          </div>

          {/* ── Progress ── */}
          <div style={{
            display: 'flex', alignItems: 'center',
            gap: 8, marginBottom: 20,
          }}>
            <div style={{
              width: 24, height: 24,
              background: '#DC2626', borderRadius: '50%',
              display: 'flex', alignItems: 'center',
              justifyContent: 'center',
              fontSize: 11, fontWeight: 800, color: '#fff',
            }}>
              1
            </div>
            <div style={{
              fontSize: 12, fontWeight: 600,
              color: '#DC2626', letterSpacing: '0.3px',
            }}>
              Step 1 of 1
            </div>
          </div>

          {/* ── Heading ── */}
          <h2 style={{
            fontSize: 22, fontWeight: 800,
            color: '#09090B', margin: '0 0 6px',
            letterSpacing: '-0.04em', lineHeight: 1.2,
          }}>
            Set up your desk
          </h2>
          <p style={{
            fontSize: 14, color: '#71717A',
            margin: '0 0 28px', lineHeight: 1.55,
          }}>
            Takes 60 seconds. You can update this anytime in settings.
          </p>

          {/* ── Divider ── */}
          <div style={{
            height: 1, background: '#F4F4F5', marginBottom: 24,
          }} />

          {/* ── Form ── */}
          <form
            onSubmit={handleSubmit}
            style={{ display: 'flex', flexDirection: 'column', gap: 18 }}
          >

            {/* Company Name */}
            <div>
              <label style={labelStyle}>Company name</label>
              <input
                type="text"
                value={company}
                onChange={e => setCompany(e.target.value)}
                placeholder="e.g. UMIP Inc."
                required
                autoComplete="organization"
                onFocus={() => setFocused('company')}
                onBlur={() => setFocused(null)}
                style={inputStyle('company')}
              />
            </div>

            {/* City + State — side by side */}
            <div style={{ display: 'flex', gap: 12 }}>
              <div style={{ flex: 1 }}>
                <label style={labelStyle}>City</label>
                <input
                  type="text"
                  value={city}
                  onChange={e => setCity(e.target.value)}
                  placeholder="Dallas"
                  required
                  autoComplete="address-level2"
                  onFocus={() => setFocused('city')}
                  onBlur={() => setFocused(null)}
                  style={inputStyle('city')}
                />
              </div>
              <div style={{ width: 90 }}>
                <label style={labelStyle}>State</label>
                <input
                  type="text"
                  value={state}
                  onChange={e => handleStateChange(e.target.value)}
                  placeholder="TX"
                  required
                  maxLength={2}
                  autoComplete="address-level1"
                  onFocus={() => setFocused('state')}
                  onBlur={() => setFocused(null)}
                  style={{
                    ...inputStyle('state'),
                    textTransform: 'uppercase' as const,
                    textAlign: 'center',
                    letterSpacing: '1px',
                    fontWeight: 700,
                  }}
                />
              </div>
            </div>

            {/* Timezone */}
            <div>
              <label style={labelStyle}>
                Timezone
                {state && STATE_TZ[state] && (
                  <span style={{
                    marginLeft: 8, fontSize: 11,
                    color: '#DC2626', fontWeight: 600,
                  }}>
                    ✓ Auto-detected from {state}
                  </span>
                )}
              </label>
              <select
                value={timezone}
                onChange={e => setTimezone(e.target.value)}
                required
                onFocus={() => setFocused('timezone')}
                onBlur={() => setFocused(null)}
                style={selectStyle('timezone')}
              >
                {TIMEZONES.map(tz => (
                  <option key={tz.value} value={tz.value}>
                    {tz.label}
                  </option>
                ))}
              </select>
              <p style={{
                fontSize: 11, color: '#A1A1AA',
                margin: '6px 0 0', lineHeight: 1.4,
              }}>
                All lead timestamps will display in this timezone.
                You can change this later in Settings.
              </p>
            </div>

            {/* Error message */}
            {message && (
              <div style={{
                padding: '12px 14px', borderRadius: 10,
                fontSize: 13, fontWeight: 500, lineHeight: 1.5,
                background: '#FEF2F2', color: '#B91C1C',
                border: '1px solid #FECACA',
              }}>
                {message}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              onMouseEnter={() => { if (!loading) setHover(true) }}
              onMouseLeave={() => setHover(false)}
              style={{
                width: '100%', padding: '14px',
                borderRadius: 12, border: 'none',
                background: loading
                  ? '#D4D4D8'
                  : hover ? '#DC2626' : '#09090B',
                color: '#FFFFFF',
                fontSize: 14, fontWeight: 700,
                cursor: loading ? 'not-allowed' : 'pointer',
                transition: 'background 150ms ease',
                fontFamily: 'inherit', marginTop: 4,
                letterSpacing: '-0.01em',
              }}
            >
              {loading ? 'Setting up...' : 'Complete Setup →'}
            </button>
          </form>

          {/* Bottom note */}
          <p style={{
            textAlign: 'center', fontSize: 11,
            color: '#A1A1AA', marginTop: 24,
          }}>
            ResponseFirst · Your data is private and secure
          </p>
        </div>
      </div>
    </>
  )
}