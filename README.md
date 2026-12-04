# স্বাস্থ্যসেবা AI · ShasthoSheba AI

**Intelligent healthcare access & emergency coordination for Bangladesh.**
Aethermind 2026 · Medical & Healthcare · Round 1 frontend prototype.

**Live demo:** https://dr-one-sable.vercel.app/

ShasthoSheba AI is one trusted access layer that helps people in Bangladesh find the right
next step in care: a safe bilingual AI navigator, medicine availability at nearby
pharmacies, verified doctors, private blood requests to verified facilities, and a private
health wallet with consent-based sharing.

> **Round 1 scope:** this repository contains the **frontend prototype only**. There is no
> backend, database or third-party integration code. All provider, stock, facility and
> availability data is **demo data**, labelled in the UI. The AI Navigator in Round 1 is a
> local rule-based simulation; no LLM API is called.

> ShasthoSheba AI is **not** an emergency service, hospital, pharmacy, blood bank or doctor.
> In an emergency call **999**.

## Features (Round 1 prototype)

| Module | Route | What it shows |
|---|---|---|
| Landing | `/` | Product overview, safety principles |
| Welcome | `/welcome` | Language choice, phone + mock OTP sign-in |
| Home | `/home` | AI ask box, emergency card, quick services, recent requests |
| HealthGuide AI | `/assistant` | Bilingual navigation chat, emergency escalation, sources, confirm-before-action |
| MediFind | `/medicines` | Brand/generic search, pharmacy stock status with last-updated time, availability request |
| DoctorConnect | `/doctors` | Verified doctors, specialty filters, appointment request |
| BloodLink | `/blood` | Blood request form, duplicate protection, status timeline |
| Health Wallet | `/records` | Private records, share with a doctor (purpose + expiry), revoke, access log |
| Pharmacy console | `/provider` | Staff confirm/decline requests, update stock |
| Admin | `/admin` | Provider verification queue with evidence checklist |

## Tech stack

- **Next.js 16** (App Router, `output: "export"` static site) + **React 19** + **TypeScript** (strict)
- **Tailwind CSS v4** with design tokens matching the Figma file
- **Zustand** (language + demo session), **lucide-react** icons, **clsx**
- Font: **Hind Siliguri** (Bangla + Latin) via `next/font`
- Deploy: Vercel / Netlify / GitHub Pages (static `out/` folder)

## Run the prototype

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static site in ./out
npm run lint
```

Demo tips: on `/welcome` use **"Continue as demo user"** (or any `01XXXXXXXXX` number and
any 6-digit code). Use **Profile → Demo tools** to open the pharmacy/admin consoles or to
reset demo data. Data persists in your browser's localStorage only.

## Architecture

```
src/
  app/                 routes only (thin pages)
    page.tsx           landing
    welcome/           onboarding
    (app)/             signed-in area — shared AppShell layout
      home/ assistant/ doctors/ medicines/ blood/ records/ provider/ admin/ profile/
  components/
    ui/                design-system kit (Button, Card, Chip, Field, Modal, ...)
    layout/            AppShell, Sidebar, TopBar, BottomNav, EmergencyCard, ...
    <module>/          one folder per feature module
  services/            data access layer — the only thing pages call
    types.ts           service interfaces (Round 2 API keeps the same contract)
    mock/              Round 1 implementation: demo data + localStorage
    index.ts           single switch point: mock → API in Round 2
  mocks/               demo data (fictional names only)
  types/domain.ts      domain types mirroring the blueprint data model
  i18n/                useT() + one message file per module (bn + en)
  store/session.ts     language + demo session (Zustand)
  lib/                 helpers (time, search normalisation, stock status, useAsync)
```

Rules: pages stay thin; components never fetch or read mocks directly — they call
`services`; all text comes from `src/i18n/messages/*`; colours come from tokens in
`globals.css`; stock labels always come from `deriveStockStatus()` so stale data is never
shown as confirmed.

## Design

Figma: ShasthoSheba AI — Round 1 Prototype (mobile screens, desktop screens, design
system). The coded UI follows the same tokens, type and components.

## AI tools, APIs and libraries disclosure

**AI tools used**
- **Claude (Anthropic) via Claude Code** — architecture and pipeline planning, the Figma
  design (generated through the Figma MCP connector), and AI-assisted coding of the
  frontend foundation. All generated code was reviewed by the team.
- **Part 2 (HealthGuide AI Navigator, `/assistant`)** — the chat screen and the local
  rule-based engine (`src/services/mock/assistant.ts`, `src/mocks/assistant-knowledge.ts`)
  were written with Claude via Claude Code and reviewed by the team.
- **Part 3 (MediFind `/medicines`, DoctorConnect `/doctors`, Pharmacy console `/provider`)** —
  screens in `src/components/medicines`, `doctors` and `provider` were written with Claude
  via Claude Code and reviewed by the team.
- Team members may use additional AI assistants; each is listed here before submission.

**APIs**
- None in Round 1. No LLM, maps, SMS or database API is called. Directions links open
  OpenStreetMap search in a new tab.

**Libraries**
- next, react, react-dom, tailwindcss, @tailwindcss/turbopack, zustand, lucide-react
  (ISC), clsx, typescript, eslint, eslint-config-next.
- Font: Hind Siliguri (Google Fonts, SIL Open Font License), self-hosted at build time.

## Team

4 members. See the team handbook PDF for module ownership (Parts 1–4).
