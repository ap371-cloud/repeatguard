# Deployment

Live: https://repeatguard.vercel.app
PR: https://github.com/ap371-cloud/repeatguard/pull/1

## Architecture

The browser has **no database key**. Production builds call a same-origin Vercel Function at `/api/db`. That function holds the Postgres connection string in an encrypted Vercel Secret (`DATABASE_URL`) and talks to Supabase server-side. The endpoint validates payloads and never deletes existing grievance rows during CSV/bulk upserts.

```text
Browser (no keys) → /api/db (Vercel Function) → Supabase Postgres
```

Local `npm run dev` needs no env. It uses browser storage fallback so the demo still works offline.

## 1. Supabase (free tier)

Schema is in `supabase/schema.sql`. Apply it in the SQL Editor, or directly from Node:

```powershell
$env:SUPABASE_DB_URL = "postgresql://postgres:<password>@db.<project-ref>.supabase.co:5432/postgres?sslmode=require&uselibpqcompat=true"
npm run db:setup
npm run db:check
Remove-Item Env:\SUPABASE_DB_URL
```

`uselibpqcompat=true` avoids the Node `self-signed certificate` error on Windows.

Then remove all anonymous access — the app no longer needs browser keys:

```powershell
$env:SUPABASE_DB_URL = "<same connection string>"
npm run db:harden
npm run db:check
Remove-Item Env:\SUPABASE_DB_URL
```

`db:check` should report `"policies": []`. The server uses the Postgres role, so RLS does not block it, while any leaked browser key has zero access.

## 2. Vercel environment

Set `DATABASE_URL` as a **Secret**, for Production and Preview:

```powershell
Get-Content .\path-to-url.txt -Raw | vercel env add DATABASE_URL "production,preview" --sensitive --force --yes
```

Do not use `--no-sensitive`, do not add a `VITE_` prefix, and do not commit the URL. `vercel env ls` should show the variable as `Secret` with the value hidden.

Deploy:

```powershell
vercel deploy --prod --yes
```

Vercel SSO deployment protection is disabled so the site is public. Git fork protection stays enabled.

## 3. Local verification

```powershell
npm install
npm run build
npm run dev
```

Without env, the app shows `local · offline`. To test the real API locally, use `vercel dev` with `DATABASE_URL` in `.env.local` — the app then shows `api · live`.

## 4. Security notes

- The current public demo API does **not** implement user authentication or role-based authorization. Server-side secrets are protected from the browser, but anyone who can reach the public endpoint may still attempt reads/writes. Do not use real citizen data or expose the API for operational use until authentication, authorization, rate limiting, and abuse controls are implemented.
- Bulk `replace` currently performs validated upserts and does not delete existing records. Use a separately authenticated administrative workflow if full dataset replacement is ever required.

- No browser key, service-role key, or password lives in the repo or frontend bundle.
- `anon` and `authenticated` have zero table grants and zero policies.
- Hashes are computed server-side during verification; the client cannot forge them.
- The audit log is written by the server with actor `server`.
- If the Postgres password was ever pasted into chat, rotate it and update the Vercel Secret with the same `vercel env add` command above.
