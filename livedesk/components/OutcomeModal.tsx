'use client'

import { Lead } from '@/lib/types'

export type OutcomeAction = 'BOOKED' | 'FOLLOW_UP' | 'SCHEDULED' | 'WASTE'

interface Props {
  lead: Lead
  action: OutcomeAction
  onClose: () => void
  onSuccess: () => void
}

export default function OutcomeModal({ lead, action, onClose }: Props) {
  return (
    <div className="fixed inset-0 z-[9999] bg-black/60 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
        <h2 className="text-xl font-bold text-gray-900 mb-2">
          Action: {action}
        </h2>

        <p className="text-gray-600 mb-6">
          Lead: {lead.full_name}
        </p>

        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 border border-gray-300 rounded-xl py-2"
          >
            Cancel
          </button>

          <button
            onClick={onClose}
            className="flex-1 bg-gray-900 text-white rounded-xl py-2"
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  )
}