import type { ReactNode } from 'react'
import { errorMessage } from '@/lib/errors'
import { Button } from './Button'

export function Skeleton({ className = '' }: Readonly<{ className?: string }>) {
  return <span aria-hidden className={`block animate-pulse rounded-control bg-line ${className}`} />
}

interface MessageProps {
  title: string
  children?: ReactNode
  action?: ReactNode
}

export function EmptyState({ title, children, action }: Readonly<MessageProps>) {
  return (
    <div className="flex flex-col items-start gap-1 px-4 py-10 md:px-5">
      <h2 className="text-lg font-semibold">{title}</h2>
      {children && <p className="max-w-prose text-muted">{children}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  )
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
      <EmptyState
        title={title}
        action={
          <Button onClick={onRetry} loading={retrying}>
            Reintentar
          </Button>
        }
      >
        {errorMessage(error)}
      </EmptyState>
    </div>
  )
}
