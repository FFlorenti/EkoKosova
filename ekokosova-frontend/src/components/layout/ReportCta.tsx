import { Link } from 'react-router'
import { Icon } from '../ui/Icon'
import { REPORT_NEW_PATH } from './navigation'

interface ReportCtaProps {
  title: string
  text: string
}

export function ReportCta({ title, text }: ReportCtaProps) {
  return (
    <section className="py-16 sm:py-20">
      <div className="container-page">
        <div className="relative overflow-hidden rounded-3xl bg-brand-700 px-6 py-12 text-center sm:px-12 sm:py-16">
          <Icon name="leaf" className="absolute -top-6 -right-6 size-40 text-white/5" />

          <h2 className="text-3xl font-bold tracking-tight text-white">{title}</h2>
          <p className="mx-auto mt-3 max-w-xl text-brand-50/90">{text}</p>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link to={REPORT_NEW_PATH} className="btn-light px-6 py-3 text-base">
              <Icon name="send" className="size-5" />
              Raporto tani
            </Link>
            <Link
              to="/kontakto"
              className="btn border border-white/30 px-6 py-3 text-base text-white hover:bg-white/10"
            >
              Na kontaktoni
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
