import { LoaderCircle, type LucideIcon } from 'lucide-react'
import type { ComponentProps } from 'react'
import { targetHeight } from './control'
import { Icon } from './Icon'

const VARIANTS = {
  primary: 'border-accent bg-accent text-surface hover:border-ink hover:bg-ink',
  secondary: 'border-field bg-surface text-ink hover:border-ink',
  ghost: 'border-transparent text-ink hover:bg-line',
  danger: 'border-danger bg-danger text-surface hover:border-ink hover:bg-ink',
  dangerGhost: 'border-transparent text-danger hover:bg-line',
} as const

interface ButtonProps extends ComponentProps<'button'> {
  variant?: keyof typeof VARIANTS
  icon?: LucideIcon
  loading?: boolean
}

export function Button({
  variant = 'secondary',
  icon,
  loading = false,
  type = 'button',
  className = '',
  disabled,
  children,
  ...props
}: Readonly<ButtonProps>) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`inline-flex ${targetHeight} items-center justify-center gap-2 rounded-control border px-3 font-medium whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-60 ${VARIANTS[variant]} ${className}`}
      {...props}
    >
      {loading ? (
        <LoaderCircle aria-hidden size={16} strokeWidth={1.5} className="animate-spin" />
      ) : (
        icon && <Icon icon={icon} />
      )}
      {children}
    </button>
  )
}

interface IconButtonProps extends Omit<ComponentProps<'button'>, 'children' | 'aria-label'> {
  icon: LucideIcon
  /** Nombre accesible: el botón no muestra texto. */
  label: string
  size?: ComponentProps<typeof Icon>['size']
}

export function IconButton({ icon, label, size = 'md', ...props }: Readonly<IconButtonProps>) {
  return (
    <Button variant="ghost" aria-label={label} {...props}>
      <Icon icon={icon} size={size} />
    </Button>
  )
}
