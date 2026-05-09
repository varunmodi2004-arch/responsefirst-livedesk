'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

type Mode = 'login' | 'signup' | 'forgot'

const STATS = [
  { value: '#1',    label: 'Always know exactly who to call first' },
  { value: '~2s',   label: 'Live queue refresh rate during storm surge' },
  { value: '96.9%', label: 'Lead scoring accuracy across storm events' },
]

export default function LoginPage() {
  const [mode,        setMode]        = useState<Mode>('login')
  const [email,       setEmail]       = useState('')
  const [password,    setPassword]    = useState('')
  const [loading,     setLoading]     = useState(false)
  const [message,     setMessage]     = useState('')
  const [isError,     setIsError]     = useState(false)
  const [focused,     setFocused]     = useState<string | null>(null)
  const [hoverSubmit, setHoverSubmit] = useState(false)
  const router = useRouter()

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) router.push('/dashboard')
    })
  }, [router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')
    setIsError(false)

    // ── LOGIN ──────────────────────────────────────────────
    if (mode === 'login') {
      const { error } = await supabase.auth.signInWithPassword({
        email, password,
      })
      if (error) { setMessage(error.message); setIsError(true) }
      else router.push('/dashboard')

    // ── SIGNUP — no company name here, collected on onboarding
    } else if (mode === 'signup') {
      const { error } = await supabase.auth.signUp({ email, password })
      if (error) { setMessage(error.message); setIsError(true) }
      else {
        setMessage(
          'Account created! Check your email to confirm, then sign in.'
        )
        setIsError(false)
        setMode('login')
      }

    // ── FORGOT PASSWORD ────────────────────────────────────
    } else if (mode === 'forgot') {
      const origin =
        typeof window !== 'undefined' ? window.location.origin : ''
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${origin}/reset-password`,
      })
      if (error) { setMessage(error.message); setIsError(true) }
      else {
        setMessage(
          'Reset link sent! Check your inbox and click the link.'
        )
        setIsError(false)
      }
    }

    setLoading(false)
  }

  const switchMode = (next: Mode) => {
    setMode(next)
    setMessage('')
    setIsError(false)
    setPassword('')
  }

  const inputStyle = (name: string): React.CSSProperties => ({
    width: '100%',
    padding: '12px 14px',
    border: `1.5px solid ${focused === name ? '#09090B' : '#E4E4E7'}`,
    borderRadius: 10,
    fontSize: 14,
    color: '#09090B',
    background: '#fff',
    outline: 'none',
    boxShadow: 'none',
    transition: 'border-color 150ms ease',
    fontFamily: 'inherit',
    boxSizing: 'border-box' as const,
    lineHeight: 1.5,
    WebkitAppearance: 'none' as const,
  })

  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontSize: 13,
    fontWeight: 600,
    color: '#374151',
    marginBottom: 6,
    letterSpacing: '-0.1px',
  }

  const heading =
    mode === 'login'  ? 'Welcome back 👋'      :
    mode === 'signup' ? 'Create your account'  :
                        'Reset your password'

  const subtext =
    mode === 'login'  ? 'Sign in to your live lead board.'             :
    mode === 'signup' ? 'Quick setup — just email and password to start.' :
                        "Enter your email and we'll send a reset link."

  const btnLabel = loading ? 'Please wait...' :
    mode === 'login'  ? 'Sign In →'           :
    mode === 'signup' ? 'Create Account →'    :
                        'Send Reset Link →'

  return (
    <>
      <style>{`
        *, *::before, *::after { box-sizing: border-box; }

        .rf-left {
          display: none;
          width: 44%;
          min-width: 400px;
          flex-shrink: 0;
          background: #0C0C0C;
          padding: 56px 52px;
          flex-direction: column;
          justify-content: space-between;
          position: relative;
          overflow: hidden;
        }

        .rf-mobile-logo {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 36px;
        }

        @media (min-width: 768px) {
          .rf-left { display: flex; }
          .rf-mobile-logo { display: none; }
        }

        input:-webkit-autofill {
          -webkit-box-shadow: 0 0 0 30px white inset !important;
          -webkit-text-fill-color: #09090B !important;
        }
      `}</style>

      <div style={{
        minHeight: '100vh',
        display: 'flex',
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
        background: '#F8F7F4',
      }}>

        {/* ════════════ LEFT DARK PANEL ════════════ */}
        <div className="rf-left">

          {/* Grid texture */}
          <div style={{
            position: 'absolute', inset: 0, pointerEvents: 'none',
            backgroundImage: `
              linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px),
              linear-gradient(90deg,rgba(255,255,255,0.03) 1px,transparent 1px)
            `,
            backgroundSize: '40px 40px',
          }} />

          {/* Red glow */}
          <div style={{
            position: 'absolute', top: '-80px', right: '-80px',
            width: 320, height: 320, pointerEvents: 'none',
            background:
              'radial-gradient(circle,rgba(220,38,38,0.22) 0%,transparent 70%)',
            borderRadius: '50%',
          }} />

          {/* Top section */}
          <div style={{ position: 'relative', zIndex: 1 }}>

            {/* Red RF square — consistent branding */}
            <div style={{
              width: 44, height: 44,
              background: '#DC2626', borderRadius: 12,
              display: 'flex', alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800, fontSize: 15, color: '#fff',
              letterSpacing: '-0.5px', marginBottom: 44,
              flexShrink: 0,
            }}>
              RF
            </div>

            <div style={{
              fontSize: 10, fontWeight: 700,
              letterSpacing: '0.13em',
              color: 'rgba(255,255,255,0.28)',
              textTransform: 'uppercase' as const,
              marginBottom: 16,
            }}>
              Storm Lead Intelligence
            </div>

            <h1 style={{
              fontSize: 36, fontWeight: 800,
              color: '#FFFFFF', lineHeight: 1.1,
              letterSpacing: '-0.04em', margin: '0 0 16px',
            }}>
              Your leads.<br />
              Ranked. Live.<br />
              <span style={{ color: '#DC2626' }}>Always ready.</span>
            </h1>

            <p style={{
              fontSize: 15,
              color: 'rgba(255,255,255,0.38)',
              lineHeight: 1.65, margin: 0, maxWidth: 300,
            }}>
              Know exactly who to call first during storm surge.
            </p>
          </div>

          {/* Stats */}
          <div style={{
            position: 'relative', zIndex: 1,
            borderTop: '1px solid rgba(255,255,255,0.07)',
            paddingTop: 32,
            display: 'flex', flexDirection: 'column', gap: 24,
          }}>
            {STATS.map((s, i) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'flex-start', gap: 18,
              }}>
                <div style={{
                  fontSize: 22, fontWeight: 800, color: '#DC2626',
                  minWidth: 68, letterSpacing: '-0.03em',
                  lineHeight: 1.1, flexShrink: 0,
                }}>
                  {s.value}
                </div>
                <div style={{
                  fontSize: 13, color: 'rgba(255,255,255,0.36)',
                  lineHeight: 1.5, paddingTop: 3,
                }}>
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ════════════ RIGHT FORM PANEL ════════════ */}
        <div style={{
          flex: 1, display: 'flex',
          alignItems: 'center', justifyContent: 'center',
          padding: '48px 24px',
          background: '#FFFFFF', minHeight: '100vh',
        }}>
          <div style={{ width: '100%', maxWidth: 400 }}>

            {/* Mobile logo */}
            <div className="rf-mobile-logo">
              <div style={{
                width: 36, height: 36,
                background: '#DC2626', borderRadius: 9,
                display: 'flex', alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 800, fontSize: 13,
                color: '#fff', flexShrink: 0,
              }}>
                RF
              </div>
              <div>
                <div style={{
                  fontWeight: 800, fontSize: 15,
                  color: '#09090B', letterSpacing: '-0.3px',
                }}>
                  ResponseFirst Live Desk
                </div>
                <div style={{ fontSize: 11, color: '#A1A1AA', marginTop: 1 }}>
                  Know who to call first.
                </div>
              </div>
            </div>

            {/* Heading */}
            <div style={{ marginBottom: 32 }}>
              <h2 style={{
                fontSize: 26, fontWeight: 800, color: '#09090B',
                letterSpacing: '-0.04em', margin: '0 0 8px',
                lineHeight: 1.2,
              }}>
                {heading}
              </h2>
              <p style={{
                fontSize: 14, color: '#71717A',
                margin: 0, lineHeight: 1.55,
              }}>
                {subtext}
              </p>
            </div>

            {/* Form */}
            <form
              onSubmit={handleSubmit}
              style={{ display: 'flex', flexDirection: 'column', gap: 16 }}
            >

              {/* Email */}
              <div>
                <label style={labelStyle}>Email address</label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  required
                  autoComplete="email"
                  inputMode="email"
                  onFocus={() => setFocused('email')}
                  onBlur={() => setFocused(null)}
                  style={inputStyle('email')}
                />
              </div>

              {/* Password — login + signup only */}
              {mode !== 'forgot' && (
                <div>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 6,
                  }}>
                    <label style={{ ...labelStyle, marginBottom: 0 }}>
                      Password
                    </label>
                    {mode === 'login' && (
                      <button
                        type="button"
                        onClick={() => switchMode('forgot')}
                        style={{
                          background: 'none', border: 'none',
                          fontSize: 12, color: '#71717A',
                          cursor: 'pointer', padding: 0,
                          fontFamily: 'inherit',
                          textDecoration: 'underline',
                          textUnderlineOffset: '2px',
                          transition: 'color 150ms',
                        }}
                        onMouseEnter={e =>
                          (e.currentTarget.style.color = '#DC2626')
                        }
                        onMouseLeave={e =>
                          (e.currentTarget.style.color = '#71717A')
                        }
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <input
                    type="password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder={
                      mode === 'signup' ? 'Min. 6 characters' : '••••••••'
                    }
                    required
                    minLength={6}
                    autoComplete={
                      mode === 'signup' ? 'new-password' : 'current-password'
                    }
                    onFocus={() => setFocused('password')}
                    onBlur={() => setFocused(null)}
                    style={inputStyle('password')}
                  />
                </div>
              )}

              {/* Message */}
              {message && (
                <div style={{
                  padding: '12px 14px', borderRadius: 10,
                  fontSize: 13, fontWeight: 500, lineHeight: 1.5,
                  background: isError ? '#FEF2F2' : '#F0FDF4',
                  color:      isError ? '#B91C1C' : '#15803D',
                  border: `1px solid ${isError ? '#FECACA' : '#BBF7D0'}`,
                }}>
                  {message}
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                onMouseEnter={() => { if (!loading) setHoverSubmit(true) }}
                onMouseLeave={() => setHoverSubmit(false)}
                style={{
                  width: '100%', padding: '14px',
                  borderRadius: 12, border: 'none',
                  background: loading
                    ? '#D4D4D8'
                    : hoverSubmit ? '#DC2626' : '#09090B',
                  color: '#FFFFFF',
                  fontSize: 14, fontWeight: 700,
                  letterSpacing: '-0.01em',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  transition: 'background 150ms ease',
                  fontFamily: 'inherit', marginTop: 4,
                }}
              >
                {btnLabel}
              </button>
            </form>

            {/* Switch links */}
            <div style={{ marginTop: 24, textAlign: 'center' }}>
              {mode === 'login' && (
                <p style={{ fontSize: 14, color: '#71717A', margin: 0 }}>
                  Don't have an account?{' '}
                  <button
                    onClick={() => switchMode('signup')}
                    style={switchBtn}
                  >
                    Create one
                  </button>
                </p>
              )}
              {mode === 'signup' && (
                <p style={{ fontSize: 14, color: '#71717A', margin: 0 }}>
                  Already have an account?{' '}
                  <button
                    onClick={() => switchMode('login')}
                    style={switchBtn}
                  >
                    Sign in
                  </button>
                </p>
              )}
              {mode === 'forgot' && (
                <p style={{ fontSize: 14, color: '#71717A', margin: 0 }}>
                  Remember your password?{' '}
                  <button
                    onClick={() => switchMode('login')}
                    style={switchBtn}
                  >
                    Back to sign in
                  </button>
                </p>
              )}
            </div>

            <p style={{
              textAlign: 'center', fontSize: 11,
              color: '#A1A1AA', marginTop: 32,
            }}>
              ResponseFirst Live Desk · Secure login
            </p>
          </div>
        </div>
      </div>
    </>
  )
}

const switchBtn: React.CSSProperties = {
  background: 'none', border: 'none',
  color: '#09090B', fontWeight: 600,
  fontSize: 14, cursor: 'pointer',
  padding: 0, fontFamily: 'inherit',
  textDecoration: 'underline',
  textUnderlineOffset: '3px',
  transition: 'color 150ms ease',
}