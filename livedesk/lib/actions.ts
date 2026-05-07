import { supabase } from './supabase'

// ── Move any lead back to Main Leads queue ──
export async function moveLeadToMain(
  leadId: string,
  previousStatus: string | undefined,
  previousRoom: string | undefined
) {
  const { error } = await supabase
    .from('leads')
    .update({
      room: 'MAIN',
      status: 'ACTIVE_QUEUE',
      final_active_queue_eligible: true,
      follow_up_at: null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', leadId)

  if (!error) {
    await supabase.from('lead_activity').insert({
      lead_id: leadId,
      action: 'MOVED_TO_MAIN',
      previous_status: previousStatus ?? null,
      new_status: 'ACTIVE_QUEUE',
      previous_room: previousRoom ?? null,
      new_room: 'MAIN',
    })
  }

  return { error }
}

// ── Mark a lead as Booked from any room ──
export async function markLeadAsBooked(
  leadId: string,
  previousStatus: string | undefined,
  previousRoom: string | undefined,
  notes?: string
) {
  const { error } = await supabase
    .from('leads')
    .update({
      room: 'FIXED',
      status: 'BOOKED',
      final_active_queue_eligible: false,
      booked_at: new Date().toISOString(),
      notes: notes ?? null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', leadId)

  if (!error) {
    await supabase.from('lead_activity').insert({
      lead_id: leadId,
      action: 'BOOKED',
      previous_status: previousStatus ?? null,
      new_status: 'BOOKED',
      previous_room: previousRoom ?? null,
      new_room: 'FIXED',
      notes: notes ?? null,
    })
  }

  return { error }
}