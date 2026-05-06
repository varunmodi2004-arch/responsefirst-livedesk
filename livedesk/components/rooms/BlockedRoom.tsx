import RoomPlaceholder from './RoomPlaceholder'

export default function BlockedRoom() {
  return (
    <RoomPlaceholder
      emoji="🚫"
      title="Blocked / Hold Room"
      description="Leads that cannot be called yet — missing info, renter, PO Box, etc."
      details={[
        'Lead name and available contact info',
        'Hold reason from Watcher',
        'Missing data (phone, address, etc.)',
        'Unblock and move to Main Leads',
        'Edit lead info to fix issues',
      ]}
      colorClass="bg-gray-50 border-gray-200 text-gray-700"
      nextPhase="Phase 8"
    />
  )
}