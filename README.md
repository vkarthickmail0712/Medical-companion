# Manithaneeyam — Post-Treatment Recovery, Care Companion & NHCX Claims Platform

Manithaneeyam combines an on-demand **Personal Health Companion & Hospital Attender** booking app for Chennai with a **multi-role Post-Treatment Recovery & Healthcare Claims Tracking Platform** aligned with India's **ABDM / ABHA** identifiers and **NHCX (National Health Claims Exchange)** FHIR-style workflows.

## Architecture Overview

- **Frontend:** React 19 + Vite 8 + Tailwind CSS v4 + TypeScript 7 + Recharts (`src/components/recovery/*`, `src/components/care/*`)
- **Backend:** Express (`server.ts`) hosting Vite in development and static `dist/` in production, plus server-side `@google/genai` routes:
  - `POST /api/scan-report` — Lab, X-ray, urine, prescription, and ABHA medical report OCR extraction
  - `POST /api/scan-discharge` — Discharge summary extraction for recovery plan onboarding
  - `POST /api/care-chat` — AI Physiotherapy, home-assist, and hospital department care guide
- **Runtime Persistence:** Firebase Auth (Google Sign-In) + Firestore Enterprise (owner-isolated security rules in `firestore.rules`) with automatic `localStorage` fallback for instant offline/signed-out preview
- **Relational Blueprint (Reference):** Full 15-table PostgreSQL / Prisma schema + Supabase RLS policies in `docs/prisma-schema.prisma`, `docs/rls-policies.sql`, and inside **Recovery → Admin → Prisma / SQL Schema**.

## Environment Variables

Copy `.env.example` and configure runtime secrets in your platform secrets panel (never commit secrets):

- `GEMINI_API_KEY` — Required for `/api/scan-report`, `/api/scan-discharge`, and `/api/care-chat`
- `APP_URL` — Public base URL for self-referential links
- `PORT` — Server port (defaults to `3000`)

## Commands

```bash
npm install        # Install dependencies
npm run dev        # Start Express + Vite dev server on port 3000
npm run lint       # Run TypeScript type check (tsc --noEmit)
npm run build      # Build production frontend bundle to dist/
npm run start      # Run production server (node server.ts)
```

## Reference PostgreSQL / Prisma Setup (Optional Migration)

If migrating the Recovery & Claims workspace from Firestore + local fallback to PostgreSQL / Supabase:

```bash
# Copy docs/prisma-schema.prisma to prisma/schema.prisma
npx prisma migrate dev --name init_recovery_platform
# Apply docs/rls-policies.sql in Supabase SQL Editor or psql
```

## Demo Roles (Instant Role Switcher)

Open the **Recovery** tab and use the Role Switcher bar to test all 5 roles with zero login blockers:

| Role | Demo User | Key Workflows |
| --- | --- | --- |
| `patient` | Aravindhan K. (`91-4821-7745-0192`) | Onboarding, Day 0–42 timeline, checklist, red-flag check-in, NHCX claim stepper, query doc upload, expense CSV/print packet |
| `caregiver` | Lakshmi Aravindhan | Read-only family view with active reminders banner |
| `hospital_submitter` | Dr. Meenakshi Sundaram | Red/Amber/Green triage board, wound photo audit, pain/temp chart, assign customized plan & meds, NHCX claim & FHIR JSON desk |
| `insurance_tpa` | Raghavendra Rao (TPA) | Claims queue with SLA countdown clocks, raise itemized queries, approve/partial/reject with clause citations |
| `super_admin` | Clinical Governance Lead | Full Protocol CMS (CRUD, milestones, red flags, links), HFR/HPR/IRDAI verification, Recharts analytics, DPDP audit log CSV, Prisma/RLS viewer |

## Production Integration Swap-Points

- **ABDM / ABHA & NHCX Gateways:** Replace preview schema builders in `src/lib/recoveryEngine.ts` with accredited ABDM/NHCX sandbox OAuth & FHIR submission APIs.
- **Notifications (Push / SMS / WhatsApp):** Implement provider keys inside `dispatchNotificationLog()` in `src/lib/recoveryEngine.ts` (FCM, Twilio/MSG91, WhatsApp Business Cloud API).
- **Supabase Auth / PostgreSQL RLS:** Swap `localStorage` / Firestore sync hooks in `src/components/recovery/RecoveryHub.tsx` with Supabase client queries backed by `docs/rls-policies.sql`.
- **Private Medical Storage:** Store wound photos and discharge PDFs in signed private object storage (GCS / S3 / Supabase private bucket) rather than browser data URLs.

## Safety & Clinical Disclaimer

All automated recovery protocols, physiotherapy chat replies, and red-flag rules are informational templates only. Treating physicians' discharge prescriptions override template defaults. Live government ABDM, NHCX, and OTP gateways require official onboarding credentials.
