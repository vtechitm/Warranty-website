# Vtech – Nền tảng truy xuất nguồn gốc xuất xứ

**Truy xuất nguồn gốc xuất xứ phôi răng sứ chính hãng**

Multi-brand origin-traceability platform for Vtech Dental Supply, dental laboratories, clinics and patients (Origin, Origin Beyond Plus, Elite Zirconia, Overneer, …).

Vtech generates codes + QR cards in advance and hands them to the card printer; cards are distributed freely (they are **not** assigned to labs). Labs **buy blanks** — Vtech records the purchase as **tooth units per product** for that lab. A lab authorized for the brand scans any unused card and activates it with patient / clinic / tooth data **and the warranty they provide** (duration pre-filled with Vtech's suggestion for the blank, editable by the lab) → patients scan the same QR and see a digital certificate of origin: genuine blank, brand, origin, the authorized lab, and the lab's warranty. The QR never changes. **Vtech certifies origin; the warranty is the laboratory's.**

| Area | URL | Users |
| --- | --- | --- |
| Super Admin portal | `/admin` | SUPER_ADMIN, BRAND_ADMIN |
| Laboratory portal (mobile-first) | `/lab` | LAB_ADMIN, LAB_STAFF |
| Brand page (origindental.vn style) | brand domain `/`, or `/b/{slug}` | anyone — content edited at `/admin/brands/{id}/landing` |
| Public passport (QR landing) | `/w/{code}` | anyone; private section after patient verification |
| Lookup widget for brand sites | `/embed/lookup?brand=origin` | iframe |
| REST API v1 + OpenAPI | `/api/v1/*`, `/api/v1/openapi.json` | web, brand sites, future apps |

Architecture, data model, permission matrix and security design: **[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)**.

## Stack

Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · PostgreSQL 16 · Prisma 6 · zod · jose · pdf-lib (+ Be Vietnam Pro font, full Vietnamese Unicode) · qrcode · exceljs · jszip · html5-qrcode · aws4fetch (S3-compatible storage) · Vitest · Playwright. Auth is implemented in-house (scrypt + DB sessions for web, JWT + rotating refresh tokens for mobile) so the same API serves browsers and native apps.

## Local development

Requirements: Node 22+ (tested on 24), Docker.

```bash
cp .env.example .env              # adjust if needed
docker compose -f docker-compose.dev.yml up -d   # Postgres on localhost:55450
npm install
npx prisma migrate deploy         # or: npm run db:migrate (creates new migrations)
npm run db:seed                   # demo brands, labs, batches & sample warranties
npm run dev                       # http://localhost:3000
```

If port 3000 is taken: `npx next dev -p 3100`, and set `APP_URL` accordingly **before** generating batches (the QR base URL is frozen per batch).

Seed accounts (passwords come from `SEED_ADMIN_PASSWORD` / `SEED_LAB_PASSWORD` in `.env`):

| Email | Role |
| --- | --- |
| `admin@vtech.local` | Super admin |
| `lab-a@vtech.local` | Lab admin — Labo Răng Sứ Sài Gòn (Origin, Elite) |
| `staff-a@vtech.local` | Lab staff — same lab |
| `lab-b@vtech.local` | Lab admin — Labo Hà Nội Dental (Origin, Overneer) |

The seed prints sample QR URLs for every state (active, pending installation, expired, revoked, not activated) and the patient access code of the active one.

### Main flow to try

1. `/admin/batches` → **Sinh lô mã mới** (e.g. 10,000 codes; > 2,000 run in background).
2. **Đơn vị răng** → **Cấp đơn vị răng** (lab, product, units, invoice no.) or import a sheet of sales. Batch page → **In nhãn QR (PDF)**, ZIP PNG/SVG, Excel with QR pictures, and **Tải gói dữ liệu in** — a ZIP for the card printer: Excel with one QR picture per code, `du-lieu-in.csv` for data merge (InDesign / CorelDRAW / BarTender; `@anh_qr` = image path), QR PNG + SVG files and printing instructions (`HUONG-DAN-NHA-IN.txt`).
3. Log in as a lab → **QUÉT QR – KÍCH HOẠT BẢO HÀNH** (camera needs HTTPS or localhost) or **NHẬP MÃ BẢO HÀNH**.
4. Fill patient, clinic (searchable), **number of teeth** (required; the FDI chart is optional and must match), dates, **the lab's warranty duration** (pre-filled with the product's suggestion) → **KÍCH HOẠT**. The teeth are deducted from the lab's units for that product; with too few units left the card cannot be activated. The success screen shows the QR, PDF certificate and the patient access code.
5. Open `/w/{code}` on a phone → certificate of origin + "Bảo hành do labo cung cấp"; **Xác thực để xem hồ sơ** with the access code, the phone number, or a **Mã OTP** sent to that phone (dev: the code is printed in the server log) → private details, PDF.

### Phase 2 features

* **Code format** — 2-letter brand prefix + 8 random digits, e.g. `OR48291037` (easy to read out and type; spaces/hyphens are ignored when typed). Digits are random, not sequential, so one card cannot be used to guess others; the print order is the separate `serial`. Uniqueness is enforced by the database. Old demo codes (`ORG26-K8M4P2X9`) still work.

* **Excel / CSV import of assignments** — `/admin/batches` → **Nhập cấp mã (Excel/CSV)**. Upload a sheet with columns *Mã bảo hành* + *Mã labo* (or `code`,`lab`; no header = column A/B). Every row is validated (format, existence, duplicates, activated/revoked, lab exists/active/authorized for the brand, re-assignment warning) in a preview that writes nothing; **Xác nhận** re-validates and assigns each lab's group through the same `assignCodes()` as manual assignment (history + audit). Max 10,000 rows / 5 MB.
* **Tooth units (v4)** — `UnitBalance` (lab × product) + append-only `UnitLedgerEntry` (ALLOCATION / ACTIVATION / REFUND / ADJUSTMENT). Activation consumes the case's unit count with a conditional `UPDATE … WHERE balance >= n` in the activation transaction (plus a `CHECK balance >= 0`), so concurrent activations never overspend. Revoking an activated card refunds its units, reinstating takes them again, correcting the unit count settles the difference. Admin: **Đơn vị răng** (balances, allocate, adjust, history, Excel/CSV import of sales). Lab: dashboard + **Đơn vị răng** page. Code → lab assignment (and its Excel import) was removed.
* **Brand self-service onboarding** — Vtech creates a brand and a *brand admin* account for the brand's media team; they then follow **Thương hiệu → Thiết lập**, a 7-step checklist computed from real data (identity, products & origin, brand page, own domain with DNS instructions A + TXT, automatic HTTPS check, authorized labs, first batch printing the brand domain). Brand admins may edit identity and domains of their own brands only. Process for media: [docs/QUY-TRINH-THIET-LAP-THUONG-HIEU.md](docs/QUY-TRINH-THIET-LAP-THUONG-HIEU.md).
* **Brand pages** — each brand gets a public page in the style of origindental.vn: rotating banners, code lookup opened from the header button, verification steps, brand story, origin & certifications, products, warranty info & care, testimonials, partners, FAQ, contact, SEO. Content and images are entered in **Thương hiệu → Trang thương hiệu** (super admin, or brand admin for own brands); empty sections are hidden. Images are uploaded (JPG/PNG/WebP ≤ 5 MB, checked by content) and served publicly with long caching. Media brief: [docs/BRIEF-MEDIA-TRANG-THUONG-HIEU.md](docs/BRIEF-MEDIA-TRANG-THUONG-HIEU.md).
* **Traceability model** — products carry *product information* (material, **origin**, care instructions, **suggested** warranty duration). The lab chooses the actual warranty at activation (1–600 months) and can correct it later (audited). Warranty claims are **not** part of the platform: the claim UI and endpoints were removed; the claim/photo service layer and tables (`WarrantyClaim`, object storage) remain dormant and tested in case the feature returns.
* **Claim photos (dormant)** — object storage (`STORAGE_DRIVER=local|s3`) and content-validated photo handling are implemented in `services/claim-images.ts` but have no HTTP/UI entry point while claims are disabled.
* **Phone OTP verification** — `OTP_PROVIDER=console` (dev, logs the code), `zalo` / `sms` (stubs to finish in `src/server/otp.ts`), `disabled`. The patient types the registered phone, receives a 6-digit code (5 min, single use, 5 tries), then verifies.

### Clinic rewards ("Tích điểm nha khoa Ceramill")

Off until a super admin switches it on; while off, the clinic pages, the lab's order pages and their APIs answer 404.

1. `/admin/rewards` (super admin): points per tooth per product, the date from which activated cards count, waiting days, expiry, monthly cap, terms, then the switch (asks to confirm legal approval). `/admin/rewards/gifts`: gifts and stock.
2. `/nha-khoa` (or `/b/ceramill/nha-khoa`): public page; a clinic signs in with its phone number and a code (dev: printed in the server log).
3. The clinic scans an activated card, or orders teeth from a lab that opted in at `/lab/orders`. The lab activates the card from the order; the clinic confirms receipt; the points are credited once.
4. Gift requests, disputes, clinic accounts, orders and the Excel export are under `/admin/rewards`.

Sending real codes needs `CLINIC_OTP_PROVIDER=zalo` and the `ZALO_*` values. Without them nothing is sent, and the sign-in page says so.

## Tests

Tests run against a **separate** database (`TEST_DATABASE_URL`, wiped on every run):

```bash
npm test          # vitest: migrations are applied automatically
npm run typecheck
```

Covered (39 tests): Phase 2 — CSV/XLSX import preview & confirm (all error cases, nothing written until valid), claim-photo validation by content, multipart upload + access control on image download, cleanup on failure, S3 request signing, phone OTP (registered phone only, hashed, single use, cooldown, send cap, shared lockout, unavailable when disabled). Phase 1 — 1,000-code generation & uniqueness, stable URLs, unactivated public state, assignment, activation, cross-lab rejection, expiration calculation, duplicate & **concurrent** activation, expired / revoked display, privacy of public data & patient verification (incl. lockout), brand-admin data minimization, PDF content (text extracted from the generated PDF), policy-version retention, claim workflow, login / lockout / refresh-token reuse detection, CSRF origin check, OpenAPI ↔ routes consistency, date math.

`scripts/render-samples.ts` renders a certificate and label sheets for visual review.

### End-to-end (Playwright)

```bash
npx playwright install chromium   # once
npm run test:e2e
```

Uses its own database (`E2E_DATABASE_URL`, default `warranty_e2e` next to the test DB — emptied and re-seeded with the demo seed on every run) and starts its own dev server on port `E2E_PORT` (default 3200, build dir `.next-e2e`), so it can run while a normal dev server is up. The spec (`e2e/main-flow.spec.ts`) covers: admin logs in → generates a 5-code batch → assigns it to Labo Răng Sứ Sài Gòn → lab logs in → enters a code manually → fills patient / clinic / FDI teeth / dates / consent → **KÍCH HOẠT** → anonymous patient opens `/w/{code}`, sees the ACTIVE certificate without personal data, verifies with the access code from the success screen and sees the private record.

`e2e/rewards.spec.ts` covers the clinic rewards on 360 px phones, from switch-off to a delivered gift and an upheld dispute (`e2e/rewards-seed.ts` adds a Ceramill brand to that database).

## API

* Base: `/api/v1`, JSON. Success `{ "data": … }`, error `{ "error": { "code", "reason?", "message", "details?" } }`, header `API-Version: 1`.
* Web: `POST /api/v1/auth/login` sets an httpOnly cookie. Mobile: `{"client":"mobile"}` returns `accessToken` (15 min) + `refreshToken` (single use, rotate via `POST /api/v1/auth/refresh`).
* Spec: `GET /api/v1/openapi.json` (import into Swagger UI / Postman / codegen for React Native or Flutter).

## Production deployment (single VPS)

```bash
# on the server (Ubuntu + Docker Engine + compose plugin)
git clone <repo> vtech-warranty && cd vtech-warranty
cp .env.production.example .env.production
#   fill: domains, POSTGRES_PASSWORD, AUTH_SECRET, HASH_PEPPER, DATA_ENCRYPTION_KEY
docker compose --env-file .env.production up -d --build
```

**Server that already runs a reverse proxy** (e.g. another project's Caddy on 80/443): use `docker-compose.external-proxy.yml` instead — it starts only `db`, `app` (joined to the proxy's network as `warranty-app`, set `PROXY_NETWORK`) and `backup`. Paste `docker/Caddyfile.shared-snippet` into the existing Caddyfile (platform domain + optional on-demand TLS for brand domains), validate, reload.

```bash
docker compose -f docker-compose.external-proxy.yml --env-file .env.production up -d --build
```

* `app` runs `prisma migrate deploy` on start, then the Next.js standalone server (non-root, healthcheck `/api/health`).
* `caddy` terminates HTTPS with automatic Let's Encrypt certificates for `PRIMARY_DOMAIN`, and on-demand certificates for configured brand domains only.
* `db` is not exposed publicly. `backup` writes a nightly `pg_dump` and an archive of the uploaded pictures to `./backups` (keep `BACKUP_KEEP_DAYS`) — sync that folder off-site.
* Claim photos: with `STORAGE_DRIVER=local` they live in the `uploads` Docker volume (included in the nightly backup); for anything beyond one server use `STORAGE_DRIVER=s3` with a private bucket (Cloudflare R2, AWS S3, MinIO…). Objects are never public — the app streams them after an access check.
* Phone OTP is `disabled` by default in production (the console provider is refused there); set `OTP_PROVIDER=zalo|sms` once that provider is implemented.
* Clinic sign-in codes (`CLINIC_OTP_PROVIDER`) are `disabled` by default in production as well; set `zalo` with the `ZALO_*` values before switching the rewards programme on.
* Never run the demo seed in production (it refuses unless `--force`).

First super admin on a fresh production database:

```bash
docker compose --env-file .env.production run --rm \
  -e ADMIN_EMAIL=you@vtechdental.vn -e ADMIN_NAME="Vtech Admin" \
  app node scripts/create-admin.mjs
```

It prints a one-time invitation link (`/invite/…`) to set the password.

Brand domains: add the hostname under **Thương hiệu → Tên miền**, create the DNS `A` record to the VPS and the TXT record `_vtech-verify.<host>` shown in the UI, then click **Xác minh**. Mark it primary so new batches print that domain.

**Important**: `DATA_ENCRYPTION_KEY` encrypts patient phone numbers and access codes. Back it up in a password manager; losing or changing it makes that data unreadable.

## Project layout

```
prisma/              schema, migrations, seed
src/server/          auth, services (business logic), pdf, http wrapper, validation, openapi
src/app/api/v1/      REST endpoints (thin wrappers over services)
src/app/admin|lab|w/ UIs
src/components/      UI primitives, tooth chart, shared views
tests/               vitest integration tests
e2e/                 Playwright end-to-end tests (npm run test:e2e)
docker/              entrypoint, Caddyfile, backup script
```

## Compliance notes (Vietnam)

The platform is designed for review under Nghị định 13/2023/NĐ-CP on personal data protection: data minimization on public pages, explicit consent confirmation at activation (`consentAt`, `consentVersion`), encryption of contact data at rest, access logging, role-based access and backups. A legal review of the consent text and data-retention policy is still required before go-live; warranty durations in the seed are sample values, not commercial commitments.
