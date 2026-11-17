import { Link } from 'react-router'
import { Icon } from '../ui/Icon'

export function Logo({ inverted = false }: { inverted?: boolean }) {
  return (
    <Link to="/" className="inline-flex items-center gap-2.5" aria-label="EkoKosova – Ballina">
      <span
        className={`flex size-9 items-center justify-center rounded-xl ${
          inverted ? 'bg-white/15 text-white' : 'bg-brand-600 text-white'
        }`}
      >
        <Icon name="leaf" className="size-5" />
      </span>
      <span className={`text-lg font-bold tracking-tight ${inverted ? 'text-white' : 'text-ink'}`}>
        Eko<span className={inverted ? 'text-brand-300' : 'text-brand-600'}>Kosova</span>
      </span>
    </Link>
  )
}
