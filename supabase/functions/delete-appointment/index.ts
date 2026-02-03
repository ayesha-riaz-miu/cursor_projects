// @ts-nocheck — Supabase Edge Function (Deno)
// Delete appointment. Requires authenticated user; appointment must belong to user.
// POST /functions/v1/delete-appointment body: { appointment_id: string }
// Requires: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_ANON_KEY (for JWT verification)

import { createClient } from "jsr:@supabase/supabase-js@2"

const corsHeaders: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Max-Age': '86400',
}

function jsonResponse(obj: { error?: string; ok?: boolean }, status: number) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}

Deno.serve(async (req) => {
  try {
    if (req.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders })
    }

    if (req.method !== 'POST') {
      return jsonResponse({ error: 'Method not allowed' }, 405)
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY')
    if (!supabaseUrl || !serviceRoleKey || !anonKey) {
      return jsonResponse({
        error: 'Server misconfigured: missing SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, or SUPABASE_ANON_KEY',
      }, 500)
    }

    const authHeader = req.headers.get('Authorization')
    if (!authHeader?.startsWith('Bearer ')) {
      return jsonResponse({ error: 'Missing or invalid Authorization header' }, 401)
    }
    const token = authHeader.slice(7).trim()
    const authClient = createClient(supabaseUrl, anonKey)
    const { data: { user }, error: userError } = await authClient.auth.getUser(token)
    if (userError || !user) {
      return jsonResponse({ error: 'Invalid or expired token' }, 401)
    }

    const body = await req.text()
    let payload: { appointment_id?: string }
    try {
      payload = JSON.parse(body || '{}') as { appointment_id?: string }
    } catch {
      return jsonResponse({ error: 'Invalid JSON body' }, 400)
    }
    const appointmentId = payload?.appointment_id
    if (!appointmentId || typeof appointmentId !== 'string') {
      return jsonResponse({ error: 'appointment_id is required' }, 400)
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey)
    const { data: appointment, error: fetchErr } = await supabase
      .from('appointments')
      .select('id, owner_id')
      .eq('id', appointmentId)
      .single()

    if (fetchErr || !appointment) {
      return jsonResponse({ error: 'Appointment not found' }, 404)
    }
    if (appointment.owner_id !== user.id) {
      return jsonResponse({ error: 'Forbidden' }, 403)
    }

    const { error: deleteErr } = await supabase
      .from('appointments')
      .delete()
      .eq('id', appointmentId)
      .eq('owner_id', user.id)

    if (deleteErr) {
      return jsonResponse({ error: deleteErr.message }, 500)
    }

    return jsonResponse({ ok: true }, 200)
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    console.error('delete-appointment error:', message)
    return jsonResponse({ error: message }, 500)
  }
})
