'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Lead } from '@/lib/types'

type OutcomeAction = 'BOOKED' | 'FOLLOW_UP' | 'SCHEDULED' | 'WASTE'

export default function MainLeads() {
  const [leads, setLeads] = useState<Lead[]>([])
  const [modalLead, setModalLead] = useState<Lead | null>(null)
  const [modalAction, setModalAction] = useState<OutcomeAction | null>(null)

  useEffect(() => {
    fetchLeads()
  }, [])

  const fetchLeads = async () => {
    const { data, error } = await supabase
      .from('v_active_queue')
      .select('*')
      .order('position', { ascending: true })

    if (error) alert(error.message)
    else setLeads(data || [])
  }

  const openModal = (lead: Lead, action: OutcomeAction) => {
    setModalLead(lead)
    setModalAction(action)
  }

  const closeModal = () => {
    setModalLead(null)
    setModalAction(null)
  }

  const confirmAction = async () => {
    if (!modalLead || !modalAction) return

    const updates: Record<string, unknown> = {
      final_active_queue_eligible: false,
      updated_at: new Date().toISOString(),
    }

    if (modalAction === 'BOOKED') {
      updates.status = 'BOOKED'
      updates.room = 'FIXED'
      updates.booked_at = new Date().toISOString()
    }

    if (modalAction === 'FOLLOW_UP') {
      updates.status = 'WAITING_FOLLOW_UP'
      updates.room = 'WAITING'
      updates.follow_up_at = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString()
    }

    if (modalAction === 'SCHEDULED') {
      updates.status = 'SCHEDULED'
      updates.room = 'SCHEDULED'
      updates.scheduled_at = new Date().toISOString()
    }

    if (modalAction === 'WASTE') {
      updates.status = 'WASTE'
      updates.room = 'WASTE'
      updates.closed_at = new Date().toISOString()
    }

    const { error } = await supabase
      .from('leads')
      .update(updates)
      .eq('id', modalLead.id)

    if (error) {
      alert(error.message)
      return
    }

    closeModal()
    fetchLeads()
  }

  return (
    <div>
      <h2 className="text-xl font-bold text-gray-900 mb-4">🔥 Main Leads</h2>

      <div className="space-y-3">
        {leads.map((lead) => (
          <div key={lead.id} className="bg-white border rounded-xl p-4 shadow-sm">
            <div className="flex justify-between gap-4">
              <div>
                <p className="font-bold text-gray-900">
                  #{lead.position} — {lead.full_name}
                </p>
                <p className="text-sm text-gray-500">{lead.phone}</p>
                <p className="text-sm text-gray-500">{lead.final_action}</p>
              </div>

              <div className="font-bold text-xl">{lead.score}</div>
            </div>

            <div className="flex gap-2 flex-wrap mt-4">
              <button
                type="button"
                onClick={() => openModal(lead, 'BOOKED')}
                className="px-3 py-2 bg-green-500 text-white rounded-lg font-semibold"
              >
                ✅ Booked
              </button>

              <button
                type="button"
                onClick={() => openModal(lead, 'FOLLOW_UP')}
                className="px-3 py-2 bg-blue-500 text-white rounded-lg font-semibold"
              >
                ⏳ Follow Up
              </button>

              <button
                type="button"
                onClick={() => openModal(lead, 'SCHEDULED')}
                className="px-3 py-2 bg-purple-500 text-white rounded-lg font-semibold"
              >
                📅 Schedule
              </button>

              <button
                type="button"
                onClick={() => openModal(lead, 'WASTE')}
                className="px-3 py-2 bg-gray-200 text-gray-700 rounded-lg font-semibold"
              >
                🗑️ Waste
              </button>
            </div>
          </div>
        ))}
      </div>

      {modalLead && modalAction && (
        <div className="fixed inset-0 z-[999999] bg-black/70 flex items-center justify-center p-4">
          <div className="bg-white text-black rounded-2xl p-6 w-full max-w-md">
            <h2 className="text-2xl font-bold mb-2">{modalAction}</h2>

            <p className="mb-6">
              Lead: <b>{modalLead.full_name}</b>
            </p>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={closeModal}
                className="flex-1 border rounded-xl py-3 font-semibold"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={confirmAction}
                className="flex-1 bg-black text-white rounded-xl py-3 font-semibold"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
