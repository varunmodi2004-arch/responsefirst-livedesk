interface Props {
  emoji: string
  title: string
  description: string
  details?: string[]
  colorClass: string
  nextPhase: string
}

export default function RoomPlaceholder({
  emoji,
  title,
  description,
  details,
  colorClass,
  nextPhase,
}: Props) {
  return (
    <div className="max-w-lg mx-auto text-center py-16 px-4">
      <div className="text-5xl mb-4">{emoji}</div>
      <h2 className="text-2xl font-bold text-gray-900 mb-2">{title}</h2>
      <p className="text-gray-500 mb-6 text-sm leading-relaxed">{description}</p>

      {details && details.length > 0 && (
        <div className={`rounded-xl border p-5 text-left mb-6 ${colorClass}`}>
          <p className="font-semibold text-sm mb-3">This room will show:</p>
          <ul className="space-y-2">
            {details.map((d, i) => (
              <li key={i} className="text-sm flex items-start gap-2">
                <span className="mt-0.5">→</span>
                <span>{d}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <span className="inline-block text-xs bg-gray-100 text-gray-500 px-3 py-1.5 rounded-full border border-gray-200">
        Full features coming in {nextPhase}
      </span>
    </div>
  )
}