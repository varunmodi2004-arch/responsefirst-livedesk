export type RoomCounts = Record<string, number>
export type RoomType = 'MAIN' | 'WAITING' | 'SCHEDULED' | 'FIXED' | 'BLOCKED' | 'WASTE'

export type Lead = {
  id: string
  contractor_id?: string
  full_name?: string
  phone?: string
  email?: string
  address?: string
  city?: string
  state?: string
  zip?: string
  source?: string
  status?: string
  room?: string
  score?: number
  category?: string
  base_rank_score?: number
  final_action?: string
  final_active_queue_eligible?: boolean
  action_lane_priority?: number
  reason_line?: string
  recommended_action?: string
  action_due_at?: string
  follow_up_at?: string
  scheduled_at?: string
  booked_at?: string
  closed_at?: string
  hold_reason?: string
  watcher_status?: string
  watcher_reason?: string
  watcher_severity?: string
  notes?: string
  created_at?: string
  updated_at?: string
  position?: number
  dynamic_queue_rank?: number
  follow_up_due?: boolean
}