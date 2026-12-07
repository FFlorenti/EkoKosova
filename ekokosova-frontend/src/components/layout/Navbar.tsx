import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router'
import { useSession } from '../../hooks/useSession'
import { logout } from '../../services/authService'
import { Icon } from '../ui/Icon'
import { Logo } from './Logo'
import { NAV_LINKS, REPORT_NEW_PATH, REVIEW_LINK } from './navigation'
import { NotificationBell } from './NotificationBell'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
    isActive ? 'bg-brand-50 text-brand-800' : 'text-ink/80 hover:bg-brand-50 hover:text-brand-800'
  }`

export function Navbar() {
  const [open, setOpen] = useState(false)
  const closeMenu = () => setOpen(false)
  const user = useSession()
  const navigate = useNavigate()
  const links = user?.role === 'Admin' ? [...NAV_LINKS, REVIEW_LINK] : NAV_LINKS

  function handleLogout() {
    closeMenu()
    logout()
    navigate('/', { replace: true })
  }

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
      <nav className="container-page flex h-16 items-center justify-between gap-4" aria-label="Navigimi kryesor">
        <Logo />

        <ul className="hidden items-center gap-1 xl:flex">
          {links.map((link) => (
            <li key={link.to}>
              <NavLink to={link.to} end={link.to === '/'} className={linkClass}>
                {link.label}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          {user ? (
            <>
              <NotificationBell key={user.id} userId={user.id} />
              <NavLink
                to="/profili"
                aria-label="Profili im"
                title="Profili im"
                className={({ isActive }) =>
                  `rounded-lg p-2 transition-colors hover:bg-brand-50 ${isActive ? 'bg-brand-50 text-brand-800' : 'text-ink'}`
                }
              >
                <Icon name="user" className="size-5" />
              </NavLink>
              <NavLink to="/paneli" className="btn-secondary hidden whitespace-nowrap sm:inline-flex" title={user.email}>
                Dashboard
              </NavLink>
              <button type="button" onClick={handleLogout} className="btn-secondary hidden whitespace-nowrap sm:inline-flex">
                Çkyçu
              </button>
            </>
          ) : (
            <Link to="/regjistrohu" className="btn-secondary hidden whitespace-nowrap sm:inline-flex">
              Kyçu
            </Link>
          )}
          <Link to={REPORT_NEW_PATH} className="btn-primary hidden whitespace-nowrap sm:inline-flex">
            <Icon name="send" className="size-4" />
            Raporto ndotje
          </Link>
          <button
            type="button"
            className="rounded-lg p-2 text-ink hover:bg-brand-50 xl:hidden"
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
        <div id="mobile-menu" className="border-t border-line bg-white xl:hidden">
          <ul className="container-page flex flex-col gap-1 py-3">
            {links.map((link) => (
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
            {user && (
              <li>
                <NavLink to="/paneli" onClick={closeMenu} className={(state) => `${linkClass(state)} block`}>
                  Dashboard
                </NavLink>
              </li>
            )}
            <li className="pt-2 sm:hidden">
              {user ? (
                <button type="button" onClick={handleLogout} className="btn-secondary w-full">
                  Çkyçu
                </button>
              ) : (
                <Link to="/regjistrohu" onClick={closeMenu} className="btn-secondary w-full">
                  Kyçu
                </Link>
              )}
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