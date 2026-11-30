# Deployment

Deployment is **not done**. Ask before publishing.

## 1. Supabase (free tier)

1. Create a project at https://supabase.com.
2. Open **SQL Editor** and run `supabase/schema.sql`.
3. Open **Project Settings → API** and copy:
   - Project URL
   - Publishable key (`sb_publishable_...`; older projects call it `anon key`)
4. Never copy the secret / service-role key into the frontend.

### Direct migration (no SQL editor)

If you have the Postgres connection string instead, the schema can be applied from Node:

```powershell
$env:SUPABASE_DB_URL = "postgresql://postgres:<password>@db.<project-ref>.supabase.co:5432/postgres?sslmode=require&uselibpqcompat=true"
npm run db:setup
npm run db:check
Remove-Item Env:\SUPABASE_DB_URL
```

`uselibpqcompat=true` avoids the Node `self-signed certificate` error on Windows. Keep the password out of the repo and rotate it if it was ever pasted into chat.

## 2. Local environment

```powershell
Copy-Item .env.example .env.local
```

Fill `.env.local`:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxxxxxxx
```

If these are absent, the app runs in local-browser mode. The build still succeeds.

## 3. Verify locally

```powershell
npm install
npm run build
npm run dev
```

Check: routes work directly, upload writes to Supabase when configured, Verify creates a hash + audit event, Accept action appears in the audit log.

## 4. Vercel

- Framework: Vite
- Build command: `npm run build`
- Output directory: `dist`
- Add the two `VITE_SUPABASE_*` environment variables in Project Settings.
- `vercel.json` already rewrites client routes to `index.html`.

## Production warning

`supabase/schema.sql` currently grants anonymous read/write for demo speed because there is no login UI. Before real deployment, enable Supabase Auth, replace the `anon` policies with `authenticated` policies scoped by `auth.uid()`, and remove the broad `for all` policy.
