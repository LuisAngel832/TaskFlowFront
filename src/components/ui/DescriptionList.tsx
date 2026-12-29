import type { ReactNode } from 'react'

export function DescriptionList({ children }: Readonly<{ children: ReactNode }>) {
  return <dl className="divide-y divide-line border-y border-line">{children}</dl>
}

export function Description({ term, children }: Readonly<{ term: string; children: ReactNode }>) {
  return (
    <div className="grid grid-cols-[8rem_minmax(0,1fr)] items-center gap-x-4 py-3">
      <dt className="text-sm text-muted">{term}</dt>
      <dd className="wrap-anywhere">{children}</dd>
    </div>
  )
}
