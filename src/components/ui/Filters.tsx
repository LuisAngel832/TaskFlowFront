import type { ComponentProps, ReactNode } from 'react'
import { targetHeight } from './control'
import { Select } from './Select'

/** Barra superior de un `Panel`: pestañas a la izquierda y selectores a la derecha. */
export function FilterBar({ tabs, children }: Readonly<{ tabs: ReactNode; children: ReactNode }>) {
  return (
    <div className="flex flex-col gap-2 border-b border-line px-4 pt-1 pb-3 @4xl:flex-row @4xl:items-center @4xl:justify-between @4xl:px-5 @4xl:py-2">
      {tabs}
      <div className="grid grid-cols-2 gap-3 @md:flex">{children}</div>
    </div>
  )
}

interface FilterTabsProps<T extends string> {
  label: string
  options: readonly T[]
  labels: Record<T, string>
  counts?: Record<T, number>
  value: T
  onChange: (value: T) => void
}

export function FilterTabs<T extends string>({
  label,
  options,
  labels,
  counts,
  value,
  onChange,
}: Readonly<FilterTabsProps<T>>) {
  return (
    <fieldset
      aria-label={label}
      className="flex min-w-0 flex-wrap justify-between gap-x-2 @md:justify-start @md:gap-x-4 @4xl:gap-x-5"
    >
      {options.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={value === option}
          onClick={() => onChange(option)}
          className={`flex ${targetHeight} shrink-0 items-center gap-1.5 border-y-2 border-transparent text-muted -outline-offset-2 hover:text-ink aria-pressed:border-b-accent aria-pressed:font-medium aria-pressed:text-accent`}
        >
          {labels[option]}
          {counts && <span className="font-mono text-sm">{counts[option]}</span>}
        </button>
      ))}
    </fieldset>
  )
}

interface FilterSelectProps<T extends string>
  extends Omit<ComponentProps<typeof Select<T>>, 'icon' | 'quiet' | 'aria-label'> {
  label: string
}

export function FilterSelect<T extends string>({
  label,
  ...props
}: Readonly<FilterSelectProps<T>>) {
  return (
    <label className="flex min-w-0 flex-col gap-1 text-sm text-muted @md:flex-row @md:items-center @md:gap-2">
      {label}
      <Select {...props} />
    </label>
  )
}
