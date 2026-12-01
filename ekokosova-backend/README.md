# EkoKosova – Backend (Raportimi + Kontakti)

Node.js + Express + TypeScript, Prisma, PostgreSQL. I ndërtuar sipas Clean Architecture të dokumentit
`EkoKosova_Dokumentimi.docx` (§4.2.1, §5.1).

## Nisja lokale

```bash
npm install
cp .env.example .env          # vendosni fjalëkalimin e DB-së dhe JWT_SECRET
docker compose up -d          # PostgreSQL në portin 5434
npx prisma migrate dev        # krijon tabelat
npm run dev                   # http://localhost:3000
```

Frontend-i (`ekokosova-frontend`) e dërgon `/api` te `http://localhost:3000`, prandaj mjafton të nisen të dy.

Moduli i kyçjes (Auth) nuk është pjesë e kësaj detyre. Për të provuar dërgimin e raportit:

```bash
npm run dev:token
```

Komanda krijon një përdorues test dhe shfaq rreshtin që duhet ngjitur në Console të shfletuesit.

Fotografitë ruhen në Cloudinary nëse është vendosur `CLOUDINARY_URL`, përndryshe në dosjen lokale `uploads/`.

## API

| Metoda | Rruga               | Auth | Përshkrimi                                                                               |
| ------ | ------------------- | ---- | ---------------------------------------------------------------------------------------- |
| GET    | `/api/reports`      | –    | Raportet publike (vetëm `Verified` dhe `Resolved`). `municipality`, `type`, `page`, `pageSize` (1–100) |
| POST   | `/api/reports`      | JWT  | Raport i ri (multipart): `title`, `description`, `type`, `municipality`, `address`, `latitude?`, `longitude?`, `images[]` (0–5, JPG/PNG/WebP, ≤ 5 MB) |
| PUT    | `/api/reports/:id`  | JWT  | Ndryshon titullin/përshkrimin – vetëm pronari dhe vetëm kur statusi është `Submitted`    |
| DELETE | `/api/reports/:id`  | JWT  | Fshin raportin – vetëm pronari dhe vetëm kur statusi është `Submitted`                   |
| POST   | `/api/contact`      | –    | Mesazh kontakti (JSON): `name`, `email`, `subject`, `message`                            |
| POST   | `/api/auth/register`| –    | Regjistrim (JSON): `name`, `email`, `password` (≥ 8 karaktere, shkronjë e madhe dhe e vogël, numër, simbol). Kthen `{ token, user }` |
| POST   | `/api/auth/login`   | –    | Kyçje (JSON): `email`, `password`. Kthen `{ token, user }` ose 401 për kredenciale të gabuara |

Gabimet kthehen si `{ "message": "..." }` me kodet 400, 401, 403, 404, 409, 502 ose 500.

## Struktura

```
src/
  domain/              rregullat e biznesit, pa asnjë librari
    raportimi/         PollutionReport, Location, PollutionType, ReportImage, municipalities
    shqyrtimi/         ReportStatus
    common/            ContactMessage, UserRole, errors
  application/         rastet e përdorimit dhe ndërfaqet (ports)
    raportimi/         ReportingService (Facade), IReportRepository, IImageStorage, IReportQuery, DTO
    common/            ContactService, IContactRepository, IUserQuery, ITokenService
  infrastructure/      implementimet konkrete
    raportimi/         PrismaReportRepository (Repository), CloudinaryImageStorage, LocalImageStorage
    common/            config, Prisma client, JwtTokenService, PrismaUserQuery, PrismaContactRepository
  presentation/        Express
    raportimi/         ReportsController, reports.routes
    common/            ContactController, contact.routes, authMiddleware, errorHandler
  container.ts         lidh të gjitha shtresat (Dependency Injection)
  app.ts               konfigurimi i Express
  server.ts            nisja e serverit
tests/                 teste njësie (Jest) për domain dhe ReportingService
```

Varësitë shkojnë vetëm brenda: `presentation → application → domain`, ndërsa `infrastructure` implementon
ndërfaqet e `application`. `IReportQuery` është ndërfaqja që modulet Shqyrtimi dhe Njoftimet do ta përdorin
për të lexuar raportet, pa e prekur repository-n direkt.

## Komandat

| Komanda             | Çka bën                         |
| ------------------- | ------------------------------- |
| `npm run dev`       | serveri me rinisje automatike   |
| `npm run build`     | kompajlon në `dist/`            |
| `npm start`         | nis versionin e kompajluar      |
| `npm test`          | testet me Jest                  |
| `npm run db:migrate`| krijon/aplikon migrimet         |
| `npm run dev:token` | token për përdoruesin test      |
