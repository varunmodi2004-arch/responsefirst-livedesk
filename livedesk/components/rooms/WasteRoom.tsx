import RoomPlaceholder from './RoomPlaceholder'

export default function WasteRoom() {
  return (
    <RoomPlaceholder
      emoji="🗑️"
      title="Waste / Closed Room"
      description="Bad leads, wrong numbers, not interested, duplicates."
      details={[
        'Lead name and close reason',
        'Date closed',
        'Bad lead / wrong number / not qualified',
        'Duplicate detection',
        'Notes from contractor',
      ]}
      colorClass="bg-rose-50 border-rose-200 text-rose-800"
      nextPhase="Phase 8"
    />
  )
}