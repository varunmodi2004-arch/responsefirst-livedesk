interface Props {
  action?: string
  size?: 'sm' | 'md'
}

const config: Record<string, { label: string; classes: string; dot: string }> = {
  CALL_NOW: {
    label: 'CALL NOW',
    classes: 'bg-red-100 text-red-700 border border-red-200',
    dot: 'bg-red-500',
  },
  CALL_NEXT: {
    label: 'CALL NEXT',
    classes: 'bg-orange-100 text-orange-700 border border-orange-200',
    dot: 'bg-orange-500',
  },
  CALL_TODAY: {
    label: 'CALL TODAY',
    classes: 'bg-yellow-100 text-yellow-800 border border-yellow-200',
    dot: 'bg-yellow-500',
  },
  FOLLOW_UP: {
    label: 'FOLLOW UP',
    classes: 'bg-blue-100 text-blue-700 border border-blue-200',
    dot: 'bg-blue-400',
  },
}

export default function ActionBadge({ action, size = 'sm' }: Props) {
  const key = action ?? ''
  const cfg = config[key] ?? {
    label: key || '—',
    classes: 'bg-gray-100 text-gray-600 border border-gray-200',
    dot: 'bg-gray-400',
  }

  const textSize = size === 'md' ? 'text-sm' : 'text-xs'
  const padding = size === 'md' ? 'px-3 py-1' : 'px-2 py-0.5'

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-semibold whitespace-nowrap
        ${textSize} ${padding} ${cfg.classes}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${cfg.dot}`} />
      {cfg.label}
    </span>
  )
}