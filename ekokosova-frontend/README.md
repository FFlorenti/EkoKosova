# EkoKosova – Frontend

Frontend-i i platformës **EkoKosova – Mbrojmë Natyrën, Përmirësojmë Kosovën**, sipas dokumentit
_EkoKosova_Dokumentimi_ (Dizajni i Sistemit të Softuerit, Kolegji UBT): **React + TypeScript + Tailwind CSS**
(Vite si mjet ndërtimi, React Router për navigim).

## Nisja

```bash
cp .env.example .env      # opsionale – vlerat e paracaktuara punojnë për zhvillim
npm install
npm run dev               # http://localhost:5173
npm run build             # kontrolli i tipeve + ndërtimi për prodhim
npm run lint
```

Backend-i (`ekokosova-backend`, Node.js + Express) pritet në `http://localhost:3000`. Gjatë zhvillimit
Vite i përcjell kërkesat `/api/*` atje (`VITE_API_PROXY_TARGET`). Adresa e API-së vendoset vetëm në
`src/services/api.ts` përmes `VITE_API_URL`.

## Faqet

| Rruga                 | Faqja                         | Moduli               |
| --------------------- | ----------------------------- | -------------------- |
| `/`                   | Ballina                       | E përbashkët         |
| `/raportimet`         | Raportimet publike + filtrat  | Raportimi            |
| `/raportimet/raporto` | Raporto ndotje (UC-01)        | Raportimi            |
| `/kontakto`           | Kontakti                      | E përbashkët         |

## Kontrata e API-së që përdor frontend-i

| Metoda | Rruga          | Përshkrimi                                                                                                                                                                |
| ------ | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GET    | `/api/reports` | Lista publike (`getPublic`): vetëm `Verified`/`Resolved`. Query: `municipality`, `type`, `page`, `pageSize` (1–100). Kthen `ReportDto[]`.                                   |
| POST   | `/api/reports` | Dorëzimi (`submit`), `multipart/form-data`: `title`, `description`, `type`, `municipality`, `address`, `latitude?`, `longitude?`, `images[]` (0–5, JPG/PNG/WebP ≤ 5 MB). JWT. Kthen `201 ReportDto`. |
| POST   | `/api/contact` | Mesazhi i kontaktit (JSON): `name`, `email`, `subject`, `message`. Kthen `201`.                           |

`ReportDto`: `id, title, description, type, status, municipality, address, latitude, longitude, images[{id,url}], createdAt`.
Gabimet lexohen nga fusha `message` e përgjigjes JSON.

Token-i JWT lexohet nga `localStorage` (`ekokosova_token`) – vendoset nga autentifikimi i përbashkët.

## Struktura

```
src/
  pages/                      faqet (një skedar për çdo rrugë)
    Ballina.tsx               ballina e plotë në një skedar
    Kontakto.tsx              formulari i kontaktit
    NotFound.tsx
    raportimi/
      Raportimet.tsx          filtrat + lista e raporteve
      RaportoNdotje.tsx       formulari i raportit (gjendja dhe dërgimi)

  components/
    layout/                   Navbar, Footer, Layout, Logo, navigation.ts
    reports/                  ReportList (ngarkimi + gjendjet), ReportCard, ReportFilters,
                              ReportDetailsDialog, badges
    raporto/                  pjesët e formularit: TypePicker, LocationFields, ImagePicker, SubmitSuccess
    ui/                       elementet e përbashkëta: Icon, Alert, Spinner, EmptyState,
                              FormField, PageHeader

  services/                   komunikimi me backend-in
    api.ts                    request(), ApiError, mesazhet e gabimeve, token-i
    reportService.ts          getPublicReports(), submitReport()
    contactService.ts         sendContactMessage()

  hooks/usePublicReports.ts   ngarkon raportet faqe pas faqe
  types/                      report.ts, contact.ts
  constants/                  municipalities.ts (38 komunat), reporting.ts (llojet, statuset, rregullat)
  utils/                      validation.ts (validimi i formularëve), format.ts (data, madhësia e skedarit)
```

Rrjedha e të dhënave: **faqja → komponenti → hook/service → api.ts → backend**.
