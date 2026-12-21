import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { ReportDetailsDialog } from '../components/reports/ReportDetailsDialog'
import { StatusHistory } from '../components/reports/StatusHistory'
import { StatusBadge } from '../components/reports/badges'
import { ReviewActions } from '../components/review/ReviewActions'
import { Icon, type IconName } from '../components/ui/Icon'
import { useSession } from '../hooks/useSession'
import { errorMessage } from '../services/api'
import { logout } from '../services/authService'
import { getReviewReports, getStatusCounts } from '../services/reviewService'
import type { ReportDto } from '../types/report'
import type { StatusCounts } from '../types/review'
import { formatDate } from '../utils/format'
import { UsersTable } from '../components/UsersTable'

const navClass = 'flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold whitespace-nowrap'

export default function AdminPaneli() {
  const user = useSession()
  const navigate = useNavigate()
  const [data, setData] = useState<{ counts: StatusCounts; recent: ReportDto[] } | null>(null)
  const [error, setError] = useState('')
  const [version, setVersion] = useState(0)
  const [opened, setOpened] = useState<ReportDto | null>(null)
  const [view, setView] = useState<'dashboard' | 'users'>('dashboard')

  useEffect(() => {
    const controller = new AbortController()
    Promise.all([
      getStatusCounts(controller.signal),
      getReviewReports({ page: 1, pageSize: 5 }, controller.signal),
    ])
      .then(([counts, recent]) => {
        setData({ counts, recent })
        setError('')
      })
      .catch((reason) => {
        if (!controller.signal.aborted) setError(errorMessage(reason))
      })
    return () => controller.abort()
  }, [version])

  const c = data?.counts
  const pending = (c?.Submitted ?? 0) + (c?.UnderReview ?? 0) + (c?.Verified ?? 0)
  const done = c?.Resolved ?? 0
  const rejected = c?.Rejected ?? 0

  const cards: { label: string; value: number; icon: IconName; color: string }[] = [
    { label: 'Raportime gjithsej', value: pending + done + rejected, icon: 'fileText', color: 'bg-brand-50 text-brand-700' },
    { label: 'Në proces', value: pending, icon: 'clock', color: 'bg-amber-50 text-amber-600' },
    { label: 'Të përfunduara', value: done, icon: 'checkCircle', color: 'bg-sky-50 text-sky-600' },
    { label: 'Të refuzuara', value: rejected, icon: 'x', color: 'bg-red-50 text-red-600' },
  ]

  return (
    <div className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-surface lg:flex-row lg:overflow-hidden">
      <aside className="flex shrink-0 gap-2 overflow-x-auto bg-[#123d2b] p-4 text-white lg:w-64 lg:flex-col">
        <div className="hidden border-b border-white/10 pb-5 lg:block">
          <p className="text-xl font-bold">EkoKosova</p>
          <p className="text-xs tracking-widest text-white/60">ADMIN CONSOLE</p>
        </div>
        <button type="button" onClick={() => setView('dashboard')} className={`${navClass} ${view === 'dashboard' ? 'bg-white/15' : ''}`}>
          <Icon name="shield" className="size-5" /> Dashboard
        </button>
        <button type="button" onClick={() => setView('users')} className={`${navClass} ${view === 'users' ? 'bg-white/15' : ''}`}>
          <Icon name="inbox" className="size-5" /> Përdoruesit
        </button>
        <Link to="/shqyrtimi" className={`${navClass} text-white/80 hover:bg-white/10`}>
          <Icon name="fileText" className="size-5" /> Raportimet
        </Link>
        <Link to="/" className={`${navClass} text-white/80 hover:bg-white/10 lg:mt-auto`}>
          <Icon name="arrowRight" className="size-5" /> Kthehu te website
        </Link>
        <button
          type="button"
          onClick={() => {
            logout()
            navigate('/', { replace: true })
          }}
          className={`${navClass} border border-white/15 text-red-100 hover:bg-white/10`}
        >
          <Icon name="x" className="size-5" /> Dil nga llogaria
        </button>
      </aside>

      <main className="flex-1 lg:overflow-y-auto">
        <div className="flex items-center justify-between border-b border-line bg-white px-6 py-4">
          <p className="text-sm text-muted">Workspace › <b className="text-ink">Dashboard</b></p>
          <div className="text-right">
            <p className="text-sm font-semibold text-ink">{user?.name}</p>
            <p className="text-xs text-muted">Administrator</p>
          </div>
        </div>

        {view === 'users' && (<div className="mx-auto max-w-6xl p-6 lg:p-10"><UsersTable /></div>)}
        <div className={view === 'users' ? 'hidden' : 'mx-auto max-w-6xl space-y-6 p-6 lg:p-10'}>
          <div>
            <p className="text-xs font-bold tracking-widest text-brand-700">EKOKOSOVA / ADMINISTRATION</p>
            <h1 className="mt-3 text-4xl font-semibold text-ink">Dashboard</h1>
            <p className="mt-2 text-muted">Përmbledhja e aktivitetit në platformën EkoKosova.</p>
          </div>

          {error && (
            <p className="card p-5 text-red-700">
              {error}{' '}
              <button type="button" className="font-semibold underline" onClick={() => setVersion((v) => v + 1)}>
                Provo përsëri
              </button>
            </p>
          )}

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map((card) => (
              <div key={card.label} className="card p-6">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-muted">{card.label}</p>
                  <span className={`flex size-11 items-center justify-center rounded-xl ${card.color}`}>
                    <Icon name={card.icon} className="size-5" />
                  </span>
                </div>
                <p className="mt-4 text-4xl font-bold text-ink">{data ? card.value : '–'}</p>
              </div>
            ))}
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-lg font-semibold">Raportimet e fundit</h2>
              <Link to="/shqyrtimi" className="text-sm font-semibold text-brand-700">Shiko të gjitha →</Link>
            </div>
            {data?.recent.length === 0 && <p className="mt-4 text-sm text-muted">Ende nuk ka raporte.</p>}
            <ul className="mt-4 divide-y divide-line border-t border-line">
              {data?.recent.map((report) => (
                <li key={report.id}>
                  <button type="button" onClick={() => setOpened(report)} className="flex w-full items-center gap-4 py-4 text-left hover:bg-surface">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                      <Icon name="fileText" className="size-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold text-ink">{report.title}</span>
                      <span className="block truncate text-sm text-muted">
                        {report.municipality} · {formatDate(report.createdAt)}
                      </span>
                    </span>
                    <StatusBadge status={report.status} />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </main>

      <ReportDetailsDialog report={opened} onClose={() => setOpened(null)}>
        {opened && (
          <div key={`${opened.id}-${opened.status}`}>
            <StatusHistory reportId={opened.id} />
            <ReviewActions
              report={opened}
              onChanged={(report) => {
                setOpened(report)
                setVersion((v) => v + 1)
              }}
            />
          </div>
        )}
      </ReportDetailsDialog>
    </div>
  )
}