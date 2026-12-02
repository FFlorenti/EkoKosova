import { useState } from 'react'
import { Link, NavLink } from 'react-router'
import { Icon } from '../ui/Icon'
import { Logo } from './Logo'
import { NAV_LINKS, REPORT_NEW_PATH } from './navigation'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
    isActive ? 'bg-brand-50 text-brand-800' : 'text-ink/80 hover:bg-brand-50 hover:text-brand-800'
  }`

export function Navbar() {
  const [open, setOpen] = useState(false)
  const closeMenu = () => setOpen(false)

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
      <nav className="container-page flex h-16 items-center justify-between gap-4" aria-label="Navigimi kryesor">
        <Logo />

        <ul className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((link) => (
            <li key={link.to}>
              <NavLink to={link.to} end={link.to === '/'} className={linkClass}>
                {link.label}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <Link to="/regjistrohu" className="btn-secondary hidden sm:inline-flex">
            Kyçu
          </Link>
          <Link to={REPORT_NEW_PATH} className="btn-primary hidden sm:inline-flex">
            <Icon name="send" className="size-4" />
            Raporto ndotje
          </Link>
          <button
            type="button"
            className="rounded-lg p-2 text-ink hover:bg-brand-50 md:hidden"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Mbyll menynë' : 'Hap menynë'}
          >
            <Icon name={open ? 'x' : 'menu'} className="size-6" />
          </button>
        </div>
      </nav>

      {open && (
        <div id="mobile-menu" className="border-t border-line bg-white md:hidden">
          <ul className="container-page flex flex-col gap-1 py-3">
            {NAV_LINKS.map((link) => (
              <li key={link.to}>
                <NavLink
                  to={link.to}
                  end={link.to === '/'}
                  onClick={closeMenu}
                  className={(state) => `${linkClass(state)} block`}
                >
                  {link.label}
                </NavLink>
              </li>
            ))}
            <li className="pt-2 sm:hidden">
              <Link to="/regjistrohu" onClick={closeMenu} className="btn-secondary w-full">
                Kyçu
              </Link>
            </li>
            <li className="sm:hidden">
              <Link to={REPORT_NEW_PATH} onClick={closeMenu} className="btn-primary w-full">
                <Icon name="send" className="size-4" />
                Raporto ndotje
              </Link>
            </li>
          </ul>
        </div>
      )}
    </header>
  )
}
