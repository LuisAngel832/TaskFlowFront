/** La API trabaja con fechas locales sin zona horaria; aquí nunca se convierten a UTC. */

const pad = (value: number) => String(value).padStart(2, '0')

export function toDateInput(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/** Separa `2026-02-01T10:00[:ss]` en los valores de los campos de fecha y hora. */
export function splitApiDate(value: string): { date: string; time: string } {
  const [date = '', time = ''] = value.split('T')
  return { date, time: time.slice(0, 5) }
}

export const toCreateDueDate = (date: string, time: string) => `${date}T${time}:00`
export const toUpdateDueDate = (date: string, time: string) => `${date} ${time}:00`

/** Días de calendario que faltan, sin contar las horas ni los cambios de horario. */
function daysUntil(date: Date, now: Date): number {
  const day = (value: Date) => Date.UTC(value.getFullYear(), value.getMonth(), value.getDate())
  return Math.round((day(date) - day(now)) / 86_400_000)
}

/** Durante la próxima semana dice cuánto falta; antes y después, la fecha. */
export function formatDueDate(value: string, now = new Date()): string {
  const days = daysUntil(new Date(value), now)
  if (days === 0) return 'Hoy'
  if (days === 1) return 'Mañana'
  return days > 1 && days <= 7 ? `En ${days} días` : formatShortDate(value, now)
}

export function formatShortDate(value: string, now = new Date()): string {
  const date = new Date(value)
  return new Intl.DateTimeFormat('es', {
    day: 'numeric',
    month: 'short',
    ...(date.getFullYear() === now.getFullYear() ? {} : { year: 'numeric' }),
  }).format(date)
}

export function formatDate(value: string): string {
  return new Intl.DateTimeFormat('es', { dateStyle: 'medium' }).format(new Date(value))
}

export function formatDueDateLong(value: string): string {
  return new Intl.DateTimeFormat('es', { dateStyle: 'long', timeStyle: 'short' }).format(
    new Date(value),
  )
}
