import RoomPlaceholder from './RoomPlaceholder'

export default function WaitingRoom() {
  return (
    <RoomPlaceholder
      emoji="⏳"
      title="Waiting Room"
      description="Leads waiting for follow-up callbacks appear here."
      details={[
        'No answer — return in 30 minutes',
        'Left voicemail — return in 2 hours',
        'Follow up tomorrow or custom time',
        'Follow-up Due badge when timer expires',
        'Move back to Main Leads when ready',
      ]}
      colorClass="bg-amber-50 border-amber-200 text-amber-800"
      nextPhase="Phase 8"
    />
  )
}