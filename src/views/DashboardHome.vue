<template>
  <div class="space-y-8 sm:space-y-10">
    <!-- Page title -->
    <div>
      <h1 class="text-2xl sm:text-3xl font-bold text-white tracking-tight">Dashboard</h1>
      <p class="mt-1 text-sm text-gray-400">Manage your clinic settings and view submissions.</p>
    </div>

    <!-- Branding -->
    <section class="rounded-2xl bg-surface-card/80 border border-white/10 shadow-card backdrop-blur-sm overflow-hidden">
      <div class="px-5 sm:px-6 py-5 sm:py-6 border-b border-white/5">
        <h2 class="text-lg font-semibold text-white">Branding</h2>
        <p class="mt-0.5 text-sm text-gray-400">How your clinic appears on the public form.</p>
      </div>
      <div class="px-5 sm:px-6 py-5 sm:py-6">
        <form v-if="settings" @submit.prevent="saveSettings" class="space-y-6">
          <div class="space-y-5">
            <div>
              <label class="block text-sm font-medium text-gray-300 mb-1.5">Clinic name</label>
              <input
                v-model="form.clinic_name"
                type="text"
                class="input-field"
                placeholder="My Clinic"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-300 mb-1.5">Tagline (under clinic name)</label>
              <input
                v-model="form.tagline"
                type="text"
                class="input-field"
                placeholder="e.g. Ultimate Hair Care"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-300 mb-1.5">Promotional offer (optional)</label>
              <input
                v-model="form.promotional_offer"
                type="text"
                class="input-field"
                placeholder="e.g. Limited Time Offer 50%"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-300 mb-1.5">Brand color</label>
              <div class="flex items-center gap-3">
                <input
                  v-model="form.brand_color"
                  type="color"
                  class="h-11 w-14 rounded-input cursor-pointer border border-white/10 bg-surface focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-surface"
                />
                <input
                  v-model="form.brand_color"
                  type="text"
                  class="input-field flex-1 font-mono text-sm"
                  placeholder="#2563eb"
                />
              </div>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-300 mb-1.5">Clinic logo</label>
              <div class="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <div
                  class="flex-shrink-0 w-24 h-24 rounded-2xl border-2 border-white/10 bg-surface/50 flex items-center justify-center overflow-hidden shadow-inner"
                >
                  <img
                    v-if="form.logo_url"
                    :src="form.logo_url"
                    alt="Clinic logo"
                    class="w-full h-full object-cover"
                  />
                  <span v-else class="text-3xl font-bold text-gray-500">{{ form.clinic_name?.charAt(0) || 'C' }}</span>
                </div>
                <div class="flex-1 min-w-0">
                  <input
                    ref="logoInput"
                    type="file"
                    accept="image/jpeg,image/png,image/gif,image/webp"
                    class="hidden"
                    @change="onLogoChange"
                  />
                  <button
                    type="button"
                    @click="logoInput?.click()"
                    class="btn-secondary w-full sm:w-auto"
                  >
                    {{ form.logo_url ? 'Change logo' : 'Upload logo' }}
                  </button>
                  <p class="mt-1.5 text-xs text-gray-500">PNG, JPG, GIF or WebP. Max 2MB.</p>
                </div>
              </div>
            </div>
          </div>
          <div class="pt-2">
            <button type="submit" :disabled="saving" class="btn-primary w-full sm:w-auto">
              {{ saving ? 'Saving…' : 'Save settings' }}
            </button>
            <p v-if="saveError" class="mt-2 text-sm text-red-400">{{ saveError }}</p>
          </div>
        </form>
        <p v-else-if="loadingSettings" class="text-gray-400 text-sm py-4">Loading settings…</p>
        <p v-else class="text-gray-400 text-sm py-4">Could not load settings.</p>
      </div>
    </section>

    <!-- Notifications -->
    <section class="rounded-2xl bg-surface-card/80 border border-white/10 shadow-card backdrop-blur-sm overflow-hidden">
      <div class="px-5 sm:px-6 py-5 sm:py-6 border-b border-white/5">
        <h2 class="text-lg font-semibold text-white">Notifications</h2>
        <p class="mt-0.5 text-sm text-gray-400">Where to receive new appointment alerts.</p>
      </div>
      <div class="px-5 sm:px-6 py-5 sm:py-6">
        <label class="block text-sm font-medium text-gray-300 mb-1.5">Notification email</label>
        <input
          v-model="form.notification_email"
          type="email"
          class="input-field"
          placeholder="doctor@clinic.com"
        />
        <p class="mt-1.5 text-xs text-gray-500">New submissions will be sent to this address.</p>
        <div class="mt-4">
          <button type="button" @click="saveSettings" :disabled="saving" class="btn-secondary w-full sm:w-auto">
            {{ saving ? 'Saving…' : 'Save' }}
          </button>
        </div>
      </div>
    </section>

    <!-- Share link -->
    <section class="rounded-2xl bg-surface-card/80 border border-white/10 shadow-card backdrop-blur-sm overflow-hidden">
      <div class="px-5 sm:px-6 py-5 sm:py-6 border-b border-white/5">
        <h2 class="text-lg font-semibold text-white">Share link</h2>
        <p class="mt-0.5 text-sm text-gray-400">Share this URL with patients. No login required.</p>
      </div>
      <div class="px-5 sm:px-6 py-5 sm:py-6">
        <div class="flex flex-col sm:flex-row gap-3">
          <input
            :value="formUrl"
            read-only
            class="input-field flex-1 bg-surface/50 text-gray-300 text-sm font-mono"
          />
          <button
            type="button"
            @click="copyLink"
            class="btn-primary w-full sm:w-auto sm:min-w-[120px]"
          >
            {{ copied ? 'Copied' : 'Copy link' }}
          </button>
        </div>
      </div>
    </section>

    <!-- Submissions -->
    <section class="rounded-2xl bg-surface-card/80 border border-white/10 shadow-card backdrop-blur-sm overflow-hidden">
      <div class="px-5 sm:px-6 py-5 sm:py-6 border-b border-white/5">
        <h2 class="text-lg font-semibold text-white">Submissions</h2>
        <p class="mt-0.5 text-sm text-gray-400">Leads from your public form.</p>
      </div>
      <div class="px-5 sm:px-6 py-5 sm:py-6">
        <p v-if="loadingSubmissions" class="text-gray-400 text-sm py-6">Loading…</p>
        <p v-else-if="submissionsError" class="text-sm text-red-400 py-2">{{ submissionsError }}</p>
        <div v-else-if="submissions.length === 0" class="text-gray-400 text-sm py-6 text-center rounded-xl bg-white/5 border border-white/5">
          No submissions yet. Share your form link to start receiving leads.
        </div>
        <div v-else class="overflow-x-auto -mx-1">
          <table class="w-full text-sm text-left min-w-[500px]">
            <thead>
              <tr class="text-gray-400 border-b border-white/10">
                <th class="py-3 pr-4 font-medium">Date</th>
                <th class="py-3 pr-4 font-medium">Name</th>
                <th class="py-3 pr-4 font-medium">Email</th>
                <th class="py-3 pr-4 font-medium">Phone</th>
                <th class="py-3 pr-4 font-medium">Preferred</th>
              </tr>
            </thead>
            <tbody class="text-white">
              <tr
                v-for="row in submissions"
                :key="row.id"
                class="border-b border-white/5 hover:bg-white/5 cursor-pointer transition-colors"
                @click="goToSubmission(row.id)"
              >
                <td class="py-3 pr-4 text-gray-300">{{ formatDate(row.created_at) }}</td>
                <td class="py-3 pr-4 font-medium">{{ row.patient_name }}</td>
                <td class="py-3 pr-4 text-gray-300">{{ row.patient_email || '—' }}</td>
                <td class="py-3 pr-4 text-gray-300">{{ row.patient_phone || '—' }}</td>
                <td class="py-3 pr-4 text-gray-300">{{ row.preferred_date || '—' }} {{ row.preferred_time ? row.preferred_time : '' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { supabase, onAuthStateChange } from '../lib/supabase'

const router = useRouter()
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
})
const saving = ref(false)
const saveError = ref('')
const submissions = ref([])
const loadingSubmissions = ref(true)
const submissionsError = ref('')
const copied = ref(false)
const logoInput = ref(null)
let unsubAuth = () => {}

const formUrl = computed(() => {
  if (typeof window === 'undefined' || !userId.value) return ''
  const base = `${window.location.origin}${(import.meta.env.BASE_URL || '/').replace(/\/$/, '')}`
  return `${base}/form/${userId.value}`
})

function formatDate(iso) {
  if (!iso) return '—'
  const d = new Date(iso)
  return d.toLocaleDateString() + ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

function copyLink() {
  navigator.clipboard.writeText(formUrl.value).then(() => {
    copied.value = true
    setTimeout(() => { copied.value = false }, 2000)
  })
}

function goToSubmission(id) {
  router.push({ name: 'SubmissionDetail', params: { id } })
}

async function loadSettings() {
  loadingSettings.value = true
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return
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
      }
    }
  }
  loadingSettings.value = false
}

async function saveSettings() {
  saving.value = true
  saveError.value = ''
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return
  const { error } = await supabase
    .from('clinic_settings')
    .update({
      clinic_name: form.value.clinic_name,
      tagline: form.value.tagline || null,
      promotional_offer: form.value.promotional_offer || null,
      brand_color: form.value.brand_color,
      logo_url: form.value.logo_url,
      notification_email: form.value.notification_email || null,
    })
    .eq('owner_id', user.id)
  if (error) {
    saveError.value = error.message
    saving.value = false
    return
  }
  saving.value = false
}

async function onLogoChange(e) {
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

onMounted(() => {
  unsubAuth = onAuthStateChange((u) => {
    if (u) {
      if (!userId.value) loadSettings()
      loadSubmissions()
    }
  })
  loadSettings().then(() => loadSubmissions())
})
</script>

<style scoped>
.input-field {
  @apply w-full h-11 px-4 rounded-input bg-surface border border-white/10 text-white placeholder-gray-500;
  @apply focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent focus:ring-offset-2 focus:ring-offset-surface;
}
.btn-primary {
  @apply inline-flex items-center justify-center px-5 py-2.5 rounded-input font-medium text-white bg-accent;
  @apply hover:bg-blue-600 active:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-surface transition-colors disabled:opacity-60;
}
.btn-secondary {
  @apply inline-flex items-center justify-center px-5 py-2.5 rounded-input font-medium text-gray-300 bg-white/10 border border-white/10;
  @apply hover:bg-white/15 hover:border-white/15 active:bg-white/20 focus:outline-none focus:ring-2 focus:ring-white/20 focus:ring-offset-2 focus:ring-offset-surface transition-colors disabled:opacity-60;
}
</style>
