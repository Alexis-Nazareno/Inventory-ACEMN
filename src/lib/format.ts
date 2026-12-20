import { format, formatDistanceToNow } from 'date-fns'
import type { Timestamp } from 'firebase/firestore'
import { strings } from '../i18n/strings'

const pesoFormatter = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
  maximumFractionDigits: 2,
})

export function formatPeso(value: number) {
  return pesoFormatter.format(Number.isFinite(value) ? value : 0)
}

export function formatDate(value?: Timestamp) {
  if (!value) return '—'
  return format(value.toDate(), 'MMM d, yyyy')
}

export function formatRelative(value?: Timestamp) {
  if (!value) return strings.justNow
  return formatDistanceToNow(value.toDate(), { addSuffix: true })
}
