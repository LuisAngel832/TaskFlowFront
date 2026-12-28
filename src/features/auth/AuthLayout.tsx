import type { ReactNode } from 'react'
import { Text, TextLink } from '@/components/ui'

interface AuthLayoutProps {
  title: string
  /** Aviso previo al formulario, por ejemplo que la sesión caducó. */
  notice?: string | false
  alternative: { question: string; label: string; to: string }
  children: ReactNode
}

export function AuthLayout({ title, notice, alternative, children }: Readonly<AuthLayoutProps>) {
  return (
    <main className="mx-auto max-w-sm px-4 py-10 md:py-24">
      <title>{`${title} · TaskFlow`}</title>
      <Text size="lg" weight="semibold">
        TaskFlow
      </Text>
      <Text as="h1" size="xl" weight="semibold" className="mt-8">
        {title}
      </Text>
      {notice && (
        <Text role="status" tone="muted" className="mt-1">
          {notice}
        </Text>
      )}
      <div className="mt-6">{children}</div>
      <div className="mt-4 flex flex-wrap items-center gap-x-2">
        <Text tone="muted">{alternative.question}</Text>
        <TextLink to={alternative.to}>{alternative.label}</TextLink>
      </div>
    </main>
  )
}
