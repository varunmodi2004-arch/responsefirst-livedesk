'use client'

import { Lead } from '@/lib/types'
import ActionBadge from './ActionBadge'

interface Props {
  lead: Lead
  showScore: boolean
  onAction: (lead: Lead, action: string) => void
}

export default function LeadCard({ lead, showScore, onAction }: Props) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-10 h-10 rounded-lg bg-red-600 text-white flex items-center justify-center font-bold">
              #{lead.position}
            </div>

            <div>
              <h3 className="font-bold text-gray-900">
                {lead.full_name ?? 'Unknown'}
              </h3>
              <p className="text-sm text-gray-500">{lead.phone ?? '—'}</p>
            </div>
          </div>

          <ActionBadge action={lead.final_action} />

          <p className="text-sm text-gray-600 mt-3">
            {lead.reason_line ?? 'No reason line'}
          </p>
        </div>

        {showScore && (
          <div className="text-right">
            <div className="text-2xl font-bold">{lead.score ?? '—'}</div>
            <div className="text-xs text-gray-400">score</div>
          </div>
        )}
      </div>

      <div className="flex gap-2 flex-wrap mt-4">
        <button
          type="button"
          onClick={() => onAction(lead, 'BOOKED')}
          className="text-xs px-3 py-2 bg-green-500 text-white rounded-lg font-semibold"
        >
          ✅ Booked
        </button>

        <button
          type="button"
          onClick={() => onAction(lead, 'FOLLOW_UP')}
          className="text-xs px-3 py-2 bg-blue-500 text-white rounded-lg font-semibold"
        >
          ⏳ Follow Up
        </button>

        <button
          type="button"
          onClick={() => onAction(lead, 'SCHEDULED')}
          className="text-xs px-3 py-2 bg-purple-500 text-white rounded-lg font-semibold"
        >
          📅 Schedule
        </button>

        <button
          type="button"
          onClick={() => onAction(lead, 'WASTE')}
          className="text-xs px-3 py-2 bg-gray-200 text-gray-700 rounded-lg font-semibold"
        >
          🗑️ Waste
        </button>
      </div>
    </div>
  )
}