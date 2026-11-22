import { Icon, type IconName } from '../ui/Icon'
import { SectionHeading } from '../ui/SectionHeading'

const VALUES: { icon: IconName; title: string; text: string }[] = [
  {
    icon: 'shield',
    title: 'Besueshmëri',
    text: 'Raportet bëhen publike vetëm pasi një administrator i ka verifikuar.',
  },
  {
    icon: 'search',
    title: 'Transparencë',
    text: 'Çdo raport ka status të qartë dhe çdo refuzim ka arsye.',
  },
  {
    icon: 'send',
    title: 'Thjeshtësi',
    text: 'Një formular i shkurtër, që plotësohet nga celulari ose kompjuteri.',
  },
  {
    icon: 'leaf',
    title: 'Përgjegjësi',
    text: 'Natyra është e përbashkët, prandaj edhe kujdesi për të është i përbashkët.',
  },
]

export function ValuesSection() {
  return (
    <section className="bg-surface py-16 sm:py-20">
      <div className="container-page">
        <SectionHeading eyebrow="Vlerat tona" title="Çka na udhëheq" />

        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {VALUES.map((value) => (
            <li key={value.title} className="card p-5">
              <span className="flex size-11 items-center justify-center rounded-xl bg-brand-100 text-brand-700">
                <Icon name={value.icon} className="size-5" />
              </span>
              <h3 className="mt-4 font-semibold">{value.title}</h3>
              <p className="mt-1.5 text-sm text-muted">{value.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
