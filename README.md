<!--
  RepeatGuard — project presentation
  Keep all implementation claims aligned with the code.
-->

<div align="center">

<img src="https://raw.githubusercontent.com/ap371-cloud/repeatguard/main/public/repeatguard-banner.svg" alt="RepeatGuard — Find the pattern. Understand the cause. Prevent the repeat." width="100%" />

<br />

[![Live Demo](https://img.shields.io/badge/OPEN-LIVE_DEMO-f6d08c?style=for-the-badge&logo=vercel&logoColor=111111)](https://repeatguard.vercel.app)
[![Source Code](https://img.shields.io/badge/EXPLORE-SOURCE-231a18?style=for-the-badge&logo=github&logoColor=fff5ed)](https://github.com/ap371-cloud/repeatguard)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=111111)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![License](https://img.shields.io/badge/Prototype-Hackathon_Project-ff9e96?style=flat-square)](#security-privacy--responsible-use)

**Grievance Root-Cause Intelligence & Repeat-Complaint Prevention**

*From closing complaints to preventing their recurrence.*

</div>

---

## At a glance

| 420 synthetic records | 7 dedicated pages | 5 service departments | 8 sample wards |
|:---:|:---:|:---:|:---:|
| Deterministic demo data | End-to-end workflow | Power, Sanitation, Roads, Water, Public Health | Sample locations only |

> **The problem:** A complaint gets marked resolved. A few days later, the same road floods, the same feeder trips, or the same waste route is missed again. The ticket is closed—but the service failure remains.
>
> **The idea:** RepeatGuard looks across complaints, surfaces recurring patterns, presents probable causes with supporting evidence, and helps teams track preventive actions.

## Why RepeatGuard is different

Most basic grievance workflows focus on one ticket at a time. RepeatGuard focuses on recurrence **across tickets**.

- **Pattern over ticket:** compare incoming complaints with historical records.
- **Evidence before explanation:** show matching complaints and the signals behind a repeat score.
- **Probable, not pretend certainty:** surface rule-based cause hypotheses for human review.
- **Prevention workflow:** track proposed actions and a clearly labelled scenario projection.
- **Traceability:** inspect record fingerprints and audit events.

The application is a decision-support prototype. It does not autonomously decide fault, prove a root cause, or replace field investigation.

## Product screenshots

<p align="center">
  <a href="https://repeatguard.vercel.app">
    <img src="./public/screenshots/overview.png" alt="RepeatGuard overview dashboard" width="82%" />
  </a>
  <br />
  <b>01 · Overview dashboard</b><br />
  <sub>A snapshot of grievance activity, repeat patterns, and priority clusters</sub>
</p>

<p align="center">
  <i>Explore the individual modules</i>
</p>

<table>
  <tr>
    <td width="50%" align="center" valign="top">
      <img src="./public/screenshots/repeat-radar.png" alt="Repeat Radar page" width="88%" />
      <br /><b>02 · Repeat Radar</b><br />
      <sub>Find similar complaints and inspect matching evidence</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <img src="./public/screenshots/root-causes.png" alt="Root Causes page" width="88%" />
      <br /><b>03 · Root Causes</b><br />
      <sub>Explore recurring clusters and probable causes</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="top">
      <img src="./public/screenshots/prevention.png" alt="Prevention page" width="88%" />
      <br /><b>04 · Prevention</b><br />
      <sub>Review preventive actions and scenario estimates</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <img src="./public/screenshots/citizen-intake.png" alt="Citizen Intake page" width="88%" />
      <br /><b>05 · Citizen Intake</b><br />
      <sub>Submit a structured grievance</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="top">
      <img src="./public/screenshots/grievance-queue.png" alt="Grievance Queue page" width="88%" />
      <br /><b>06 · Grievance Queue</b><br />
      <sub>Search and review submitted records</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <img src="./public/screenshots/audit-verify.png" alt="Audit and Verify page" width="88%" />
      <br /><b>07 · Audit &amp; Verify</b><br />
      <sub>Inspect record fingerprints and audit events</sub>
    </td>
  </tr>
</table>

---

## Explore the product

| Page | Route | What to explore |
|---|---|---|
| Overview | `/` | Snapshot of grievance activity, repeat patterns, and priority clusters |
| Repeat Radar | `/radar` | Compare a complaint with historical records and inspect strongest matches |
| Root Causes | `/causes` | Explore recurring clusters, supporting records, probable causes, and suggested actions |
| Prevention | `/prevention` | Accept or undo preventive actions and compare baseline with a scenario projection |
| Citizen Intake | `/intake` | Submit a structured complaint and receive a reference |
| Grievance Queue | `/queue` | Search, filter, and review grievance records and statuses |
| Audit & Verify | `/audit` | Verify records and inspect fingerprints and logged events |

### The complaint-to-prevention workflow

```mermaid
flowchart LR
    A[Citizen Intake] --> B[Grievance Record]
    B --> C[Repeat Radar]
    C --> D[Similarity Evidence]
    D --> E[Root-Cause Clusters]
    E --> F[Probable Cause]
    F --> G[Preventive Action]
    G --> H[Audit & Verify]
    B --> I[Grievance Queue]
    I --> C
```

## Intelligence behind the interface

### 1. Text normalization and feature extraction

Complaint text is lowercased, punctuation is normalized, and whitespace is cleaned. The analysis engine extracts character trigrams (which can tolerate spelling variation and informal Hinglish wording), word features for topical context, and inverse document frequency (IDF) weights.

### 2. Similarity scoring

The engine compares TF-IDF-style feature vectors using **cosine similarity**. Repeat Radar also considers available context such as ward, department, asset mentions, recent similar filings, and a matching hashed citizen reference.

The displayed repeat score is a **rule-based prioritization score**, not a calibrated probability that two complaints are duplicates. Matching records and reasons are shown for reviewer inspection.

### 3. Recurring-pattern clustering

Complaints in the same ward and department are compared within a bounded time window. Similar records are connected, and connected components form candidate groups. Small groups are filtered before being presented as recurring cause lines.

### 4. Probable cause suggestions

Transparent keyword rules map recurring themes—such as feeder outages, missed waste pickup, water interruptions, and potholes after rain—to probable operational explanations and suggested preventive steps.

These are **hypotheses for human review**, not verified engineering findings. Supporting evidence is shown alongside each suggestion.

### 5. Prevention scenario

When an action is accepted, the Prevention page updates a before/after scenario. The current model assumes a **42% reduction** in repeat filings for an accepted cause line.

This is a demonstration assumption, **not measured impact or a field-validated forecast**. The interface labels it as a planning estimate.

### 6. Record verification

SHA-256 fingerprints are generated for grievance records or a dataset snapshot. The verification flow records an event so a reviewer can inspect the associated record and audit entry.

A hash can help detect changes relative to a known fingerprint. It does not, by itself, prove who submitted a record or make a database absolutely immutable.

## Technology

| Layer | Tools | Role |
|---|---|---|
| Frontend | React 18, Vite 6 | Component-based web application and build tooling |
| Navigation | React Router | Dedicated routes for seven product pages |
| Styling | Tailwind CSS 4, custom CSS | Responsive warm-dark interface |
| Charts | Recharts | Grievance and prevention visualizations |
| Icons | Lucide React | Interface iconography |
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
- **Database schema:** `supabase/schema.sql` defines the `grievances` and `audit_log` tables. Review the security notes before using a real deployment.

## Synthetic demo data

The repository includes a deterministic generator for **420 synthetic grievance records** across eight sample wards and five departments:

- Power
- Sanitation
- Roads
- Water
- Public Health

The sample includes intentionally repeated patterns—for example, recurring feeder outages, missed garbage pickups, and potholes after rainfall—so the analysis pages have meaningful records to demonstrate.

**No real citizen dataset is required for the demo.** Citizen references in the generated data are synthetic identifiers; they are not proof of real-world identity or anonymization of an actual dataset.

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
├── public/
│   ├── favicon.svg           # App mark
│   └── repeatguard-banner.svg # GitHub project banner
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

## Problem Analysis & Real-World Implementation

The implementation report documents the problem statement, proposed solution, current prototype limitations, code-level findings, security and privacy requirements, recommended technology additions, and a phased real-world deployment roadmap.

- **[View / Download the PDF Report](./docs/REAL_WORLD_IMPLEMENTATION_REPORT.pdf)**
- [Read the Markdown source](./docs/REAL_WORLD_IMPLEMENTATION_REPORT.md)

The PDF is generated from the Markdown report by GitHub Actions whenever the report source changes.

## Demo & project links

- **Live demo:** https://repeatguard.vercel.app
- **Source code:** https://github.com/ap371-cloud/repeatguard
- **Design system:** [DESIGN.md](./DESIGN.md)
- **Deployment guide:** [DEPLOYMENT.md](./DEPLOYMENT.md)

Contributions and review feedback are welcome. For substantial changes, open an issue or pull request describing the problem, proposed change, and how it was tested.

---

<div align="center">

**RepeatGuard — Find the pattern. Understand the cause. Prevent the repeat.**

<sub>Built as a grievance-intelligence prototype for repeat-complaint prevention.</sub>

</div>
