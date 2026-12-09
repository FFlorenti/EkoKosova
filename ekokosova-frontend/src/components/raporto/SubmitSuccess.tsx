import { Link } from 'react-router'
import type { ReportDto } from '../../types/report'
import { MY_REPORTS_PATH } from '../layout/navigation'
import { Icon } from '../ui/Icon'

interface SubmitSuccessProps {
  report: ReportDto
  onNewReport: () => void
}

export function SubmitSuccess({ report, onNewReport }: SubmitSuccessProps) {
  return (
    <section className="container-page py-16 sm:py-24">
      <div className="card mx-auto max-w-xl p-8 text-center sm:p-10" role="status">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-brand-100 text-brand-700">
          <Icon name="checkCircle" className="size-7" />
        </span>

        <h1 className="mt-5 text-2xl font-bold tracking-tight">Faleminderit! Raporti u dërgua.</h1>
        <p className="mt-2 text-muted">
          Raporti juaj u ruajt me statusin <strong className="text-ink">Dorëzuar</strong> dhe tani pret shqyrtimin
          e administratorëve. Do të njoftoheni për çdo ndryshim statusi.
        </p>

        <div className="mt-6 rounded-xl bg-surface p-4 text-sm">
          <p className="text-muted">Numri i raportit</p>
          <p className="mt-1 font-mono font-semibold break-all text-ink">{report.id}</p>
        </div>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <button type="button" onClick={onNewReport} className="btn-secondary">
            Raporto tjetër ndotje
          </button>
          <Link to={MY_REPORTS_PATH} className="btn-primary">
            Shiko raportet e mia
          </Link>
        </div>
      </div>
    </section>
  )
}
