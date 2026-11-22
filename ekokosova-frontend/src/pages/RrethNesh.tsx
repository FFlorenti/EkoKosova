import { AudienceSection } from '../components/about/AudienceSection'
import { MissionSection } from '../components/about/MissionSection'
import { ValuesSection } from '../components/about/ValuesSection'
import { ReportCta } from '../components/layout/ReportCta'
import { PageHeader } from '../components/ui/PageHeader'

export default function RrethNesh() {
  return (
    <>
      <PageHeader
        eyebrow="Rreth nesh"
        title="Qytetarë dhe institucione për një Kosovë më të pastër"
        description="EkoKosova është platformë digjitale ku çdo qytetar mund ta raportojë ndotjen dhe ta ndjekë trajtimin e saj."
      />
      <MissionSection />
      <ValuesSection />
      <AudienceSection />
      <ReportCta
        title="Bëhuni pjesë e ndryshimit"
        text="Çdo raport i saktë e bën problemin më të vështirë për t'u injoruar."
      />
    </>
  )
}
