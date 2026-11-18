import { Link } from 'react-router'
import { EmptyState } from '../components/ui/EmptyState'

export default function NotFound() {
  return (
    <section className="container-page py-20">
      <EmptyState
        icon="mapPin"
        title="Faqja nuk u gjet"
        text="Adresa që kërkuat nuk ekziston ose është zhvendosur."
        action={
          <Link to="/" className="btn-primary">
            Kthehu në Ballinë
          </Link>
        }
      />
    </section>
  )
}
