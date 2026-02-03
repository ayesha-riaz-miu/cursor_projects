# Lead Capture – Doctor Dashboard & Public Form

Vue 3 + Vite app: Google sign-in (Supabase Auth), role-based dashboard for doctors/admins, branded shareable appointment form, and email notifications.

## Features

- **Auth**: Supabase Auth with Google. After login → redirect to `/dashboard`.
- **Role-based access**: Only users with role `doctor` or `admin` (in `profiles` table) can access the dashboard; others see “Access denied”.
- **Dashboard** (`/dashboard`): Clinic settings (name, brand color, logo upload, notification email), shareable form link `/form/:ownerId`, submissions list and detail (`/dashboard/submissions/:id`).
- **Public form** (`/form/:ownerId`): No login. Fetches clinic branding, submits via Edge Function (insert + optional email).
- **Email**: Edge Function sends a notification to the doctor when a new appointment is submitted (Resend). Failures logged in `notification_log`.

## Routes

| Route | Auth | Description |
|-------|------|-------------|
| `/login` | No | Google sign-in |
| `/dashboard` | Yes (doctor/admin) | Settings, share link, submissions |
| `/dashboard/submissions/:id` | Yes (doctor/admin) | Submission detail |
| `/form/:ownerId` | No | Public appointment form |
| `/access-denied` | No | Shown when role is not doctor/admin |

## Setup

### 1. Install and env

```bash
cd "oppointment form"
npm install
cp .env.example .env
```

In `.env` set:

- `VITE_SUPABASE_URL` – Project URL (Supabase Dashboard → Project settings → API)
- `VITE_SUPABASE_ANON_KEY` – anon public key

### 2. Supabase project

- Create a project at [Supabase](https://supabase.com).
- **API keys**: Project settings → API → copy URL and anon key into `.env`.

### 3. Database

Run the migrations in order (Supabase Dashboard → SQL Editor, or CLI):

1. `supabase/migrations/20250128000001_schema.sql` – profiles, clinic_settings, appointments, RLS, trigger for new user → profile
2. `supabase/migrations/20250128000002_storage.sql` – bucket `clinic-logos` and RLS
3. `supabase/migrations/20250128000003_notifications.sql` – notification_log table

Or with Supabase CLI (from project root):

```bash
supabase link --project-ref YOUR_REF
supabase db push
```

### 4. Google OAuth

- **Supabase**: Authentication → Providers → Google → enable, add **Client ID** and **Client Secret** from Google Cloud Console.
- **Google Cloud Console**: [APIs & Services → Credentials](https://console.cloud.google.com/apis/credentials) → your OAuth 2.0 Client ID → **Authorized redirect URIs** → add:
  - `https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback`
  (replace `YOUR_PROJECT_REF` with your Supabase project ref, e.g. `cbbvmsbunymliqjqludm`.)
- **Supabase**: Authentication → URL Configuration → **Site URL** = your app URL (e.g. `http://localhost:5173`), **Redirect URLs** = same (e.g. `http://localhost:5173/`).

### 5. Edge Function (appointment submit + email)

Deploy the function (Supabase CLI):

```bash
supabase functions deploy submit-appointment
```

Set secrets (required for email alerts):

```bash
supabase secrets set RESEND_API_KEY=re_xxxx
```

Get an API key at [Resend](https://resend.com). **If `RESEND_API_KEY` is not set, you will not receive notification emails** (appointments are still saved; failures are logged in `notification_log` with status `failed` and a message). Optional: for production, verify a domain in Resend and set a custom sender:

```bash
supabase secrets set RESEND_FROM=alerts@yourdomain.com
```

### 6. Run the app

```bash
npm run dev
```

- Open the app (e.g. `http://localhost:5173`) → **Login** with Google.
- New users get a profile with role `doctor` by default (see `handle_new_user` in the schema migration). To set `admin`, update `profiles.role` in Supabase after first login.
- Dashboard: set clinic name, brand color, notification email, upload logo, copy shareable link.
- Open the shareable link in an incognito window (or another browser) to test the public form.

## Scripts

- `npm run dev` – dev server
- `npm run build` – production build
- `npm run preview` – preview production build

## Tech

- Vue 3, Vue Router, Vite
- Tailwind CSS
- Supabase: Auth, Postgres (profiles, clinic_settings, appointments, notification_log), Storage (clinic-logos), Edge Functions

No secrets are hardcoded in the frontend; only `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are used in the client.
