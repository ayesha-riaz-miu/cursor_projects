<template>
  <div class="min-h-screen flex flex-col safe-area public-form-root" :class="{ 'public-form-root--form': !loading && !notFound }">
    <div class="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 py-6 flex flex-col items-center">
      <template v-if="loading">
        <p class="text-white/80 text-center py-12">Loading…</p>
      </template>
      <template v-else-if="notFound">
        <p class="text-white/80 text-center py-12">This form is not available.</p>
      </template>
      <template v-else>
        <FormShell
          :brand-color="brandColor"
          :step="step"
          :total-steps="6"
          :show-close="true"
          @close="closeForm"
          @back="goBack"
        >
          <!-- Step 1 – Branding -->
          <div v-show="step === 1" class="step1-body">
            <div class="step1-body__logo-wrap">
              <img
                v-if="clinic?.logo_url"
                :src="clinic.logo_url"
                alt="Clinic logo"
                class="step1-body__logo-img"
              />
              <span v-else class="step1-body__logo-placeholder">{{ clinic?.clinic_name?.charAt(0) || 'C' }}</span>
            </div>
            <h1 class="step1-body__title">{{ clinic?.clinic_name || 'We\'re here to help' }}</h1>
            <p v-if="clinic?.tagline" class="step1-body__tagline">{{ clinic.tagline }}</p>
            <p v-else class="step1-body__tagline">Get started with a quick conversation.</p>
            <p v-if="clinic?.promotional_offer" class="step1-body__promo">{{ clinic.promotional_offer }}</p>
            <div v-if="displayBadges.length" class="step1-body__badges">
              <span v-for="(badge, i) in displayBadges" :key="i" class="step1-body__badge">{{ badge }}</span>
            </div>
          </div>

          <!-- Step 2 – Appointment timing -->
          <div v-show="step === 2" class="step-content">
            <h2 class="text-lg font-semibold text-white mb-4">How soon would you like to schedule an appointment?</h2>
            <div class="space-y-2">
              <label
                v-for="opt in timingOptions"
                :key="opt.value"
                class="step-option"
                :class="{ 'step-option--active': form.timing === opt.value }"
              >
                <input
                  v-model="form.timing"
                  type="radio"
                  :value="opt.value"
                  name="timing"
                  class="w-4 h-4"
                  @change="step = 3"
                />
                <span class="text-white">{{ opt.label }}</span>
              </label>
            </div>
          </div>

          <!-- Step 3 – Previous consultation -->
          <div v-show="step === 3" class="step-content">
            <h2 class="text-lg font-semibold text-white mb-4">Have you discussed your concerns with a professional before?</h2>
            <div class="space-y-2">
              <label
                v-for="opt in yesNoOptions"
                :key="opt.value"
                class="step-option"
                :class="{ 'step-option--active': form.previousConsultation === opt.value }"
              >
                <input
                  v-model="form.previousConsultation"
                  type="radio"
                  :value="opt.value"
                  name="previous"
                  class="w-4 h-4"
                  @change="step = 4"
                />
                <span class="text-white">{{ opt.label }}</span>
              </label>
            </div>
          </div>

          <!-- Step 4 – Free consultation -->
          <div v-show="step === 4" class="step-content">
            <h2 class="text-lg font-semibold text-white mb-4">Would you like to book a free consultation?</h2>
            <div class="space-y-2 mb-6">
              <label
                v-for="opt in yesNoOptions"
                :key="opt.value"
                class="step-option"
                :class="{ 'step-option--active': form.freeConsultation === opt.value }"
              >
                <input v-model="form.freeConsultation" type="radio" :value="opt.value" name="free" class="w-4 h-4" />
                <span class="text-white">{{ opt.label }}</span>
              </label>
            </div>
            <div v-if="form.freeConsultation === 'yes'" class="space-y-4 p-4 rounded-card bg-white/10 border border-white/20 step-input-group">
              <div>
                <label class="block text-sm text-white/80 mb-1">Date</label>
                <input
                  v-model="form.consultationDate"
                  type="date"
                  :min="todayIso"
                  class="step-input"
                />
              </div>
              <div>
                <label class="block text-sm text-white/80 mb-1">Time</label>
                <input
                  v-model="form.consultationTime"
                  type="time"
                  class="step-input"
                />
              </div>
            </div>
          </div>

          <!-- Step 5 – Main concern -->
          <div v-show="step === 5" class="step-content">
            <h2 class="text-lg font-semibold text-white mb-4">What is your major concern?</h2>
            <textarea
              v-model="form.majorConcern"
              rows="4"
              placeholder="Type your concern here…"
              class="step-input step-textarea"
            />
          </div>

          <!-- Step 6 – Contact & summary -->
          <div v-show="step === 6" class="step-content">
            <h2 class="text-lg font-semibold text-white mb-4">Contact information & summary</h2>
            <div class="space-y-4 mb-6">
            <div>
              <label class="block text-sm text-white/80 mb-1">First name</label>
              <input
                v-model="form.firstName"
                type="text"
                placeholder="Your first name"
                class="step-input"
              />
            </div>
            <div>
              <label class="block text-sm text-white/80 mb-1">Email</label>
              <input
                v-model="form.email"
                type="email"
                placeholder="you@example.com"
                class="step-input"
              />
            </div>
            <div>
              <label class="block text-sm text-white/80 mb-1">Phone (with country code)</label>
              <div class="phoneRow">
                <select
                  v-model="form.phoneCountry"
                  class="step-input step-select"
                  aria-label="Country code"
                >
                  <option value="+1">USA +1</option>
                  <option value="+92">Pakistan +92</option>
                  <option value="+44">UK +44</option>
                  <option value="+91">India +91</option>
                  <option value="+971">UAE +971</option>
                  <option value="+61">Australia +61</option>
                  <option value="+49">Germany +49</option>
                  <option value="+33">France +33</option>
                  <option value="+81">Japan +81</option>
                  <option value="+86">China +86</option>
                  <option value="other">Other</option>
                </select>
                <input
                  v-model="form.phone"
                  type="tel"
                  placeholder="(555) 123-4567"
                  class="step-input"
                  inputmode="tel"
                  autocomplete="tel-national"
                />
              </div>
            </div>
            <div>
              <label class="block text-sm text-white/80 mb-1">Gender</label>
              <select
                v-model="form.gender"
                class="step-input"
              >
                <option value="">Select</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="non-binary">Non-binary</option>
                <option value="prefer-not">Prefer not to say</option>
              </select>
            </div>
            <div>
              <label class="block text-sm text-white/80 mb-1">Town / City</label>
              <input
                v-model="form.city"
                type="text"
                placeholder="Your town or city"
                class="step-input"
              />
            </div>
            <label class="flex items-center gap-3 cursor-pointer">
              <input v-model="form.allowUpdates" type="checkbox" class="w-4 h-4 rounded" />
              <span class="text-sm text-white/90">I’d like to receive updates and chat from the business.</span>
            </label>
            </div>
            <div class="p-4 rounded-card bg-white/10 border border-white/20 mb-6 text-sm text-white/90 space-y-2">
              <p><span class="text-white/70">Appointment:</span> {{ timingLabel }}</p>
              <p><span class="text-white/70">Previous consultation:</span> {{ form.previousConsultation === 'yes' ? 'Yes' : form.previousConsultation === 'no' ? 'No' : '—' }}</p>
              <p><span class="text-white/70">Free consultation:</span> {{ form.freeConsultation === 'yes' ? (form.consultationDate || form.consultationTime ? `${form.consultationDate || '—'} ${form.consultationTime || ''}` : 'Yes') : form.freeConsultation === 'no' ? 'No' : '—' }}</p>
              <p><span class="text-white/70">Major concern:</span> {{ form.majorConcern || '—' }}</p>
            </div>
            <p v-if="submitError" class="mt-2 text-sm text-red-300">{{ submitError }}</p>
          </div>

          <template #footer>
            <button v-if="step === 1" type="button" class="public-form-cta" @click="step = 2">Continue</button>
            <button v-else-if="step === 2 && form.timing" type="button" class="public-form-cta" @click="step = 3">Continue</button>
            <button v-else-if="step === 3 && form.previousConsultation !== null" type="button" class="public-form-cta" @click="step = 4">Continue</button>
            <button v-else-if="step === 4 && form.freeConsultation === 'yes'" type="button" class="public-form-cta" @click="step = 5">Done</button>
            <button v-else-if="step === 4 && form.freeConsultation === 'no'" type="button" class="public-form-cta" @click="step = 5">Continue</button>
            <button v-else-if="step === 5" type="button" class="public-form-cta" @click="step = 6">Continue</button>
            <button v-else-if="step === 6" type="button" class="public-form-cta" :disabled="submitting" @click="submit">{{ submitting ? 'Submitting…' : 'Submit' }}</button>
          </template>
        </FormShell>
      </template>
    </div>

    <!-- Success message -->
    <div v-if="success" class="fixed inset-0 z-50 flex flex-col items-center justify-center p-6 safe-area" :style="{ backgroundColor: brandBg }">
      <p class="text-xl font-semibold text-white mb-2">Thank you</p>
      <p class="text-white/90 text-center">We’ve received your information and will be in touch soon.</p>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { supabase, supabaseUrl, supabaseAnonKey } from '../lib/supabase'
import FormShell from '../components/form/FormShell.vue'

const route = useRoute()
const router = useRouter()
const ownerId = computed(() => route.params.ownerId)
const clinic = ref(null)
const loading = ref(true)
const notFound = ref(false)
const step = ref(1)
const submitting = ref(false)
const submitError = ref('')
const success = ref(false)

const brandColor = computed(() => clinic.value?.brand_color || '#2563eb')
const brandBg = computed(() => clinic.value?.brand_color || '#2563eb')

const displayBadges = computed(() => {
  const raw = clinic.value?.badges
  if (!Array.isArray(raw)) return []
  return raw.filter((b) => typeof b === 'string' && b.trim().length > 0).map((b) => b.trim().slice(0, 30))
})

const timingOptions = [
  { value: 'asap', label: 'As soon as possible' },
  { value: 'week', label: 'Within the next week' },
  { value: 'twoweeks', label: 'Within the next two weeks' },
  { value: 'flexible', label: 'I’m flexible' },
]
const yesNoOptions = [
  { value: 'yes', label: 'Yes' },
  { value: 'no', label: 'No' },
]

const form = reactive({
  timing: '',
  previousConsultation: null,
  freeConsultation: null,
  consultationDate: '',
  consultationTime: '',
  majorConcern: '',
  firstName: '',
  email: '',
  phoneCountry: '+1',
  phone: '',
  gender: '',
  city: '',
  allowUpdates: false,
})

const timingLabel = computed(() => {
  const o = timingOptions.find((x) => x.value === form.timing)
  return o ? o.label : '—'
})

const todayIso = computed(() => {
  return new Date().toISOString().slice(0, 10)
})

onMounted(async () => {
  if (!ownerId.value) {
    loading.value = false
    notFound.value = true
    return
  }
  const { data, error } = await supabase.rpc('get_clinic_settings', { p_owner_id: ownerId.value })
  if (error || !data?.length) {
    loading.value = false
    notFound.value = true
    return
  }
  clinic.value = data[0]
  loading.value = false
})

function goBack() {
  step.value = Math.max(1, step.value - 1)
}

function closeForm() {
  if (window.history.length > 1) {
    router.back()
  } else {
    router.push('/')
  }
}

async function submit() {
  submitting.value = true
  submitError.value = ''
  const fullPhone = form.phoneCountry === 'other' ? form.phone : (form.phoneCountry + (form.phone || '').replace(/\s/g, ''))
  const body = {
    owner_id: ownerId.value,
    patient_name: form.firstName || '—',
    patient_email: form.email || null,
    patient_phone: fullPhone || null,
    preferred_date: form.consultationDate || null,
    preferred_time: form.consultationTime || null,
    notes: form.majorConcern || null,
    timing_preference: form.timing || null,
    previous_consultation: form.previousConsultation,
    free_consultation: form.freeConsultation,
    consultation_date: form.consultationDate || null,
    consultation_time: form.consultationTime || null,
    major_concern: form.majorConcern || null,
    gender: form.gender || null,
    city: form.city || null,
    allow_updates: form.allowUpdates,
  }
  console.log('form.consultationDate:', form.consultationDate, typeof form.consultationDate)
  console.log('form.preferredDate:', form.preferredDate != null ? form.preferredDate : '(not on form)', typeof form.preferredDate)
  console.log('Submitting payload:', body)
  try {
    const res = await fetch(`${supabaseUrl}/functions/v1/submit-appointment`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${supabaseAnonKey}`,
      },
      body: JSON.stringify(body),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      submitError.value = data?.error || res.statusText || `Submission failed (${res.status}).`
      submitting.value = false
      return
    }
    if (data?.error) {
      submitError.value = data.error
      submitting.value = false
      return
    }
    success.value = true
  } catch (e) {
    submitError.value = e?.message || 'Network or submission error.'
  }
  submitting.value = false
}
</script>

<style scoped>
/* Page background: same for all steps when form is visible */
.public-form-root--form {
  background: radial-gradient(ellipse 80% 50% at 50% 0%, rgba(25, 30, 45, 0.6), transparent 60%),
    radial-gradient(ellipse 100% 100% at 50% 100%, rgba(0, 0, 0, 0.4), transparent 50%),
    linear-gradient(180deg, #0d1117 0%, #161b22 50%, #0d1117 100%);
}

/* Step 1 body: branding content – consistent gap, no large margins */
.step1-body {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  width: 100%;
  gap: 16px;
}

.step1-body__logo-wrap {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  overflow: hidden;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.08);
}
.step1-body__logo-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.step1-body__logo-placeholder {
  font-size: 2.5rem;
  font-weight: 700;
  color: rgba(255, 255, 255, 0.5);
}

.step1-body__title {
  font-size: clamp(32px, 8vw, 36px);
  font-weight: 700;
  color: #fff;
  line-height: 1.2;
  margin: 0;
}

.step1-body__tagline {
  font-size: clamp(22px, 5.5vw, 24px);
  font-weight: 500;
  color: rgba(255, 255, 255, 0.85);
  line-height: 1.3;
  margin: 0;
}

.step1-body__promo {
  font-size: clamp(14px, 3.5vw, 16px);
  font-weight: 500;
  color: rgba(255, 255, 255, 0.8);
  line-height: 1.4;
  margin: 0;
  max-width: 320px;
}

.step1-body__badges {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  width: 100%;
  margin: 0;
}
.step1-body__badge {
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 16px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.08);
  font-size: 14px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.9);
  text-align: center;
  transition: border-color 0.2s, box-shadow 0.2s;
}
.step1-body__badge:hover {
  border-color: color-mix(in srgb, var(--brand, #2563eb) 30%, rgba(255, 255, 255, 0.08));
  box-shadow: 0 0 0 1px color-mix(in srgb, var(--brand, #2563eb) 25%, transparent);
}

/* Steps 2–6: content area – no overflow */
.step-content {
  width: 100%;
  min-width: 0;
  max-width: 100%;
}

/* Radio/option rows: brand focus */
.step-option {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  cursor: pointer;
  transition: border-color 0.2s, background 0.2s;
}
.step-option--active {
  border-color: color-mix(in srgb, var(--brand, #2563eb) 60%, rgba(255, 255, 255, 0.3));
  background: color-mix(in srgb, var(--brand, #2563eb) 18%, rgba(255, 255, 255, 0.1));
}
.step-option:focus-within {
  outline: 2px solid var(--brand-glow, var(--brand, #2563eb));
  outline-offset: 2px;
}

/* Inputs: consistent styling, brand focus ring */
.step-input,
.step-select,
.step-textarea {
  width: 100%;
  padding: 12px 16px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: #fff;
  font: inherit;
}
.step-input::placeholder,
.step-textarea::placeholder {
  color: rgba(255, 255, 255, 0.5);
}
.step-input:focus,
.step-select:focus,
.step-textarea:focus {
  outline: none;
  border-color: var(--brand-glow, var(--brand, #2563eb));
  box-shadow: 0 0 0 2px var(--brand-glow, rgba(37, 99, 235, 0.25));
}
.step-textarea {
  resize: none;
}
.step-input-group {
  border: 1px solid rgba(255, 255, 255, 0.2);
}

/* Step 6: phone row – grid, no overflow, stack on small screens */
.phoneRow {
  display: grid;
  grid-template-columns: minmax(0, 160px) 1fr;
  gap: 12px;
  width: 100%;
}
.phoneRow > * {
  min-width: 0;
}
.phoneRow .step-input,
.phoneRow .step-select {
  width: 100%;
  max-width: 100%;
  min-width: 0;
  min-height: 48px;
}
@media (max-width: 420px) {
  .phoneRow {
    grid-template-columns: 1fr;
  }
}

/* Primary CTA: full-width, pinned in footer slot */
.public-form-cta {
  width: 100%;
  height: 56px;
  border-radius: 18px;
  border: none;
  background: var(--brand, #2563eb);
  color: #fff;
  font-size: clamp(20px, 4.5vw, 22px);
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.2s, transform 0.05s;
}
.public-form-cta:hover:not(:disabled) {
  opacity: 0.95;
}
.public-form-cta:active:not(:disabled) {
  transform: scale(0.99);
}
.public-form-cta:focus-visible {
  outline: 2px solid var(--brand-glow, var(--brand, #2563eb));
  outline-offset: 2px;
}
.public-form-cta:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>
