import { BrowserRouter, Route, Routes } from 'react-router'
import { Layout } from './components/layout/Layout'
import Ballina from './pages/Ballina'
import Kontakto from './pages/Kontakto'
import Kycu from './pages/Kycu'
import Mesazhet from './pages/Mesazhet'
import Njoftimet from './pages/Njoftimet'
import NotFound from './pages/NotFound'
import Paneli from './pages/Paneli'
import Profili from './pages/Profili'
import RaportetEMia from './pages/raportimi/RaportetEMia'
import Raportimet from './pages/raportimi/Raportimet'
import RaportoNdotje from './pages/raportimi/RaportoNdotje'
import Regjistrohu from './pages/Regjistrohu'
import RrethNesh from './pages/RrethNesh'
import Shqyrtimi from './pages/shqyrtimi/Shqyrtimi'
import SiFunksionon from './pages/SiFunksionon'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Ballina />} />
          <Route path="rreth-nesh" element={<RrethNesh />} />
          <Route path="si-funksionon" element={<SiFunksionon />} />
          <Route path="raportimet" element={<Raportimet />} />
          <Route path="raportimet/raporto" element={<RaportoNdotje />} />
          <Route path="raportet-e-mia" element={<RaportetEMia />} />
          <Route path="kontakto" element={<Kontakto />} />
          <Route path="regjistrohu" element={<Regjistrohu />} />
          <Route path="kycu" element={<Kycu />} />
          <Route path="paneli" element={<Paneli />} />
          <Route path="profili" element={<Profili />} />
          <Route path="njoftimet" element={<Njoftimet />} />
          <Route path="mesazhet" element={<Mesazhet />} />
          <Route path="shqyrtimi" element={<Shqyrtimi />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
