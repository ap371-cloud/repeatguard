<!--
  RepeatGuard
  A judge-friendly project overview. Keep claims aligned with the implementation.
-->

<div align="center">

# RepeatGuard

### From closing complaints to preventing their recurrence.

**Grievance Root-Cause Intelligence & Repeat-Complaint Prevention**

A multi-page grievance intelligence prototype that surfaces recurring complaint patterns, presents evidence-backed *probable* causes, and helps teams plan preventive actions instead of repeatedly closing the same tickets.

<br />

[![Live Demo](https://img.shields.io/badge/Live-Demo-f6d08c?style=for-the-badge&logo=vercel&logoColor=111111)](https://repeatguard.vercel.app)
[![Repository](https://img.shields.io/badge/GitHub-Source-171211?style=for-the-badge&logo=github)](https://github.com/ap371-cloud/repeatguard)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=111111)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)

<br />

*Open the live demo · Explore the code · Follow the complaint-to-prevention workflow*

</div>

---

## The problem

A complaint is marked **Resolved**. A few days later, the same road floods, the same feeder trips, or the same garbage route is missed again.

The ticket may be closed, but the underlying service failure remains.

Most basic grievance workflows focus on individual tickets. RepeatGuard focuses on the pattern **across tickets**:

- Are similar complaints appearing in the same ward or department?
- Which earlier complaints provide evidence of recurrence?
- What probable operational issue could connect these complaints?
- What preventive action could be assigned and tracked?
- Can the complaint record and its verification trail be checked later?

> **The core idea:** Complaint closure is an event. Recurrence prevention is the outcome we should work towards.

## What RepeatGuard does

RepeatGuard turns a collection of grievance records into a guided analysis workflow:

1. **Capture** a complaint through a structured intake page.
2. **Screen** it against historical records using text similarity and contextual signals.
3. **Group** related complaints into recurring patterns.
4. **Investigate** probable causes with supporting complaint evidence.
5. **Plan** a preventive action and view an explicitly labelled scenario projection.
6. **Verify** records with SHA-256 fingerprints and inspect the audit trail.

The application is a decision-support prototype. It helps surface patterns for human review; it does not autonomously decide fault, prove a root cause, or replace an officer's field investigation.

## Product tour

The interface is intentionally split into dedicated pages rather than one long dashboard. Use the persistent navigation to move through the workflow.

| Page | Route | Purpose |
|---|---|---|
| Overview | `/` | Snapshot of grievance activity, repeat patterns, and priority clusters |
| Repeat Radar | `/radar` | Compare a complaint with historical records and inspect the strongest matches |
| Root Causes | `/causes` | Explore recurring clusters, supporting records, probable causes, and suggested actions |
| Prevention | `/prevention` | Accept or undo preventive actions and compare baseline with a scenario projection |
| Citizen Intake | `/intake` | Submit a structured complaint and receive a reference |
| Grievance Queue | `/queue` | Search, filter, and review grievance records and statuses |
| Audit & Verify | `/audit` | Verify records and inspect fingerprints and logged events |

### The workflow at a glance

```mermaid
flowchart TD
    A[Citizen Intake] --> B[Grievance Record]
    B --> C[Repeat Radar]
    C --> D[Similarity Evidence]
    D --> E[Root-Cause Clusters]
    E --> F[Probable Cause + Suggested Action]
    F --> G[Prevention Board]
    G --> H[Audit & Verify]
    B --> I[Grievance Queue]
    I --> C
    H --> J[Verification Trail]
```

## Intelligence behind the interface

### 1. Text normalization and feature extraction

Complaint text is lowercased, punctuation is normalized, and whitespace is cleaned. The analysis engine extracts:

- Character trigrams, which can tolerate spelling variation and informal Hinglish wording.
- Word features for additional topical context.
- Inverse document frequency (IDF) weights to reduce the influence of features that appear in many records.

### 2. Similarity scoring

The engine compares TF-IDF-style feature vectors using **cosine similarity**. Repeat Radar also considers available context such as ward, department, asset mentions, recent similar filings, and a matching hashed citizen reference.

The displayed repeat score is a **rule-based prioritization score**, not a calibrated probability that two complaints are duplicates. The page exposes matching records and reasons so a reviewer can inspect the evidence.

### 3. Recurring-pattern clustering

Complaints in the same ward and department are compared within a bounded time window. Similar records are connected, and connected components are used to form candidate groups. Small groups are filtered before being presented as recurring cause lines.

### 4. Probable cause suggestions

Transparent keyword rules map recurring themes—such as feeder outages, missed waste pickup, water interruptions, and potholes after rain—to probable operational explanations and suggested preventive steps.

These are **hypotheses for human review**, not verified engineering findings. The evidence list is shown alongside the suggestion to make that distinction clear.

### 5. Prevention scenario

When an action is accepted, the Prevention page updates a before/after scenario. The current model assumes a **42% reduction** in repeat filings for an accepted cause line.

This is a configurable-style demonstration assumption in the current prototype, **not a measured impact result or a forecast validated with field data**. The interface labels it as a planning estimate.

### 6. Record verification

SHA-256 fingerprints are generated for grievance records or a dataset snapshot. The verification flow records a verification event so a reviewer can inspect the associated record and audit entry.

A hash can help detect changes relative to a known fingerprint. It does not, by itself, prove who submitted a record or make a database absolutely immutable.

## Technology

| Layer | Tools | Role |
|---|---|---|
| Frontend | React 18, Vite 6 | Component-based web application and development/build tooling |
| Navigation | React Router | Dedicated routes for the seven product pages |
| Styling | Tailwind CSS 4, custom CSS | Responsive warm-dark interface |
| Charts | Recharts | Grievance and prevention visualizations |
| Icons | Lucide React | Consistent interface iconography |
| Typography | Fira Sans, Fira Code | Self-hosted interface and data typography |
| Data import | PapaParse | CSV parsing |
| Persistence | Supabase Postgres | Optional persistent grievance and audit tables |
| Server endpoint | Vercel Functions, Node.js, `pg` | Same-origin database access through `/api/db` |
| Analysis | JavaScript | Text features, cosine similarity, clustering, and rule-based suggestions |
| Integrity | SHA-256 | Record and dataset fingerprints |

## Architecture

In production mode, the browser calls a same-origin API endpoint. The database connection string is intended to remain server-side; it must never be placed in a `VITE_*` variable or committed to the repository.

```mermaid
flowchart LR
    UI[React + Vite UI] --> APP[Analysis and application state]
    APP --> API["/api/db · Vercel Function"]
    API --> DB[(Supabase Postgres)]
    APP --> LOCAL[Browser local storage]
    API --> AUDIT[(Audit log)]
```

- **Local development:** the app uses a deterministic synthetic dataset and browser local storage. No database credentials are needed for the basic demo.
- **Production deployment:** the frontend calls `/api/db`; the Vercel Function uses the server-side `DATABASE_URL` environment variable to connect to Postgres.
- **Database schema:** `supabase/schema.sql` defines the `grievances` and `audit_log` tables. Review the security notes below before using a real deployment.

## Synthetic demo data

The repository includes a deterministic generator for **420 synthetic grievance records** across eight sample wards and five departments:

- Power
- Sanitation
- Roads
- Water
- Public Health

The sample includes intentionally repeated patterns—for example, recurring feeder outages, missed garbage pickups, and potholes after rainfall—so the analysis pages have meaningful records to demonstrate.

**No real citizen dataset is required for the demo.** Citizen references in the generated data are synthetic identifiers; they are not proof of real-world identity or anonymization of an actual dataset.

## Optional GenAI: AI Root Cause Copilot

RepeatGuard includes an optional server-side Gemini integration on the Root Causes page. It sends a selected cluster's bounded complaint evidence to the Gemini API and displays a structured analysis: a short summary, probable causes linked to evidence IDs, preventive action ideas, a citizen-update draft, and uncertainties requiring human inspection.

The existing TF-IDF/cosine-similarity repeat detection and rule-based clusters remain the source of matching and grouping. GenAI explains the supplied evidence; it does not determine repeat scores, confirm engineering causes, or automatically approve actions.

### Configure on Vercel

1. Create a Gemini API key in [Google AI Studio](https://aistudio.google.com/apikey).
2. In Vercel, open the RepeatGuard project → **Settings → Environment Variables**.
3. Add `GEMINI_API_KEY` with the key value. Keep it server-side; never use a `VITE_*` prefix or commit the key.
4. Optionally add `GEMINI_MODEL` (default: `gemini-2.5-flash`) if you select another model available to your API key.
5. Apply the variables to the Production environment and redeploy the latest `main` deployment.
6. Open **Root Causes**, select a cluster, and click **Generate AI analysis**.

The AI endpoint is `/api/ai`; it calls Gemini from a Vercel serverless function, so the API key is not sent to the browser. The AI feature needs internet access and a valid Gemini API key/quota. Provider free-tier availability and limits can change; check the current Google AI Studio usage page. Local `npm run dev` does not automatically run Vercel Functions, so test this endpoint on a Vercel deployment or run the project with Vercel's local development tooling.

Only synthetic/demo complaint evidence should be sent to the model. Do not send real personal or sensitive citizen data. AI outputs are hypotheses and drafts for officer review, not verified findings or official decisions. The endpoint applies basic request validation, same-origin checking, and best-effort in-memory rate limiting; these controls are not a substitute for production authentication, authorization, and a durable rate limiter.

## Run locally

### Prerequisites

- Node.js 20 or later recommended
- npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/ap371-cloud/repeatguard.git
cd repeatguard
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start the development server

```bash
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`).

The local demo runs with synthetic data and browser storage. You can explore the pages without configuring Supabase.

### 4. Create a production build

```bash
npm run build
npm run preview
```

## Optional database setup

The application can be explored locally without a database. For a persistent Supabase-backed deployment:

1. Create a Supabase project.
2. Review and apply the schema in `supabase/schema.sql`.
3. Configure a server-side `DATABASE_URL` in your deployment environment.
4. Keep database credentials out of source control and out of browser-exposed environment variables.
5. Review and harden database permissions and API access before enabling public writes.

The repository includes these database scripts:

| Command | Purpose |
|---|---|
| `npm run db:setup` | Apply the SQL schema using the configured database URL |
| `npm run db:check` | Check database objects and access configuration |
| `npm run db:harden` | Apply the repository's database hardening script |

For the exact deployment procedure, see [DEPLOYMENT.md](./DEPLOYMENT.md).

## Security, privacy & responsible use

RepeatGuard is a hackathon/demo prototype, not a production-ready public grievance platform.

- Use synthetic or properly approved test data for demonstrations.
- Never commit database passwords, connection strings, service-role keys, access tokens, or other secrets.
- Keep `DATABASE_URL` server-side; do not expose it through frontend environment variables.
- Do not treat a hashed citizen reference as strong identity protection. Hashing identifiers does not automatically make personal data anonymous.
- Before accepting public submissions or officer actions, add authentication/authorization, input validation, rate limiting, abuse protection, and least-privilege database permissions.
- Review the API's read and write operations before public production use. A server-side database proxy protects credentials from the browser, but **does not by itself authorize users or make endpoints safe**.
- Treat suggested causes and prevention projections as decision-support information requiring human review.

## Current scope & limitations

| Capability | Current implementation | Important limitation |
|---|---|---|
| Repeat detection | Text similarity plus contextual rules | Heuristic score; not a trained or calibrated duplicate classifier |
| Clustering | Similarity graph and connected components | Threshold- and time-window-dependent |
| Root-cause analysis | Keyword-based probable cause rules | Requires human investigation and confirmation |
| Prevention | 42% scenario assumption | Not measured field impact |
| Verification | SHA-256 fingerprints and audit events | Not a tamper-proof ledger or proof of authorship |
| Data | Deterministic synthetic sample | Not representative of every city or department |
| Access control | Prototype API/database setup | Production authentication and authorization still required |

Being explicit about these limitations is intentional: a useful public-service decision-support tool should show both its evidence and its uncertainty.

## Roadmap

- [ ] Evaluate repeat matching against a manually reviewed labelled test set.
- [ ] Add precision, recall, and F1 reporting when ground-truth labels are available.
- [ ] Make similarity thresholds and prevention assumptions configurable and explainable.
- [ ] Add time-series views for repeat patterns by ward, department, and asset.
- [ ] Add authenticated officer roles and authorization checks for sensitive actions.
- [ ] Add API validation, rate limiting, and safer public-intake controls.
- [ ] Strengthen audit integrity with a verifiable event-chain design and documented trust boundaries.
- [ ] Add automated tests and CI checks for analysis logic and API behavior.
- [ ] Validate recommendations with domain experts and real operational feedback before field use.

## Project structure

```text
repeatguard/
├── api/
│   └── db.js                 # Server-side database endpoint
├── scripts/                  # Database setup, checks, and hardening
├── src/
│   ├── components/           # Shared layout and UI components
│   ├── context/              # Application state
│   ├── data/                 # Deterministic synthetic sample data
│   ├── lib/                  # Analysis and persistence logic
│   ├── pages/                # Seven dedicated product pages
│   ├── App.jsx               # Application routes
│   └── main.jsx              # Frontend entry point
├── supabase/
│   └── schema.sql            # Database schema
├── DESIGN.md                 # Visual system and interface principles
├── DEPLOYMENT.md             # Deployment and database guide
└── package.json
```

## Demo & contribution

- **Live demo:** https://repeatguard.vercel.app
- **Source code:** https://github.com/ap371-cloud/repeatguard
- **Design system:** [DESIGN.md](./DESIGN.md)
- **Deployment guide:** [DEPLOYMENT.md](./DEPLOYMENT.md)

Contributions and review feedback are welcome. For substantial changes, open an issue or pull request describing the problem, the proposed change, and how it was tested.

---

<div align="center">

**RepeatGuard — Find the pattern. Understand the cause. Prevent the repeat.**

<sub>Built as a grievance-intelligence prototype for repeat-complaint prevention.</sub>

</div>
