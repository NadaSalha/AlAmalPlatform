# AlAmal Platform (منصة الأمل)

A platform that supports people who lost limbs in the war. It connects three groups:

- **Patients** register, upload their medical reports and request a prosthetic limb.
- **Organizations** (clinics, NGOs, prosthetic centers) manage their prosthetic inventory, review patient requests, assign prosthetics to patients, and run fundraising campaigns.
- **Donors** browse active campaigns and donate to them by card through Stripe.

## How it works

1. A user signs in with their email. They get a one-time code (OTP) and a magic link by email, so no password is needed.
2. On first sign-in, the user picks a role: Patient, Organization or Donor.
3. The user fills in the registration form for that role and lands on their dashboard.

| Role | What they can do |
|------|------------------|
| Patient | Register (age, city, disability type and percentage, medical report). Request a prosthetic. Follow and edit the request. |
| Organization | Register with address, registration certificate and professional license. Manage prosthetic inventory. Accept, reject or assign patient requests. Create, edit and delete campaigns. |
| Donor | See active campaigns. Donate with Stripe. See their donation history. |

A request moves through these statuses: `PENDING` → `INPROGRESS` → `ASSIGNED` → `COMPLETED` (or `REJECTED`).

## Tech stack

| Part | Technology |
|------|-----------|
| Frontend | Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS 4, React Hook Form + Zod, Framer Motion, Stripe Elements |
| Backend | Node.js, Express 5 (ES modules), Prisma ORM, Zod validation, JWT in cookies |
| Database | PostgreSQL |
| File uploads | Multer + Cloudinary |
| Email | Brevo API (OTP and magic link) |
| Payments | Stripe |

## Project structure

```
AlAmal-Platform1/
├── backend/
│   ├── prisma/schema.prisma     # Database models
│   └── src/
│       ├── index.js             # Server entry point
│       ├── app.js               # Express app and routes
│       ├── config/              # DB, Cloudinary, mailer
│       ├── controllers/         # Request handlers
│       ├── services/            # Business logic
│       ├── routes/              # API routes
│       ├── middlewares/         # Auth, validation, upload, errors
│       ├── validation/          # Zod schemas
│       └── scripts/seed.js      # Sample data
└── frontend/
    └── src/
        ├── app/
        │   ├── page.tsx         # Landing page
        │   ├── pages/auth/      # Login, magic link, choose role
        │   ├── pages/forms/     # Patient / organization / donor sign-up forms
        │   ├── pages/dashboards/# Patient / organization / donor dashboards
        │   ├── components/      # UI components
        │   ├── hooks/           # Data-fetching hooks
        │   └── validation/      # Zod schemas
        ├── lib/api.ts           # API helpers
        └── types/
```

## Data model

- **User**: email (`username`), role, status. Has one Patient, Organization or Donor profile.
- **EmailVerifications**: OTP codes and magic-link tokens.
- **Patient**: personal info, disability type and percentage, medical report URL.
- **Organization**: name, type, address, documents.
- **Prosthetic_Inventory**: prosthetics an organization has (type, quantity, granted or not).
- **Request**: a patient's prosthetic request, linked to an organization and an inventory item.
- **Campaigns**: fundraising campaigns by an organization (target and collected amount, dates, status).
- **Donor** and **Donations**: donors and their Stripe payments to campaigns.

## API overview

All routes start with `/api`.

| Prefix | Main endpoints |
|--------|---------------|
| `/otp` | `POST /request`, `POST /verify`, `POST /magic-link` |
| `/roles` | `POST /assign-role` |
| `/logout` | `POST /` |
| `/patient` | `POST /register`, `POST /upload-patient-files`, `GET /prosthetic`, `GET` / `PUT /requestDetails` |
| `/organizations` | `POST /`, `POST /upload`, `GET /:id`, `GET /by-user/:userId`, `GET /:id/documents` |
| `/prosthetics` | `POST /create`, `POST /update`, `POST /delete`, `GET /organization/:id/granted`, `GET /:id/recent/inventory` |
| `/requests` | `GET /recent`, `GET /:id/recent`, `PUT /:id/status` |
| `/campaigns` | `GET /:orgId`, `GET /:id/recent/campaigns`, `GET /:id/active/campaigns`, `POST /`, `PUT /:id`, `DELETE /:id`, `POST /upload` |
| `/donor` | `POST /form`, `GET /dashboard`, `GET /my-donations`, `POST /create-payment`, `POST /confirm-donation`, `GET /by-user/:userId` |

## Getting started

### Requirements

- Node.js 18 or newer
- PostgreSQL
- Accounts for Cloudinary, Brevo and Stripe (test mode is fine)

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env      # then fill in the values
npx prisma migrate dev    # create the database tables
npm run seed              # optional: add sample data
npm run dev               # runs on http://localhost:5000
```

Backend environment variables (`backend/.env`):

| Variable | Purpose |
|----------|---------|
| `DATABASE_URL` | PostgreSQL connection string |
| `PORT` | Server port (default `5000`) |
| `FRONTEND_BASE_URL` | Frontend URL, used for CORS and magic links |
| `JWT_SECRET` | Secret for signing auth tokens |
| `EMAIL_USER` | Sender email address |
| `BREVO2_API_KEY` | Brevo API key for sending emails |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Cloudinary file storage |
| `STRIPE_SECRET_KEY` | Stripe secret key |

### 2. Frontend

```bash
cd frontend
npm install
npm run dev               # runs on http://localhost:3000
```

Frontend environment variables (`frontend/.env.local`):

| Variable | Purpose |
|----------|---------|
| `NEXT_PUBLIC_API_URL` | Backend URL, for example `http://localhost:5000` |
| `NEXT_PUBLIC_API_BASE` | Backend URL used by `src/lib/api.ts` (same value) |
| `NEXT_PUBLIC_BACKEND_URL` | Backend URL (same value) |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key |

## Team

Built by the Yaffa Solutions training team.
