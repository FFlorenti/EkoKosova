import { Icon } from '../ui/Icon'
import { SectionHeading } from '../ui/SectionHeading'

const TIPS = [
  { title: 'Foto e qartë', text: 'Fotografoni ndotjen nga afër dhe një herë nga larg, që të duket vendi.' },
  { title: 'Lokacion i saktë', text: 'Shtoni koordinatat me butonin „Përdor vendndodhjen time” nëse jeni aty.' },
  { title: 'Përshkrim konkret', text: 'Tregoni çka ndodh, prej kur dhe sa shpesh përsëritet.' },
  { title: 'Siguria e para', text: 'Mos iu afroni zjarrit, kimikateve ose vendeve të rrezikshme për një foto.' },
]

export function TipsSection() {
  return (
    <section className="py-16 sm:py-20">
      <div className="container-page">
        <SectionHeading eyebrow="Këshilla" title="Si të bëni një raport të mirë" />

        <ul className="mt-10 grid gap-x-10 gap-y-6 sm:grid-cols-2">
          {TIPS.map((tip) => (
            <li key={tip.title} className="flex gap-4">
              <Icon name="checkCircle" className="mt-0.5 size-6 shrink-0 text-brand-600" />
              <div>
                <h3 className="font-semibold">{tip.title}</h3>
                <p className="mt-1 text-sm text-muted">{tip.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
