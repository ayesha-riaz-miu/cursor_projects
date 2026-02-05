import { ref, computed, onMounted } from 'vue'
import { supabase, onAuthStateChange } from '../lib/supabase'

const userId = ref(null)
const settings = ref(null)
const loadingSettings = ref(true)
const form = ref({
  clinic_name: 'My Clinic',
  tagline: '',
  promotional_offer: '',
  brand_color: '#2563eb',
  logo_url: null,
  notification_email: '',
  badges: [],
})
const saving = ref(false)
const saveError = ref('')
const saveSuccess = ref(false)
const submissions = ref([])
const loadingSubmissions = ref(true)
const submissionsError = ref('')
const copied = ref(false)
let unsubAuth = () => {}
let initialized = false

const formUrl = computed(() => {
  if (typeof window === 'undefined' || !userId.value) return ''
  const base = `${window.location.origin}${(import.meta.env.BASE_URL || '/').replace(/\/$/, '')}`
  return `${base}/form/${userId.value}`
})

export function useDashboardData() {
  async function loadSettings() {
    loadingSettings.value = true
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      loadingSettings.value = false
      return
    }
    userId.value = user.id
    const { data, error } = await supabase
      .from('clinic_settings')
      .select('*')
      .eq('owner_id', user.id)
      .maybeSingle()
    if (error) {
      loadingSettings.value = false
      return
    }
    if (data) {
      settings.value = data
      form.value = {
        clinic_name: data.clinic_name ?? 'My Clinic',
        tagline: data.tagline ?? '',
        promotional_offer: data.promotional_offer ?? '',
        brand_color: data.brand_color ?? '#2563eb',
        logo_url: data.logo_url ?? null,
        notification_email: data.notification_email ?? '',
        badges: Array.isArray(data.badges) ? [...data.badges] : [],
      }
    } else {
      const { error: insertErr } = await supabase.from('clinic_settings').insert({
        owner_id: user.id,
        clinic_name: 'My Clinic',
        brand_color: '#2563eb',
      }).select().single()
      if (!insertErr) {
        settings.value = (await supabase.from('clinic_settings').select('*').eq('owner_id', user.id).single()).data
        form.value = {
          clinic_name: settings.value.clinic_name,
          tagline: settings.value.tagline ?? '',
          promotional_offer: settings.value.promotional_offer ?? '',
          brand_color: settings.value.brand_color,
          logo_url: settings.value.logo_url,
          notification_email: settings.value.notification_email ?? '',
          badges: Array.isArray(settings.value.badges) ? [...settings.value.badges] : [],
        }
      }
    }
    loadingSettings.value = false
  }

  async function saveSettings() {
    saving.value = true
    saveError.value = ''
    saveSuccess.value = false
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      saving.value = false
      return
    }
    const normalizedBadges = (Array.isArray(form.value.badges) ? form.value.badges : [])
      .map((b) => String(b).trim().replace(/\s+/g, ' ').slice(0, 30))
      .filter(Boolean)
      .slice(0, 6)
    const { error } = await supabase
      .from('clinic_settings')
      .upsert(
        {
          owner_id: user.id,
          clinic_name: form.value.clinic_name,
          tagline: form.value.tagline || null,
          promotional_offer: form.value.promotional_offer || null,
          brand_color: form.value.brand_color,
          logo_url: form.value.logo_url,
          notification_email: form.value.notification_email || null,
          badges: normalizedBadges,
        },
        { onConflict: 'owner_id' }
      )
    if (error) {
      saveError.value = error.message
      saving.value = false
      return
    }
    saveSuccess.value = true
    saving.value = false
    settings.value = { ...settings.value, ...form.value }
    setTimeout(() => { saveSuccess.value = false }, 3000)
  }

  async function onLogoChange(e, logoInputRef) {
    const file = e.target?.files?.[0]
    if (!file || !userId.value) return
    const ext = file.name.split('.').pop()?.toLowerCase() || 'png'
    const path = `${userId.value}/${crypto.randomUUID()}.${ext}`
    const { error: uploadErr } = await supabase.storage
      .from('clinic-logos')
      .upload(path, file, {
        upsert: false,
        contentType: file.type || `image/${ext === 'jpg' ? 'jpeg' : ext}`,
      })
    if (uploadErr) {
      saveError.value = uploadErr.message || 'Upload failed. Run FIX_STORAGE_400.sql in Supabase if the bucket is missing.'
      return
    }
    const { data: urlData } = supabase.storage.from('clinic-logos').getPublicUrl(path)
    form.value.logo_url = urlData.publicUrl
    e.target.value = ''
  }

  async function loadSubmissions() {
    loadingSubmissions.value = true
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      loadingSubmissions.value = false
      return
    }
    const { data, error } = await supabase
      .from('appointments')
      .select('id, created_at, patient_name, patient_email, patient_phone, preferred_date, preferred_time')
      .eq('owner_id', user.id)
      .order('created_at', { ascending: false })
    if (error) submissionsError.value = error.message
    else submissions.value = data || []
    loadingSubmissions.value = false
  }

  function copyLink() {
    navigator.clipboard.writeText(formUrl.value).then(() => {
      copied.value = true
      setTimeout(() => { copied.value = false }, 2000)
    })
  }

  function formatDate(iso) {
    if (!iso) return '—'
    const d = new Date(iso)
    return d.toLocaleDateString() + ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  function init() {
    if (initialized) return
    initialized = true
    unsubAuth = onAuthStateChange((u) => {
      if (u) {
        if (!userId.value) loadSettings()
        loadSubmissions()
      }
    })
    loadSettings().then(() => loadSubmissions())
  }

  return {
    userId,
    settings,
    loadingSettings,
    form,
    saving,
    saveError,
    saveSuccess,
    saveSettings,
    loadSettings,
    onLogoChange,
    submissions,
    loadingSubmissions,
    submissionsError,
    loadSubmissions,
    formUrl,
    copied,
    copyLink,
    formatDate,
    init,
  }
}
