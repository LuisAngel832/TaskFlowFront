import type { LucideIcon } from 'lucide-react'

const TONES = { inherit: '', muted: 'text-muted', accent: 'text-accent' } as const
const SIZES = { sm: 16, md: 18, lg: 20 } as const

interface IconProps {
  icon: LucideIcon
  tone?: keyof typeof TONES
  size?: keyof typeof SIZES
}

/** Icono decorativo con el trazo del sistema. El significado va siempre en texto. */
export function Icon({ icon: Glyph, tone = 'inherit', size = 'sm' }: Readonly<IconProps>) {
  return <Glyph aria-hidden size={SIZES[size]} strokeWidth={1.5} className={`shrink-0 ${TONES[tone]}`} />
}
