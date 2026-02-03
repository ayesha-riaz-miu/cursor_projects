# Fix CORS error on Submit (Step 6)

**Error:** `Access to fetch at '.../functions/v1/submit-appointment' from origin 'http://localhost:5173' has been blocked by CORS policy: Response to preflight request doesn't pass access control check: It does not have HTTP ok status.`

## Why it happens

1. The browser sends an **OPTIONS** preflight request first (no auth).
2. By default Supabase **requires a JWT** for Edge Function calls.
3. The OPTIONS request has no JWT → Supabase returns **401** before your function runs.
4. The browser sees a non-2xx response on preflight → CORS error.

So the preflight must be allowed **without** JWT. That means the function must be deployed with **Verify JWT** turned **off**.

## What’s in the repo

- **`submit-appointment/index.ts`**  
  Handles OPTIONS (returns 204 with CORS headers) and POST with CORS on all responses.

- **`config.toml`**  
  `[functions.submit-appointment]` with `verify_jwt = false` so the CLI deploys with JWT verification disabled.

## What you must do: redeploy the function

The code and config only take effect after you **redeploy** the Edge Function.

### Option A: Supabase CLI (recommended)

1. Install Supabase CLI: https://supabase.com/docs/guides/cli  
2. Log in and link the project (use your project ref, e.g. `cbbvmsbunymliqjqludm`):
   ```bash
   npx supabase login
   npx supabase link --project-ref cbbvmsbunymliqjqludm
   ```
3. Deploy (this uses `config.toml` and sets `verify_jwt = false`):
   ```bash
   npx supabase functions deploy submit-appointment
   ```

### Option B: Supabase Dashboard

1. **Dashboard** → your project → **Edge Functions** → **submit-appointment**.
2. Replace the function code with the contents of `supabase/functions/submit-appointment/index.ts`.
3. Open **Function settings** (or **Settings** for the function).
4. Find **“Enforce JWT”** / **“Verify JWT”** and **turn it OFF** for `submit-appointment` so unauthenticated and OPTIONS requests are allowed.
5. Save / redeploy the function from the UI if needed.

After redeploying with JWT verification **off** for this function, submit again from Step 6; the CORS error should go away.
