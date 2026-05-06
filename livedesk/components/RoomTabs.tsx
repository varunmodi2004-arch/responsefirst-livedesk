'use client'

import { RoomType } from '@/lib/types'

interface RoomTabsProps {
  activeRoom: RoomType
  setActiveRoom: (room: RoomType) => void
}

const tabs: {
  id: RoomType
  label: string
  emoji: string
  activeClass: string
}[] = [
  {
    id: 'MAIN',
    label: 'Main Leads',
    emoji: '🔥',
    activeClass: 'text-red-600 border-red-500 bg-red-50',
  },
  {
    id: 'WAITING',
    label: 'Waiting Room',
    emoji: '⏳',
    activeClass: 'text-amber-600 border-amber-500 bg-amber-50',
  },
  {
    id: 'SCHEDULED',
    label: 'Scheduled',
    emoji: '📅',
    activeClass: 'text-purple-600 border-purple-500 bg-purple-50',
  },
  {
    id: 'FIXED',
    label: 'Fixed / Booked',
    emoji: '✅',
    activeClass: 'text-green-600 border-green-500 bg-green-50',
  },
  {
    id: 'BLOCKED',
    label: 'Blocked / Hold',
    emoji: '🚫',
    activeClass: 'text-gray-700 border-gray-500 bg-gray-100',
  },
  {
    id: 'WASTE',
    label: 'Waste / Closed',
    emoji: '🗑️',
    activeClass: 'text-rose-600 border-rose-400 bg-rose-50',
  },
]

export default function RoomTabs({ activeRoom, setActiveRoom }: RoomTabsProps) {
  return (
    <div className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex overflow-x-auto">
          {tabs.map((tab) => {
            const isActive = activeRoom === tab.id
            return (
              <button
                key={tab.id}
                onClick={() => setActiveRoom(tab.id)}
                className={`
                  flex items-center gap-2 px-4 sm:px-5 py-3.5
                  text-sm font-medium whitespace-nowrap
                  border-b-2 transition-all duration-150
                  ${
                    isActive
                      ? tab.activeClass
                      : 'text-gray-500 border-transparent hover:text-gray-700 hover:bg-gray-50'
                  }
                `}
              >
                <span className="text-base">{tab.emoji}</span>
                <span>{tab.label}</span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}