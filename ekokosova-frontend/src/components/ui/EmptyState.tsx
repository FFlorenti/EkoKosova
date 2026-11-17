import type { ReactNode } from 'react'
import { Icon, type IconName } from './Icon'

interface EmptyStateProps {
  icon: IconName
  title: string
  text?: string
  action?: ReactNode
  isError?: boolean
}

export function EmptyState({ icon, title, text, action, isError = false }: EmptyStateProps) {
  return (
    <div
      role={isError ? 'alert' : undefined}
      className="flex flex-col items-center rounded-2xl border border-dashed border-line bg-surface px-6 py-12 text-center"
    >
      <span
        className={`flex size-12 items-center justify-center rounded-full ${
          isError ? 'bg-red-100 text-red-600' : 'bg-brand-100 text-brand-700'
        }`}
      >
        <Icon name={icon} className="size-6" />
      </span>
      <h3 className="mt-4 text-base font-semibold text-ink">{title}</h3>
      {text && <p className="mt-1 max-w-md text-sm text-muted">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
