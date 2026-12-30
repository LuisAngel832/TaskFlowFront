import type { ReactNode } from 'react'
import { Skeleton } from './States'

interface PageHeaderProps {
  title: string
  description?: string
  meta?: { label: string; value: string }
  /** Enlace secundario: queda junto al título también en el móvil. */
  link?: ReactNode
  action?: ReactNode
}

const PADDING = 'px-4 pt-5 pb-4 md:px-0 md:pt-8 md:pb-6'

export function PageHeader({ title, description, meta, link, action }: Readonly<PageHeaderProps>) {
  return (
    <header
      className={`grid grid-cols-[minmax(0,1fr)_auto] gap-x-5 md:grid-cols-[minmax(0,1fr)_auto_auto] ${PADDING}`}
    >
      <h1 className="text-xl font-semibold wrap-anywhere">{title}</h1>
      {link && <div className="col-start-2 -my-0.5">{link}</div>}
      <div className="col-span-full min-w-0 md:row-start-2">
        {description && (
          <p className="mt-2 max-w-prose wrap-anywhere whitespace-pre-line text-muted">
            {description}
          </p>
        )}
        {meta && (
          <p className="mt-3 text-sm wrap-anywhere text-muted">
            {meta.label}: <span className="text-ink">{meta.value}</span>
          </p>
        )}
      </div>
      {action && (
        <div className="col-span-full mt-4 flex flex-col md:col-span-1 md:col-start-3 md:row-start-1 md:mt-0">
          {action}
        </div>
      )}
    </header>
  )
}

export function PageHeaderSkeleton({ label }: Readonly<{ label: string }>) {
  return (
    <header className={PADDING}>
      <output aria-label={label} className="flex flex-col gap-3">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-4 w-72" />
        <Skeleton className="h-4 w-48" />
      </output>
    </header>
  )
}
