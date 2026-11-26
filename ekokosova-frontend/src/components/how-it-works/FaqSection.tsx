import { SectionHeading } from '../ui/SectionHeading'

const QUESTIONS = [
  {
    question: 'A më duhet llogari për të raportuar?',
    answer: 'Po. Raportet e verifikuara mund t’i shihni pa llogari, por për të dërguar një raport duhet të kyçeni.',
  },
  {
    question: 'A shfaqet emri im publikisht?',
    answer: 'Jo. Në raportet publike shfaqen përshkrimi, lokacioni dhe fotografitë, jo emri ose email-i juaj.',
  },
  {
    question: 'A mund ta ndryshoj raportin pasi ta dërgoj?',
    answer: 'Po, derisa statusi është „Dorëzuar”. Pasi të hyjë në shqyrtim, nuk mund të ndryshohet ose të fshihet.',
  },
  {
    question: 'Çka ndodh nëse raporti refuzohet?',
    answer: 'Administratori duhet ta shkruajë arsyen. Atë e gjeni te „Raportet e mia”, në detajet e raportit.',
  },
  {
    question: 'Çfarë fotografish pranohen?',
    answer: 'Deri në 5 fotografi JPG, PNG ose WebP, secila deri në 5 MB. Mund të raportoni edhe pa foto.',
  },
]

export function FaqSection() {
  return (
    <section className="bg-surface py-16 sm:py-20">
      <div className="container-page grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:items-start">
        <SectionHeading eyebrow="Pyetje të shpeshta" title="Keni ende paqartësi?" />

        <div className="card divide-y divide-line">
          {QUESTIONS.map((item) => (
            <details key={item.question} className="group p-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold [&::-webkit-details-marker]:hidden">
                {item.question}
                <span className="text-xl leading-none text-brand-600 transition-transform group-open:rotate-45" aria-hidden="true">
                  +
                </span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-muted">{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
