import heroImage from '../../assets/hero.webp'
import { SectionHeading } from '../ui/SectionHeading'

export function MissionSection() {
  return (
    <section className="py-16 sm:py-20">
      <div className="container-page grid gap-10 lg:grid-cols-2 lg:items-center">
        <div>
          <SectionHeading eyebrow="Misioni ynë" title="Asnjë ndotje të mos mbetet e paparë" />
          <div className="mt-5 max-w-2xl space-y-4 leading-relaxed text-muted">
            <p>
              Ndotjen e vërejnë të parët banorët: tymin mbi lagje, mbeturinat pranë lumit ose zhurmën që nuk
              pushon. Shpesh mungon vetëm një vend i thjeshtë ku ta tregojnë.
            </p>
            <p>
              EkoKosova e jep atë vend. Raporti dërgohet me foto dhe lokacion, shqyrtohet nga administratorët
              dhe statusi i tij mbetet i dukshëm nga fillimi deri te zgjidhja.
            </p>
          </div>
        </div>

        <img
          src={heroImage}
          alt=""
          loading="lazy"
          className="aspect-[4/3] w-full rounded-3xl object-cover shadow-sm"
        />
      </div>
    </section>
  )
}
