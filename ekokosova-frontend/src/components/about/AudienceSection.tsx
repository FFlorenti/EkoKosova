import { Icon, type IconName } from '../ui/Icon'
import { SectionHeading } from '../ui/SectionHeading'

const AUDIENCES: { icon: IconName; title: string; points: string[] }[] = [
  {
    icon: 'mapPin',
    title: 'Për qytetarët',
    points: [
      'Raportoni ndotjen me foto, përshkrim dhe lokacion.',
      'Ndiqni statusin e raporteve tuaja në një vend.',
      'Shikoni raportet e verifikuara në komunën tuaj.',
    ],
  },
  {
    icon: 'building',
    title: 'Për institucionet',
    points: [
      'Merrni raporte të strukturuara sipas komunës dhe llojit.',
      'Shqyrtoni provat para se raporti të bëhet publik.',
      'Tregoni qartë se cilat probleme janë zgjidhur.',
    ],
  },
]

export function AudienceSection() {
  return (
    <section className="py-16 sm:py-20">
      <div className="container-page">
        <SectionHeading eyebrow="Për kë është" title="Një platformë, dy anë të së njëjtës punë" />

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          {AUDIENCES.map((audience) => (
            <article key={audience.title} className="card p-6 sm:p-8">
              <h3 className="flex items-center gap-3 text-xl font-semibold">
                <Icon name={audience.icon} className="size-6 text-brand-600" />
                {audience.title}
              </h3>
              <ul className="mt-5 space-y-3 text-muted">
                {audience.points.map((point) => (
                  <li key={point} className="flex gap-3">
                    <Icon name="checkCircle" className="mt-0.5 size-5 shrink-0 text-brand-600" />
                    {point}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        <p className="mt-8 text-sm text-muted">EkoKosova është projekt i studentëve të Kolegjit UBT në Prishtinë.</p>
      </div>
    </section>
  )
}
