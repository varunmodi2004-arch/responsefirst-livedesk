'use client'

import { useState } from 'react'
import { useAuth } from './AuthProvider'

export default function Header() {
  const { user, signOut } = useAuth()
  const [hoverSignOut, setHoverSignOut] = useState(false)

  // ── Company name fallback chain ──────────────────────────
  const companyName: string =
    (user?.user_metadata?.company_name as string | undefined) ||
    (user?.email ? user.email.split('@')[0] : null) ||
    'My Company'

  // ── 2-letter initials from company name ──────────────────
  const initials: string =
    companyName
      .split(' ')
      .filter((w: string) => w.length > 0)
      .slice(0, 2)
      .map((w: string) => w[0].toUpperCase())
      .join('') || 'MC'

  const handleSignOut = async () => {
    await signOut()
    if (typeof window !== 'undefined') {
      window.location.href = '/login'
    }
  }

  return (
    <>
      <style>{`
        @keyframes pulse-live {
          0%, 100% { opacity: 1; transform: scale(1); }
          50%       { opacity: 0.4; transform: scale(0.8); }
        }
        .rf-header-email {
          display: flex;
        }
        .rf-header-company-name {
          display: block;
        }
        @media (max-width: 640px) {
          .rf-header-email {
            display: none !important;
          }
          .rf-header-company-name {
            display: none !important;
          }
        }
      `}</style>

      <header style={{
        height: 64,
        background: '#FFFFFF',
        borderBottom: '1px solid #E4E4E7',
        boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 24px',
        position: 'sticky',
        top: 0,
        zIndex: 50,
        boxSizing: 'border-box',
      }}>

        {/* ── LEFT SIDE ─────────────────────────────────── */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          minWidth: 0,
          flexShrink: 0,
        }}>

          {/* Element 1 — ResponseFirst logo + wordmark */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            flexShrink: 0,
          }}>
            <svg width="18" height="23" viewBox="0 0 28 36" fill="none">
              <path d="M16 0L0 20h12L8 36l20-24H16L20 0z" fill="#2563EB" />
            </svg>
            <span style={{
              fontWeight: 800,
              fontSize: 14,
              letterSpacing: '-0.3px',
              lineHeight: 1,
              whiteSpace: 'nowrap',
            }}>
              <span style={{ color: '#09090B' }}>RESPONSE</span>
              <span style={{ color: '#2563EB' }}>FIRST</span>
            </span>
          </div>

          {/* Element 2 — Divider */}
          <div style={{
            width: 1,
            height: 28,
            background: '#E4E4E7',
            margin: '0 14px',
            flexShrink: 0,
          }} />

          {/* Element 3 — Contractor company */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            minWidth: 0,
          }}>
            {/* Avatar square */}
            <div style={{
              width: 28,
              height: 28,
              borderRadius: 7,
              background: '#09090B',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 10,
              fontWeight: 800,
              color: '#FFFFFF',
              letterSpacing: '0.02em',
              flexShrink: 0,
              userSelect: 'none',
            }}>
              {initials}
            </div>

            {/* Company name — hidden below 640px */}
            <span
              className="rf-header-company-name"
              style={{
                fontSize: 14,
                fontWeight: 700,
                color: '#09090B',
                letterSpacing: '-0.2px',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                maxWidth: 200,
              }}
            >
              {companyName}
            </span>
          </div>
        </div>

        {/* ── RIGHT SIDE ────────────────────────────────── */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          flexShrink: 0,
        }}>

          {/* Element 1 — LIVE pill */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            background: '#F0FDF4',
            border: '1px solid #BBF7D0',
            borderRadius: 100,
            padding: '5px 10px',
            flexShrink: 0,
          }}>
            <div style={{
              width: 7,
              height: 7,
              borderRadius: '50%',
              background: '#16A34A',
              flexShrink: 0,
              animation: 'pulse-live 2s ease-in-out infinite',
            }} />
            <span style={{
              fontSize: 11,
              fontWeight: 700,
              color: '#16A34A',
              letterSpacing: '0.5px',
              lineHeight: 1,
              userSelect: 'none',
            }}>
              LIVE
            </span>
          </div>

          {/* Element 2 — Email pill — hidden below 640px */}
          {user?.email && (
            <div
              className="rf-header-email"
              style={{
                alignItems: 'center',
                background: '#F4F4F5',
                border: '1px solid #E4E4E7',
                borderRadius: 100,
                padding: '5px 12px',
                maxWidth: 160,
                overflow: 'hidden',
                flexShrink: 0,
              }}
            >
              <span style={{
                fontSize: 12,
                color: '#52525B',
                display: 'block',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}>
                {user.email}
              </span>
            </div>
          )}

          {/* Element 3 — Sign out button */}
          <button
            onClick={handleSignOut}
            onMouseEnter={() => setHoverSignOut(true)}
            onMouseLeave={() => setHoverSignOut(false)}
            style={{
              background: hoverSignOut ? '#FEF2F2' : 'transparent',
              border: `1.5px solid ${hoverSignOut ? '#FECACA' : '#E4E4E7'}`,
              borderRadius: 9,
              padding: '7px 14px',
              fontSize: 12,
              fontWeight: 600,
              color: hoverSignOut ? '#DC2626' : '#71717A',
              cursor: 'pointer',
              transition: 'all 150ms ease',
              fontFamily: 'inherit',
              whiteSpace: 'nowrap',
              flexShrink: 0,
            }}
          >
            Sign out →
          </button>
        </div>
      </header>
    </>
  )
}