import type { ReactNode } from 'react'
import { Skeleton } from './States'

interface PageHeaderProps {
  title: string
  description?: string
  meta?: { label: string; value: string }
  action?: ReactNode
}

const LAYOUT =
  'flex flex-col gap-4 px-4 pt-6 pb-5 md:flex-row md:items-start md:justify-between md:px-8 md:pt-8'

export function PageHeader({ title, description, meta, action }: Readonly<PageHeaderProps>) {
  return (
    <header className={LAYOUT}>
      <div className="min-w-0">
        <h1 className="text-xl font-semibold wrap-anywhere">{title}</h1>
        {description && (
          <p className="mt-1 max-w-prose wrap-anywhere whitespace-pre-line text-muted">
            {description}
          </p>
        )}
        {meta && (
          <p className="mt-3 text-sm wrap-anywhere text-muted">
            {meta.label}: <span className="text-ink">{meta.value}</span>
          </p>
        )}
      </div>
      {action}
    </header>
  )
}

export function PageHeaderSkeleton({ label }: Readonly<{ label: string }>) {
  return (
    <header className={LAYOUT}>
      <output aria-label={label} className="flex flex-col gap-3">
        <Skeleton className="h-7 w-56" />
        <Skeleton className="h-4 w-72" />
        <Skeleton className="h-4 w-48" />
      </output>
    </header>
  )
}
