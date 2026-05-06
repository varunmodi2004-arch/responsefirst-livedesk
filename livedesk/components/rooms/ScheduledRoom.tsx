import RoomPlaceholder from './RoomPlaceholder'

export default function ScheduledRoom() {
  return (
    <RoomPlaceholder
      emoji="📅"
      title="Scheduled Room"
      description="Leads with a confirmed meeting or inspection date."
      details={[
        'Scheduled date and time',
        'Lead name, phone, address',
        'Mark as Fixed / Booked after meeting',
        'Move back to Main Leads if needed',
        'Edit or cancel scheduled time',
      ]}
      colorClass="bg-purple-50 border-purple-200 text-purple-800"
      nextPhase="Phase 8"
    />
  )
}