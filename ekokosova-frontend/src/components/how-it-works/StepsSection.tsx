import { Icon, type IconName } from '../ui/Icon'
import { SectionHeading } from '../ui/SectionHeading'

const STEPS: { icon: IconName; title: string; text: string }[] = [
  {
    icon: 'fileText',
    title: 'Krijoni llogari',
    text: 'Regjistrohuni me emër dhe email. Llogaria ju duhet për ta dërguar dhe ndjekur raportin.',
  },
  {
    icon: 'image',
    title: 'Përshkruani ndotjen',
    text: 'Zgjidhni llojin, shkruani çka keni parë, shtoni komunën, adresën dhe deri në 5 fotografi.',
  },
  {
    icon: 'shield',
    title: 'Raporti shqyrtohet',
    text: 'Administratori i kontrollon të dhënat dhe fotot, pastaj e verifikon ose e refuzon me arsye.',
  },
  {
    icon: 'checkCircle',
    title: 'Ndiqni zgjidhjen',
    text: 'Raporti i verifikuar bëhet publik. Kur problemi trajtohet, statusi kalon në „Zgjidhur”.',
  },
]

export function StepsSection() {
  return (
    <section className="py-16 sm:py-20">
      <div className="container-page">
        <SectionHeading eyebrow="Hapat" title="Katër hapa të thjeshtë" />

        <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, index) => (
            <li key={step.title} className="card p-5">
              <div className="flex items-center justify-between">
                <span className="flex size-11 items-center justify-center rounded-xl bg-brand-100 text-brand-700">
                  <Icon name={step.icon} className="size-5" />
                </span>
                <span className="text-3xl font-bold text-brand-200" aria-hidden="true">
                  {index + 1}
                </span>
              </div>
              <h3 className="mt-4 font-semibold">{step.title}</h3>
              <p className="mt-1.5 text-sm text-muted">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
