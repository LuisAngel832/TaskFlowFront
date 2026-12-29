import { CircleAlert, CircleCheck, Info } from 'lucide-react'
import type { ReactNode } from 'react'
import { Icon } from './Icon'

const TONES = {
  danger: { icon: CircleAlert, box: 'border-danger/30 bg-danger-soft text-danger' },
  success: { icon: CircleCheck, box: 'border-done/30 bg-done-soft text-done' },
  info: { icon: Info, box: 'border-line bg-canvas text-ink' },
} as const

interface NoticeProps {
  tone: keyof typeof TONES
  /** Botones para resolver o cerrar el aviso. */
  action?: ReactNode
  children: ReactNode
}

/** Aviso junto a lo que lo provoca. Los errores interrumpen al lector de pantalla; el resto espera. */
export function Notice({ tone, action, children }: Readonly<NoticeProps>) {
  const { icon, box } = TONES[tone]
  const className = `flex flex-wrap items-center justify-end gap-x-4 gap-y-2 rounded-control border px-3 py-2 ${box}`
  const content = (
    <>
      <span className="mr-auto flex gap-2">
        <span className="flex h-5 items-center">
          <Icon icon={icon} />
        </span>
        <span className="min-w-0 wrap-anywhere">{children}</span>
      </span>
      {action}
    </>
  )

  if (tone === 'danger') {
    return (
      <div role="alert" className={className}>
        {content}
      </div>
    )
  }
  return <output className={className}>{content}</output>
}
