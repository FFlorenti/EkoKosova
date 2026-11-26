import { FaqSection } from '../components/how-it-works/FaqSection'
import { StatusSection } from '../components/how-it-works/StatusSection'
import { StepsSection } from '../components/how-it-works/StepsSection'
import { TipsSection } from '../components/how-it-works/TipsSection'
import { ReportCta } from '../components/layout/ReportCta'
import { PageHeader } from '../components/ui/PageHeader'

export default function SiFunksionon() {
  return (
    <>
      <PageHeader
        eyebrow="Si funksionon"
        title="Nga fotoja deri te zgjidhja"
        description="Shihni si dërgohet një raport, kush e shqyrton dhe çka do të thotë secili status."
      />
      <StepsSection />
      <StatusSection />
      <TipsSection />
      <FaqSection />
      <ReportCta
        title="Gati për raportin e parë?"
        text="Duhen vetëm pak minuta, një përshkrim dhe lokacioni i ndotjes."
      />
    </>
  )
}
