import type { ReactNode } from 'react'
import { Panel, Text } from '@/components/ui'

interface SettingsSectionProps {
  title: string
  description?: string
  children: ReactNode
}

export function SettingsSection({ title, description, children }: Readonly<SettingsSectionProps>) {
  return (
    <Panel label={title}>
      <div className="flex flex-col gap-6 px-4 py-5 md:px-5">
        <div>
          <Text as="h2" size="section" weight="semibold">
            {title}
          </Text>
          {description && (
            <Text tone="muted" className="mt-1 max-w-prose">
              {description}
            </Text>
          )}
        </div>
        {children}
      </div>
    </Panel>
  )
}
