import { BrowserRouter, Route, Routes } from 'react-router'
import { Layout } from './components/layout/Layout'
import Ballina from './pages/Ballina'
import Kontakto from './pages/Kontakto'
import NotFound from './pages/NotFound'
import Raportimet from './pages/raportimi/Raportimet'
import RaportoNdotje from './pages/raportimi/RaportoNdotje'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Ballina />} />
          <Route path="raportimet" element={<Raportimet />} />
          <Route path="raportimet/raporto" element={<RaportoNdotje />} />
          <Route path="kontakto" element={<Kontakto />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
