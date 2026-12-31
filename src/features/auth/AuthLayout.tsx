import type { ReactNode } from 'react'
import { Notice, Panel, Text, TextLink } from '@/components/ui'
import { ThemeSelect } from '@/features/theme/ThemeSelect'

interface AuthLayoutProps {
  title: string
  /** Aviso previo al formulario, por ejemplo que la sesión caducó. */
  notice?: { tone: 'success' | 'info'; text: string } | false
  alternative: { question: string; label: string; to: string }
  children: ReactNode
}

export function AuthLayout({ title, notice, alternative, children }: Readonly<AuthLayoutProps>) {
  return (
    <main className="mx-auto flex flex-col gap-4 py-8 md:max-w-md md:py-20">
      <title>{`${title} · TaskFlow`}</title>
      <div className="mx-auto flex w-full max-w-sm items-center justify-between px-4 md:px-0">
        <Text size="lg" weight="semibold">
          TaskFlow
        </Text>
        <div className="-mr-2 flex">
          <ThemeSelect />
        </div>
      </div>
      <Panel label={title}>
        <div className="mx-auto flex max-w-sm flex-col gap-6 px-4 py-6 md:px-0 md:py-8">
          <Text as="h1" size="xl" weight="semibold">
            {title}
          </Text>
          {notice && <Notice tone={notice.tone}>{notice.text}</Notice>}
          {children}
          <div className="flex flex-wrap items-center gap-x-2">
            <Text tone="muted">{alternative.question}</Text>
            <TextLink to={alternative.to}>{alternative.label}</TextLink>
          </div>
        </div>
      </Panel>
    </main>
  )
}
