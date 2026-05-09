// ── Timezone utilities for ResponseFirst Live Desk ──────────
// All times are stored as UTC in Supabase.
// These functions convert to the contractor's local timezone
// using the value saved during onboarding.

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function getContractorTimezone(user: any): string {
  return (user?.user_metadata?.timezone as string | undefined)
    || 'America/Chicago'
}

export function formatInTimezone(
  iso: string | undefined,
  tz: string
): string {
  if (!iso) return '—'
  return new Date(iso).toLocaleString('en-US', {
    timeZone:  tz,
    month:     'short',
    day:       'numeric',
    hour:      'numeric',
    minute:    '2-digit',
    hour12:    true,
  })
}

export function formatTimeOnly(date: Date, tz: string): string {
  return date.toLocaleTimeString('en-US', {
    timeZone: tz,
    hour:     'numeric',
    minute:   '2-digit',
    second:   '2-digit',
    hour12:   true,
  })
}