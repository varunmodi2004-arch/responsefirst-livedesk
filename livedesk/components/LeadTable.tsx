'use client'

import { Lead } from '@/lib/types'
import ActionBadge from './ActionBadge'

const positionColors = [
  'bg-red-600',
  'bg-red-500',
  'bg-orange-500',
  'bg-orange-400',
  'bg-yellow-500',
  'bg-yellow-400',
]

interface Props {
  leads: Lead[]
  showScore: boolean
  onAction: (lead: Lead, action: string) => void
}

export default function LeadTable({ leads, showScore, onAction }: Props) {
  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200 shadow-sm">
      <table className="w-full text-sm bg-white">
        <thead>
          <tr className="bg-gray-50 border-b border-gray-200">
            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider w-12">
              #
            </th>
            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Action
            </th>
            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Name
            </th>
            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Phone
            </th>
            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider hidden lg:table-cell">
              Email
            </th>
            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider hidden md:table-cell">
              Location
            </th>
            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider hidden xl:table-cell">
              Reason
            </th>
            {showScore && (
              <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider w-16">
                Score
              </th>
            )}
            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>

        <tbody className="divide-y divide-gray-100">
          {leads.map((lead) => {
            const pos = (lead.position ?? 1) - 1
            const posColor = positionColors[pos] ?? 'bg-gray-600'

            const receivedTime = lead.created_at
              ? new Date(lead.created_at).toLocaleString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  hour: 'numeric',
                  minute: '2-digit',
                  hour12: true,
                })
              : '—'

            return (
              <tr key={lead.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3">
                  <div
                    className={`w-9 h-9 ${posColor} text-white rounded-lg flex items-center justify-center font-bold text-xs`}
                  >
                    #{lead.position}
                  </div>
                </td>

                <td className="px-4 py-3">
                  <div className="flex flex-col gap-1">
                    <ActionBadge action={lead.final_action} />
                    {lead.follow_up_due && (
                      <span className="text-xs px-1.5 py-0.5 rounded-full bg-purple-100 text-purple-700 border border-purple-200 font-semibold animate-pulse w-fit">
                        ⚡ Due
                      </span>
                    )}
                  </div>
                </td>

                <td className="px-4 py-3">
                  <div className="font-semibold text-gray-900">
                    {lead.full_name ?? '—'}
                  </div>
                  <div className="text-xs text-gray-400 mt-0.5">
                    {receivedTime}
                  </div>
                </td>

                <td className="px-4 py-3">
                  <a
                    href={`tel:${lead.phone ?? ''}`}
                    className="text-gray-700 hover:text-blue-600 font-medium transition-colors"
                  >
                    {lead.phone ?? '—'}
                  </a>
                </td>

                <td className="px-4 py-3 hidden lg:table-cell">
                  <span className="text-gray-500 truncate max-w-xs block">
                    {lead.email ?? '—'}
                  </span>
                </td>

                <td className="px-4 py-3 hidden md:table-cell">
                  <span className="text-gray-600 text-xs">
                    {lead.city ?? '—'}, {lead.state ?? ''}
                  </span>
                </td>

                <td className="px-4 py-3 hidden xl:table-cell max-w-xs">
                  <span className="text-gray-600 text-xs line-clamp-2">
                    {lead.reason_line ?? '—'}
                  </span>
                </td>

                {showScore && (
                  <td className="px-4 py-3 text-center">
                    <span className="font-bold text-gray-900 text-base">
                      {lead.score ?? '—'}
                    </span>
                  </td>
                )}

                <td className="px-4 py-3">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <button
                      type="button"
                      onClick={() => onAction(lead, 'BOOKED')}
                      className="text-xs px-2.5 py-1.5 bg-green-500 hover:bg-green-600 text-white rounded-lg font-semibold transition whitespace-nowrap"
                    >
                      ✅ Booked
                    </button>

                    <button
                      type="button"
                      onClick={() => onAction(lead, 'FOLLOW_UP')}
                      className="text-xs px-2.5 py-1.5 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-semibold transition whitespace-nowrap"
                    >
                      ⏳ Follow Up
                    </button>

                    <button
                      type="button"
                      onClick={() => onAction(lead, 'SCHEDULED')}
                      className="text-xs px-2.5 py-1.5 bg-purple-500 hover:bg-purple-600 text-white rounded-lg font-semibold transition whitespace-nowrap"
                    >
                      📅 Schedule
                    </button>

                    <button
                      type="button"
                      onClick={() => onAction(lead, 'WASTE')}
                      className="text-xs px-2.5 py-1.5 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg font-semibold transition whitespace-nowrap"
                    >
                      🗑️ Waste
                    </button>
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}