import { CircleAlert, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { errorMessage } from '@/lib/errors'
import { Button } from './Button'
import { Icon } from './Icon'

export function Skeleton({ className = '' }: Readonly<{ className?: string }>) {
  return <span aria-hidden className={`block animate-pulse rounded-control bg-line/60 ${className}`} />
}

interface Step {
  icon: LucideIcon
  title: string
  text: string
}

interface MessageProps {
  title: string
  /** Primeros pasos, en orden, para quien aún no ha empezado. */
  steps?: readonly Step[]
  children?: ReactNode
  action?: ReactNode
}

interface FailableMessageProps extends MessageProps {
  failed?: boolean
}

function Message({ title, steps, children, action, failed }: Readonly<FailableMessageProps>) {
  return (
    <div className="flex flex-col items-start gap-1 px-4 py-12 md:px-5">
      <h2 className="flex items-center gap-2 text-section font-semibold">
        {failed && (
          <span className="flex text-danger">
            <Icon icon={CircleAlert} size="lg" />
          </span>
        )}
        {title}
      </h2>
      {children && <p className="max-w-prose text-muted">{children}</p>}
      {steps && (
        <ol className="my-4 grid w-full gap-5 @2xl:grid-cols-3">
          {steps.map(({ icon, title: step, text }, index) => (
            <li key={step} className="flex gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-control bg-accent-soft text-accent">
                <Icon icon={icon} />
              </span>
              <div className="min-w-0">
                <p className="font-medium">
                  {index + 1}. {step}
                </p>
                <p className="text-sm text-muted">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

export function EmptyState(props: Readonly<MessageProps>) {
  return <Message {...props} />
}

interface ErrorStateProps {
  title: string
  error: unknown
  onRetry: () => void
  retrying?: boolean
}

export function ErrorState({ title, error, onRetry, retrying }: Readonly<ErrorStateProps>) {
  return (
    <div role="alert">
      <Message
        failed
        title={title}
        action={
          <Button onClick={onRetry} loading={retrying}>
            Reintentar
          </Button>
        }
      >
        {errorMessage(error)}
      </Message>
    </div>
  )
}
