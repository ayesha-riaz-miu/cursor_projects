// @ts-nocheck — Supabase Edge Function (Deno); editor doesn't have Deno types
// Submit appointment (public form) + notify doctor via Zapier webhook or Resend email.
// Invoke: POST /functions/v1/submit-appointment with body: { owner_id, patient_name, ... }
// Requires: SUPABASE_SERVICE_ROLE_KEY
// Optional: ZAPIER_WEBHOOK_URL (primary), RESEND_API_KEY (fallback if no Zapier)

import { createClient } from "jsr:@supabase/supabase-js@2"

// CORS: required for browser requests from localhost or your app origin (preflight must get 2xx)
const corsHeaders: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Max-Age': '86400',
}

interface AppointmentPayload {
  owner_id: string
  patient_name: string
  patient_email?: string | null
  patient_phone?: string | null
  preferred_date?: string | null
  preferred_time?: string | null
  notes?: string | null
  timing_preference?: string | null
  previous_consultation?: string | null
  free_consultation?: string | null
  consultation_date?: string | null
  consultation_time?: string | null
  major_concern?: string | null
  gender?: string | null
  city?: string | null
  allow_updates?: boolean
}

function parseBody(body: string): AppointmentPayload | null {
  try {
    const o = JSON.parse(body) as Record<string, unknown>
    if (!o || typeof o.owner_id !== 'string' || typeof o.patient_name !== 'string') return null
    return {
      owner_id: o.owner_id,
      patient_name: o.patient_name,
      patient_email: o.patient_email != null ? String(o.patient_email) : null,
      patient_phone: o.patient_phone != null ? String(o.patient_phone) : null,
      preferred_date: o.preferred_date != null ? String(o.preferred_date) : null,
      preferred_time: o.preferred_time != null ? String(o.preferred_time) : null,
      notes: o.notes != null ? String(o.notes) : null,
      timing_preference: o.timing_preference != null ? String(o.timing_preference) : null,
      previous_consultation: o.previous_consultation != null ? String(o.previous_consultation) : null,
      free_consultation: o.free_consultation != null ? String(o.free_consultation) : null,
      consultation_date: o.consultation_date != null ? String(o.consultation_date) : null,
      consultation_time: o.consultation_time != null ? String(o.consultation_time) : null,
      major_concern: o.major_concern != null ? String(o.major_concern) : null,
      gender: o.gender != null ? String(o.gender) : null,
      city: o.city != null ? String(o.city) : null,
      allow_updates: o.allow_updates === true,
    }
  } catch {
    return null
  }
}

function jsonResponse(obj: { error: string }, status: number) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}

Deno.serve(async (req) => {
  try {
    // Preflight: must return 2xx with CORS headers or browser blocks the request
    if (req.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders })
    }

    if (req.method !== 'POST') {
      return jsonResponse({ error: 'Method not allowed' }, 405)
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
    if (!supabaseUrl || !serviceRoleKey) {
      return jsonResponse({
        error: 'Server misconfigured: missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY',
      }, 500)
    }
    const resendApiKey = Deno.env.get('RESEND_API_KEY')

    const body = await req.text()
    const payload = parseBody(body)
    if (!payload) {
      return jsonResponse({ error: 'Invalid payload: owner_id and patient_name required' }, 400)
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey)

    // Ensure owner exists (profile)
    const { data: profile, error: profileErr } = await supabase
      .from('profiles')
      .select('id')
      .eq('id', payload.owner_id)
      .single()

    if (profileErr || !profile) {
      return jsonResponse({ error: 'Invalid owner' }, 400)
    }

    const toDate = (s: string | null | undefined) =>
      (s && s.trim() ? s.trim() : null) || null
    const toStr = (s: string | null | undefined) =>
      (s != null && String(s).trim() ? String(s).trim() : null) || null

    const { data: appointment, error: insertErr } = await supabase
      .from('appointments')
      .insert({
        owner_id: payload.owner_id,
        patient_name: payload.patient_name,
        patient_email: toStr(payload.patient_email),
        patient_phone: toStr(payload.patient_phone),
        preferred_date: toDate(payload.preferred_date || payload.consultation_date),
        preferred_time: toStr(payload.preferred_time || payload.consultation_time),
        notes: toStr(payload.notes || payload.major_concern),
        timing_preference: toStr(payload.timing_preference),
        previous_consultation: toStr(payload.previous_consultation),
        free_consultation: toStr(payload.free_consultation),
        consultation_date: toDate(payload.consultation_date),
        consultation_time: toStr(payload.consultation_time),
        major_concern: toStr(payload.major_concern),
        gender: toStr(payload.gender),
        city: toStr(payload.city),
        allow_updates: payload.allow_updates ?? false,
      })
      .select('id')
      .single()

    if (insertErr) {
      return jsonResponse({ error: insertErr.message }, 500)
    }

    if (!appointment?.id) {
      return jsonResponse({
        error: 'Appointment was created but could not be confirmed. Please try again.',
      }, 500)
    }

    // Fetch clinic_settings for notification_email
    const { data: settings } = await supabase
      .from('clinic_settings')
      .select('notification_email, clinic_name')
      .eq('owner_id', payload.owner_id)
      .maybeSingle()

    const toEmail = settings?.notification_email != null && String(settings.notification_email).trim()
      ? String(settings.notification_email).trim()
      : null
    const clinicName = settings?.clinic_name || 'Clinic'
    const zapierWebhookUrl = (Deno.env.get('ZAPIER_WEBHOOK_URL') || '').trim() || null
    const fromEmail = (Deno.env.get('RESEND_FROM') || '').trim() || 'onboarding@resend.dev'

    if (toEmail) {
      // ── Zapier webhook (primary) ──────────────────────────────────
      if (zapierWebhookUrl) {
        try {
          const zapierPayload = {
            appointment_id: appointment!.id,
            owner_id: payload.owner_id,
            clinic_name: clinicName,
            to_email: toEmail,
            patient_name: payload.patient_name,
            patient_email: payload.patient_email ?? null,
            patient_phone: payload.patient_phone ?? null,
            consultation_date: payload.consultation_date ?? null,
            consultation_time: payload.consultation_time ?? null,
            timing_preference: payload.timing_preference ?? null,
            major_concern: payload.major_concern ?? null,
            gender: payload.gender ?? null,
            city: payload.city ?? null,
            allow_updates: payload.allow_updates ?? false,
            created_at: new Date().toISOString(),
          }

          const zapRes = await fetch(zapierWebhookUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(zapierPayload),
          })

          const zapStatus = zapRes.ok ? 'sent' : 'failed'
          const zapError = zapRes.ok ? null : `Zapier ${zapRes.status} ${zapRes.statusText}`

          const { error: logErr } = await supabase.from('notification_log').insert({
            appointment_id: appointment!.id,
            owner_id: payload.owner_id,
            to_email: toEmail,
            status: zapStatus,
            error_message: zapError,
          })
          if (logErr) console.error('notification_log insert failed:', logErr.message)
          if (!zapRes.ok) {
            console.error('submit-appointment: Zapier webhook failed:', zapError)
          }
        } catch (zapErr) {
          const zapErrMsg = zapErr instanceof Error ? zapErr.message : String(zapErr)
          console.error('submit-appointment: Zapier webhook error:', zapErrMsg)
          const { error: logErr } = await supabase.from('notification_log').insert({
            appointment_id: appointment!.id,
            owner_id: payload.owner_id,
            to_email: toEmail,
            status: 'failed',
            error_message: `Zapier webhook error: ${zapErrMsg}`,
          })
          if (logErr) console.error('notification_log insert failed:', logErr.message)
        }

      // ── Resend email (fallback when no Zapier) ────────────────────
      } else if (resendApiKey) {
        const subject = `New appointment request – ${clinicName}`
        const text = [
          `New appointment request`,
          ``,
          `Patient: ${payload.patient_name}`,
          `Email: ${payload.patient_email ?? '—'}`,
          `Phone: ${payload.patient_phone ?? '—'}`,
          `Timing: ${payload.timing_preference ?? '—'}`,
          `Previous consultation: ${payload.previous_consultation ?? '—'}`,
          `Free consultation: ${payload.free_consultation ?? '—'}`,
          `Consultation date/time: ${payload.consultation_date ?? '—'} ${payload.consultation_time ?? ''}`,
          `Major concern: ${payload.major_concern ?? '—'}`,
          `Gender: ${payload.gender ?? '—'}`,
          `City: ${payload.city ?? '—'}`,
          `Allow updates: ${payload.allow_updates ? 'Yes' : 'No'}`,
        ].join('\n')

        const resendRes = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${resendApiKey}`,
          },
          body: JSON.stringify({
            from: fromEmail,
            to: [toEmail],
            subject,
            text,
          }),
        })

        const resendJson = await resendRes.json().catch(() => ({}))
        const status = resendRes.ok ? 'sent' : 'failed'
        const errorMessage = resendJson.message || (resendRes.ok ? null : resendRes.statusText)

        const { error: logErr } = await supabase.from('notification_log').insert({
          appointment_id: appointment!.id,
          owner_id: payload.owner_id,
          to_email: toEmail,
          status,
          error_message: errorMessage,
        })
        if (logErr) {
          console.error('notification_log insert failed:', logErr.message)
        }
        if (!resendRes.ok) {
          console.error('submit-appointment: Resend failed:', errorMessage || resendRes.statusText)
        }

      // ── Neither Zapier nor Resend configured ──────────────────────
      } else {
        const { error: logErr } = await supabase.from('notification_log').insert({
          appointment_id: appointment!.id,
          owner_id: payload.owner_id,
          to_email: toEmail,
          status: 'failed',
          error_message: 'No notification method configured. Set ZAPIER_WEBHOOK_URL or RESEND_API_KEY in Supabase Edge Function Secrets.',
        })
        if (logErr) console.error('notification_log insert failed:', logErr.message)
        console.error('submit-appointment: notification skipped – neither ZAPIER_WEBHOOK_URL nor RESEND_API_KEY is set.')
      }
    }

    return new Response(JSON.stringify({ id: appointment!.id }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    console.error('submit-appointment error:', message)
    return jsonResponse({ error: message }, 500)
  }
})
