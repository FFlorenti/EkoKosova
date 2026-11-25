import { StatusSection } from '../components/how-it-works/StatusSection'
import { StepsSection } from '../components/how-it-works/StepsSection'
import { TipsSection } from '../components/how-it-works/TipsSection'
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
    </>
  )
}
