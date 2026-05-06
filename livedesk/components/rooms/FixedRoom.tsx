import RoomPlaceholder from './RoomPlaceholder'

export default function FixedRoom() {
  return (
    <RoomPlaceholder
      emoji="✅"
      title="Fixed / Booked Room"
      description="Leads that have been successfully booked or contracted."
      details={[
        'Lead name, phone, address',
        'Date and time booked',
        'Original reason line',
        'Notes from the call',
        'Win! These are your closed deals.',
      ]}
      colorClass="bg-green-50 border-green-200 text-green-800"
      nextPhase="Phase 8"
    />
  )
}