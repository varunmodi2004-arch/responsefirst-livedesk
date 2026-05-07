'use client'

import { RoomType, RoomCounts } from '@/lib/types'

// Add RoomCounts to lib/types.ts — we handle that below

interface RoomTabsProps {
  activeRoom: RoomType
  setActiveRoom: (room: RoomType) => void
  roomCounts?: Record<string, number>
}

const tabs: {
  id: RoomType
  label: string
  emoji: string
  activeClass: string
  countKey: string
}[] = [
  {
    id: 'MAIN',
    label: 'Main Leads',
    emoji: '🔥',
    activeClass: 'text-red-600 border-red-500 bg-red-50',
    countKey: 'MAIN',
  },
  {
    id: 'WAITING',
    label: 'Waiting',
    emoji: '⏳',
    activeClass: 'text-amber-600 border-amber-500 bg-amber-50',
    countKey: 'WAITING',
  },
  {
    id: 'SCHEDULED',
    label: 'Scheduled',
    emoji: '📅',
    activeClass: 'text-purple-600 border-purple-500 bg-purple-50',
    countKey: 'SCHEDULED',
  },
  {
    id: 'FIXED',
    label: 'Fixed / Booked',
    emoji: '✅',
    activeClass: 'text-green-600 border-green-500 bg-green-50',
    countKey: 'FIXED',
  },
  {
    id: 'BLOCKED',
    label: 'Blocked',
    emoji: '🚫',
    activeClass: 'text-gray-700 border-gray-500 bg-gray-100',
    countKey: 'BLOCKED',
  },
  {
    id: 'WASTE',
    label: 'Waste',
    emoji: '🗑️',
    activeClass: 'text-rose-600 border-rose-400 bg-rose-50',
    countKey: 'WASTE',
  },
]

export default function RoomTabs({
  activeRoom,
  setActiveRoom,
  roomCounts = {},
}: RoomTabsProps) {
  return (
    <div className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex overflow-x-auto">
          {tabs.map((tab) => {
            const isActive = activeRoom === tab.id
            const count = roomCounts[tab.countKey] ?? 0

            return (
              <button
                key={tab.id}
                onClick={() => setActiveRoom(tab.id)}
                className={`
                  flex items-center gap-2 px-4 sm:px-5 py-3.5
                  text-sm font-medium whitespace-nowrap
                  border-b-2 transition-all duration-150
                  ${isActive
                    ? tab.activeClass
                    : 'text-gray-500 border-transparent hover:text-gray-700 hover:bg-gray-50'
                  }
                `}
              >
                <span className="text-base">{tab.emoji}</span>
                <span>{tab.label}</span>

                {/* Live count badge */}
                {count > 0 && (
                  <span className={`
                    text-xs px-1.5 py-0.5 rounded-full font-bold min-w-[20px]
                    text-center leading-tight
                    ${isActive
                      ? 'bg-white/60 text-current'
                      : tab.id === 'MAIN'
                        ? 'bg-red-100 text-red-700'
                        : tab.id === 'WAITING'
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-gray-100 text-gray-600'
                    }
                  `}>
                    {count}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}