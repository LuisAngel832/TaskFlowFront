import { useId, type ComponentProps, type ReactNode } from 'react'
import { controlBase, controlBox, controlHeight } from './control'

interface ControlProps {
  id: string
  'aria-invalid': boolean
  'aria-describedby': string | undefined
  'aria-required': boolean | undefined
}

interface FieldProps {
  label: string
  required?: boolean
  hint?: ReactNode
  error?: string
  children: (control: ControlProps) => ReactNode
}

/** Une etiqueta, ayuda y error con su control. */
export function Field({ label, required, hint, error, children }: Readonly<FieldProps>) {
  const id = useId()
  const hintId = `${id}-hint`
  const errorId = `${id}-error`
  const describedBy = [error && errorId, hint && hintId].filter(Boolean).join(' ')

  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium">
          {label}
          {required && <span aria-hidden> *</span>}
        </label>
        {hint && (
          <span id={hintId} className="text-xs text-muted">
            {hint}
          </span>
        )}
      </div>
      {children({
        id,
        'aria-invalid': Boolean(error),
        'aria-describedby': describedBy || undefined,
        'aria-required': required,
      })}
      {error && (
        <p id={errorId} role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  )
}

export function Input({ className = '', ...props }: ComponentProps<'input'>) {
  return (
    <input
      className={`${controlBase} ${controlBox} ${controlHeight} px-3 ${className}`}
      {...props}
    />
  )
}

export function Textarea({ className = '', ...props }: ComponentProps<'textarea'>) {
  return <textarea className={`${controlBase} ${controlBox} px-3 py-2 ${className}`} {...props} />
}
