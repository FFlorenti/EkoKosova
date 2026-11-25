import { REPORT_STATUS_INFO } from '../../constants/reporting'
import { REPORT_STATUSES } from '../../types/report'
import { StatusBadge } from '../reports/badges'
import { SectionHeading } from '../ui/SectionHeading'

export function StatusSection() {
  return (
    <section className="bg-surface py-16 sm:py-20">
      <div className="container-page grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:items-start">
        <SectionHeading
          eyebrow="Statuset"
          title="Çka do të thotë secili status"
          text="Publikisht shfaqen vetëm raportet e verifikuara dhe të zgjidhura. Të tjerat i shihni vetëm ju dhe administratorët."
        />

        <ul className="card divide-y divide-line">
          {REPORT_STATUSES.map((status) => (
            <li key={status} className="flex flex-col gap-2 p-5 sm:flex-row sm:items-center sm:gap-6">
              <span className="sm:w-32 sm:shrink-0">
                <StatusBadge status={status} />
              </span>
              <p className="text-sm text-muted">{REPORT_STATUS_INFO[status].description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
