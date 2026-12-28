import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { targetHeight } from './control'

export function TextLink({ to, children }: Readonly<{ to: string; children: ReactNode }>) {
  return (
    <Link
      to={to}
      className={`inline-flex ${targetHeight} items-center font-medium text-accent underline underline-offset-4`}
    >
      {children}
    </Link>
  )
}
