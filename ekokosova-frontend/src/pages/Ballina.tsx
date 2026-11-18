import { Link } from 'react-router'
import heroImage from '../assets/hero.webp'
import { REPORT_NEW_PATH } from '../components/layout/navigation'
import { ReportList } from '../components/reports/ReportList'
import { Icon } from '../components/ui/Icon'
import { MUNICIPALITIES } from '../constants/municipalities'
import { POLLUTION_TYPE_INFO, REPORT_STATUS_INFO } from '../constants/reporting'
import { POLLUTION_TYPES, REPORT_STATUSES, type ReportStatus } from '../types/report'

const FACTS = [
  { value: String(MUNICIPALITIES.length), label: 'komuna të mbuluara' },
  { value: String(POLLUTION_TYPES.length), label: 'lloje ndotjesh' },
  { value: '< 2 min', label: 'për një raport' },
  { value: String(REPORT_STATUSES.length), label: 'statuse të gjurmueshme' },
]

const LIFECYCLE: ReportStatus[] = ['Submitted', 'UnderReview', 'Verified', 'Resolved']

export default function Ballina() {
  return (
    <>
      <section className="relative isolate overflow-hidden bg-brand-950">
        <img
          src={heroImage}
          alt=""
          className="absolute inset-0 -z-10 size-full object-cover opacity-45"
          fetchPriority="high"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-brand-950 via-brand-950/80 to-brand-950/20" />

        <div className="container-page py-20 sm:py-28 lg:py-36">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm font-medium text-brand-100 ring-1 ring-white/20">
              <Icon name="leaf" className="size-4" />
              Platformë digjitale për raportimin e ndotjeve
            </p>

            <h1 className="mt-6 text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Mbrojmë Natyrën, <span className="text-brand-300">Përmirësojmë Kosovën</span>
            </h1>

            <p className="mt-6 text-lg leading-relaxed text-brand-50/90">
              Raporto ndotjen e ajrit, ujit, tokës, mbeturinat ose zhurmën në komunën tënde dhe ndiqe
              transparentisht trajtimin e saj nga institucionet – nga celulari ose kompjuteri.
            </p>

            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Link to={REPORT_NEW_PATH} className="btn-primary px-6 py-3 text-base">
                <Icon name="send" className="size-5" />
                Raporto një ndotje
              </Link>
              <Link
                to="/raportimet"
                className="btn border border-white/30 px-6 py-3 text-base text-white hover:bg-white/10"
              >
                Shiko raportimet
                <Icon name="arrowRight" className="size-5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section aria-label="EkoKosova në shifra" className="border-b border-line bg-white">
        <dl className="container-page grid grid-cols-2 gap-6 py-10 lg:grid-cols-4">
          {FACTS.map((fact) => (
            <div key={fact.label} className="flex flex-col text-center lg:text-left">
              <dt className="text-sm text-muted">{fact.label}</dt>
              <dd className="order-first text-3xl font-bold tracking-tight text-brand-700">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="bg-surface py-16 sm:py-20">
        <div className="container-page">
          <SectionHeading
            eyebrow="Çka mund të raportoni"
            title="Pesë lloje ndotjesh"
            text="Zgjidhni një lloj për të parë raportet e verifikuara në gjithë Kosovën."
          />

          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {POLLUTION_TYPES.map((type) => {
              const info = POLLUTION_TYPE_INFO[type]

              return (
                <li key={type}>
                  <Link
                    to={`/raportimet?lloji=${type}`}
                    className="card flex h-full flex-col p-5 transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-md"
                  >
                    <span className={`flex size-11 items-center justify-center rounded-xl ${info.iconClass}`}>
                      <Icon name={info.icon} className="size-5" />
                    </span>
                    <h3 className="mt-4 font-semibold">{info.label}</h3>
                    <p className="mt-1.5 flex-1 text-sm text-muted">{info.description}</p>
                    <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-700">
                      Shiko raportet <Icon name="arrowRight" className="size-4" />
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="container-page grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:items-center">
          <SectionHeading
            eyebrow="Transparencë"
            title="Ndiqni çdo raport hap pas hapi"
            text="Çdo ndryshim statusi ruhet në historik – kush e bëri, kur dhe pse. Raportet e refuzuara gjithmonë kanë arsye."
          />

          <ol className="grid gap-4 sm:grid-cols-2">
            {LIFECYCLE.map((status, index) => (
              <li key={status} className="card flex gap-4 p-5">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-600 text-sm font-bold text-white">
                  {index + 1}
                </span>
                <div>
                  <h3 className="font-semibold">{REPORT_STATUS_INFO[status].label}</h3>
                  <p className="mt-1 text-sm text-muted">{REPORT_STATUS_INFO[status].description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-surface py-16 sm:py-20">
        <div className="container-page">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading eyebrow="Raportimet e fundit" title="Raporte të verifikuara nga institucionet" />
            <Link to="/raportimet" className="btn-secondary self-start sm:self-auto">
              Të gjitha raportimet
              <Icon name="arrowRight" className="size-4" />
            </Link>
          </div>

          <div className="mt-10">
            <ReportList pageSize={3} />
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="container-page">
          <div className="relative overflow-hidden rounded-3xl bg-brand-700 px-6 py-12 text-center sm:px-12 sm:py-16">
            <Icon name="leaf" className="absolute -top-6 -right-6 size-40 text-white/5" />

            <h2 className="text-3xl font-bold tracking-tight text-white">Keni parë ndotje në lagjen tuaj?</h2>
            <p className="mx-auto mt-3 max-w-xl text-brand-50/90">
              Një raport i juaji, me foto dhe lokacion, i ndihmon institucionet të veprojnë më shpejt.
            </p>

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
    </>
  )
}

function SectionHeading({ eyebrow, title, text }: { eyebrow: string; title: string; text?: string }) {
  return (
    <div className="max-w-2xl">
      <p className="text-sm font-semibold tracking-wide text-brand-700 uppercase">{eyebrow}</p>
      <h2 className="mt-2 text-3xl font-bold tracking-tight text-ink">{title}</h2>
      {text && <p className="mt-3 text-base text-muted">{text}</p>}
    </div>
  )
}
