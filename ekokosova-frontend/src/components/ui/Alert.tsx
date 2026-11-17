import type { ReactNode } from 'react'
import { Icon } from './Icon'

interface AlertProps {
  type: 'success' | 'error' | 'info' | 'warning'
  title?: string
  children: ReactNode
}

const COLORS = {
  success: 'border-brand-200 bg-brand-50 text-brand-900',
  error: 'border-red-200 bg-red-50 text-red-800',
  info: 'border-sky-200 bg-sky-50 text-sky-900',
  warning: 'border-amber-200 bg-amber-50 text-amber-900',
}

export function Alert({ type, title, children }: AlertProps) {
  return (
    <div
      role={type === 'error' ? 'alert' : 'status'}
      className={`flex gap-3 rounded-xl border px-4 py-3 text-sm ${COLORS[type]}`}
    >
      <Icon name={type === 'success' ? 'checkCircle' : 'alertCircle'} className="mt-0.5 size-5 shrink-0" />
      <div>
        {title && <p className="font-semibold">{title}</p>}
        <p>{children}</p>
      </div>
    </div>
  )
}
