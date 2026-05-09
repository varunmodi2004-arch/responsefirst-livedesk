'use client'

import { useState } from 'react'
import { RoomType } from '@/lib/types'

interface TabConfig {
  id: RoomType
  label: string
  emoji: string
  countKey: string
  activeText: string
  activeBg: string
  activeBorder: string
  activeBadgeBg: string
}

const TABS: TabConfig[] = [
  {
    id: 'MAIN',
    label: 'Main Leads',
    emoji: '🔥',
    countKey: 'MAIN',
    activeText: '#DC2626',
    activeBg: '#FEF2F2',
    activeBorder: '#DC2626',
    activeBadgeBg: '#DC2626',
  },
  {
    id: 'WAITING',
    label: 'Waiting',
    emoji: '⏳',
    countKey: 'WAITING',
    activeText: '#D97706',
    activeBg: '#FFFBEB',
    activeBorder: '#D97706',
    activeBadgeBg: '#F59E0B',
  },
  {
    id: 'SCHEDULED',
    label: 'Scheduled',
    emoji: '📅',
    countKey: 'SCHEDULED',
    activeText: '#7C3AED',
    activeBg: '#F5F3FF',
    activeBorder: '#7C3AED',
    activeBadgeBg: '#7C3AED',
  },
  {
    id: 'FIXED',
    label: 'Fixed / Booked',
    emoji: '✅',
    countKey: 'FIXED',
    activeText: '#16A34A',
    activeBg: '#F0FDF4',
    activeBorder: '#16A34A',
    activeBadgeBg: '#16A34A',
  },
  {
    id: 'BLOCKED',
    label: 'Blocked',
    emoji: '🚫',
    countKey: 'BLOCKED',
    activeText: '#374151',
    activeBg: '#F9FAFB',
    activeBorder: '#374151',
    activeBadgeBg: '#6B7280',
  },
  {
    id: 'WASTE',
    label: 'Waste',
    emoji: '🗑️',
    countKey: 'WASTE',
    activeText: '#9F1239',
    activeBg: '#FFF1F2',
    activeBorder: '#E11D48',
    activeBadgeBg: '#E11D48',
  },
]

interface Props {
  activeRoom: RoomType
  setActiveRoom: (r: RoomType) => void
  roomCounts?: Record<string, number>
}

export default function RoomTabs({
  activeRoom,
  setActiveRoom,
  roomCounts = {},
}: Props) {
  const [hoveredTab, setHoveredTab] = useState<RoomType | null>(null)

  return (
    <>
      <style>{`
        .rf-tabs-scroll::-webkit-scrollbar {
          display: none;
        }
      `}</style>

      <div style={{
        background: '#FFFFFF',
        position: 'sticky',
        top: 64,
        zIndex: 40,
        borderBottom: '1px solid #E4E4E7',
      }}>
        <div
          className="rf-tabs-scroll"
          style={{
            maxWidth: 1280,
            margin: '0 auto',
            padding: '0 24px',
            display: 'flex',
            overflowX: 'auto',
            scrollbarWidth: 'none',
          }}
        >
          {TABS.map((tab) => {
            const isActive  = activeRoom === tab.id
            const isHovered = hoveredTab === tab.id && !isActive
            const count     = roomCounts[tab.countKey] ?? 0

            const tabBg = isActive
              ? tab.activeBg
              : isHovered
                ? '#F4F4F5'
                : 'transparent'

            const tabBorder = isActive
              ? tab.activeBorder
              : 'transparent'

            const labelColor = isActive
              ? tab.activeText
              : '#71717A'

            return (
              <button
                key={tab.id}
                onClick={() => setActiveRoom(tab.id)}
                onMouseEnter={() => setHoveredTab(tab.id)}
                onMouseLeave={() => setHoveredTab(null)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 7,
                  padding: '13px 18px',
                  background: tabBg,
                  border: 'none',
                  borderBottom: `2.5px solid ${tabBorder}`,
                  borderRadius: '4px 4px 0 0',
                  marginBottom: '-1px',
                  cursor: 'pointer',
                  transition: 'all 150ms ease',
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                  fontFamily: 'inherit',
                  outline: 'none',
                }}
              >
                {/* Emoji */}
                <span style={{
                  fontSize: 14,
                  lineHeight: 1,
                  userSelect: 'none',
                }}>
                  {tab.emoji}
                </span>

                {/* Label */}
                <span style={{
                  fontSize: 13,
                  fontWeight: isActive ? 700 : 500,
                  color: labelColor,
                  letterSpacing: '-0.2px',
                  lineHeight: 1,
                  transition: 'color 150ms ease',
                }}>
                  {tab.label}
                </span>

                {/* Count badge — only when count > 0 */}
                {count > 0 && (
                  <span style={{
                    minWidth: 20,
                    height: 18,
                    padding: '0 6px',
                    borderRadius: 100,
                    background: isActive ? tab.activeBadgeBg : '#E4E4E7',
                    color: isActive ? '#FFFFFF' : '#52525B',
                    fontSize: 11,
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    lineHeight: 1,
                    transition: 'all 150ms ease',
                    boxSizing: 'border-box',
                    userSelect: 'none',
                  }}>
                    {count}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>
    </>
  )
}