import { ChevronDown } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'
import { controlBase, controlBox, controlHeight } from './control'

interface SelectProps<T extends string> extends Omit<ComponentProps<'select'>, 'children'> {
  options: readonly T[]
  labels: Record<T, string>
  icon?: ReactNode
  /** Sin caja en reposo: para repetirlo en cada fila de una lista. */
  quiet?: boolean
}

/** Espacio inicial: deja sitio al icono, que sin caja va más pegado al borde. */
function startPadding(quiet: boolean, hasIcon: boolean) {
  if (quiet) return 'pl-7'
  return hasIcon ? 'pl-8.5' : 'pl-3'
}

export function Select<T extends string>({
  options,
  labels,
  icon,
  quiet = false,
  className = '',
  ...props
}: Readonly<SelectProps<T>>) {
  const box = quiet
    ? 'border-transparent bg-transparent pr-6 hover:border-field'
    : `${controlBox} pr-8`
  const start = startPadding(quiet, Boolean(icon))

  return (
    <span className={`relative inline-flex w-full items-center ${className}`}>
      {icon && (
        <span className={`pointer-events-none absolute ${quiet ? 'left-1' : 'left-2.5'}`}>
          {icon}
        </span>
      )}
      <select
        className={`${controlBase} ${controlHeight} appearance-none ${box} ${start}`}
        {...props}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {labels[option]}
          </option>
        ))}
      </select>
      <ChevronDown
        aria-hidden
        size={16}
        strokeWidth={1.5}
        className={`pointer-events-none absolute text-muted ${quiet ? 'right-1' : 'right-2.5'}`}
      />
    </span>
  )
}
