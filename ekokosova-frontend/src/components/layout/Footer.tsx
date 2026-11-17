import { Link } from 'react-router'
import { Logo } from './Logo'
import { NAV_LINKS, REPORT_NEW_PATH } from './navigation'

const CURRENT_YEAR = new Date().getFullYear()

export function Footer() {
  return (
    <footer className="bg-brand-950 text-brand-100">
      <div className="container-page grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <Logo inverted />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-brand-100/80">
            Platformë digjitale ku qytetarët raportojnë ndotjet e ambientit dhe institucionet i trajtojnë
            ato në mënyrë transparente.
          </p>
          <p className="mt-4 text-sm font-semibold text-brand-300">Mbrojmë Natyrën, Përmirësojmë Kosovën.</p>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-white">Navigimi</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {NAV_LINKS.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className="text-brand-100/80 hover:text-white">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-white">Vepro</h2>
          <ul className="mt-4 space-y-2 text-sm">
            <li>
              <Link to={REPORT_NEW_PATH} className="text-brand-100/80 hover:text-white">
                Raporto një ndotje
              </Link>
            </li>
            <li>
              <Link to="/raportimet" className="text-brand-100/80 hover:text-white">
                Shiko raportet e verifikuara
              </Link>
            </li>
            <li>
              <Link to="/kontakto" className="text-brand-100/80 hover:text-white">
                Na shkruani
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-2 py-5 text-xs text-brand-100/60 sm:flex-row sm:justify-between">
          <p>© {CURRENT_YEAR} EkoKosova. Të gjitha të drejtat e rezervuara.</p>
          <p>Projekt i Kolegjit UBT · Prishtinë</p>
        </div>
      </div>
    </footer>
  )
}
