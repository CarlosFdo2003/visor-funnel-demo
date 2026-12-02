# Operations Funnel · Live demo

**Live:** https://visor-funnel-demo.vercel.app

A public demo, **with fictional data**, of an internal tool I built for **Platam Pay Cuotas**, one of the products of [Platam](https://platam.co), a Colombian fintech. Platam Pay Cuotas lets small businesses (bakeries, garment workshops, restaurants…) acquire **productive assets**, such as machinery and equipment, and pay for them in monthly installments.

The app follows every loan application through 8 stages, from credit approval to collections, and **automatically flags when someone skips a step that protects the money**. Examples: disbursing without a signed collateral agreement, or activating a loan for an asset the client says they never received.

Every view has a **"What this prevents"** card that explains the business reason behind it, and the Funnel has a guided tour on first visit.

## What's in the demo

| View | What it does |
| --- | --- |
| **Home** | Count per stage with an owner for each, plus active risks, overdue loans and overdue disbursements |
| **Funnel (8 stages)** | Inline editing, activation, marking disbursements, pre-filled WhatsApp nudges to sales reps, and a delivery-evidence checklist |
| **Risks** | 7 skipped-step detection rules sorted by severity, with a toggle for legacy loans |
| **Stats** | Portfolio by partner, filtering by disbursement date and grouping by brand |
| **Loan file** | Full history: timeline with skipped stages, documents, disbursement and payments |

**Actions actually work**:
- Activating an application creates the loan and moves it to Disbursement.
- Marking it disbursed moves it to Collections.
- Completing the asset data advances the application to the next stage.
- Risks appear and disappear as the state of each application changes.

Everything is stored in your browser's `localStorage`. "Reset demo" restores the original data.

## Architecture

**In production:**

```
Google Sheets (operational source) ⇄ sync (Apps Script cron + FastAPI) ⇄ Supabase (Postgres)
                                                                       │
                     SQL views: v_etapa_activa · v_riesgos · v_stats_partner
                                                                       │
                React + TypeScript (Vite, TanStack Query, Tailwind) ← FastAPI on Vercel
                                                                       │
                       Synchronous writes to Supabase + Sheet · Make webhooks
```

**Automations around the funnel** (in production):
- **Contracts and certificates**: Make generates them from the application data through the ZapSign API and emails them to the client for e-signature. Signed documents sync back to the dashboard automatically.
- **Asset data** (type, model, serial number, value): filled in inline on the dashboard, or by the sales rep through a form they receive by email. Submissions land in the dashboard automatically.
- **Activation**: the "Activate" button fires a Make webhook that creates the loan and notifies Treasury.

**In this demo**, the backend is replaced by [`src/demo/`](src/demo):
- [`seed.ts`](src/demo/seed.ts) generates the fictional data from a fixed seed. Dates are relative to today, so delinquency and overdue disbursements always look current.
- [`engine.ts`](src/demo/engine.ts) reimplements the SQL views and write services, rule by rule.
- [`mockServer.ts`](src/demo/mockServer.ts) exposes the same routes and payloads as the real API, with simulated latency.

The frontend is the same as in production. The only point where the two differ is [`src/lib/api.ts`](src/lib/api.ts).

> Internal identifiers (`etapa`, `solicitud`, `desembolso`…) are kept in Spanish, as in the production codebase. The UI is in English.

## Run locally

```bash
npm install
npm run dev
```

---

All names, ID numbers, phone numbers, amounts and documents are fictional. The Platam brand is used for portfolio purposes.
