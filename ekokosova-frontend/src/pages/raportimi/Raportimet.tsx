import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { REPORT_NEW_PATH } from '../../components/layout/navigation'
import { ReportFilters } from '../../components/reports/ReportFilters'
import { ReportList } from '../../components/reports/ReportList'
import { Icon } from '../../components/ui/Icon'
import { PageHeader } from '../../components/ui/PageHeader'
import { isMunicipality } from '../../constants/municipalities'
import { PAGE_SIZE } from '../../constants/reporting'
import { isPollutionType } from '../../types/report'

export default function Raportimet() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [search, setSearch] = useState('')

  const municipalityParam = searchParams.get('komuna')
  const typeParam = searchParams.get('lloji')
  const municipality = isMunicipality(municipalityParam) ? municipalityParam : undefined
  const type = isPollutionType(typeParam) ? typeParam : undefined

  function changeFilter(name: 'komuna' | 'lloji', value: string) {
    const params = new URLSearchParams(searchParams)
    if (value) {
      params.set(name, value)
    } else {
      params.delete(name)
    }
    setSearchParams(params, { replace: true })
  }

  function clearFilters() {
    setSearch('')
    setSearchParams({}, { replace: true })
  }

  return (
    <>
      <PageHeader
        eyebrow="Raportimet"
        title="Ndotjet e raportuara në Kosovë"
        description="Raportet e verifikuara dhe të zgjidhura nga institucionet. Të dhënat personale të qytetarëve nuk publikohen."
        actions={
          <Link to={REPORT_NEW_PATH} className="btn-primary">
            <Icon name="send" className="size-4" />
            Raporto ndotje
          </Link>
        }
      />

      <section className="container-page py-8 sm:py-10">
        <ReportFilters
          search={search}
          municipality={municipality ?? ''}
          type={type ?? ''}
          onSearchChange={setSearch}
          onMunicipalityChange={(value) => changeFilter('komuna', value)}
          onTypeChange={(value) => changeFilter('lloji', value)}
          onClear={clearFilters}
        />

        <div className="mt-8">
          <ReportList
            key={`${municipality}-${type}`}
            pageSize={PAGE_SIZE}
            municipality={municipality}
            type={type}
            search={search}
            showMoreButton
            onClearFilters={clearFilters}
          />
        </div>
      </section>
    </>
  )
}
