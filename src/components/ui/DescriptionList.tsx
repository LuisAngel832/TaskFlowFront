import type { ReactNode } from 'react'

export function DescriptionList({ children }: Readonly<{ children: ReactNode }>) {
  return <dl className="flex flex-col gap-5">{children}</dl>
}

export function Description({ term, children }: Readonly<{ term: string; children: ReactNode }>) {
  return (
    <div>
      <dt className="text-sm text-muted">{term}</dt>
      <dd className="mt-1">{children}</dd>
    </div>
  )
}
