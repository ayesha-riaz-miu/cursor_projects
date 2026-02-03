<template>
  <Teleport to="body">
    <div class="fixed inset-0 z-50 flex flex-col bg-surface safe-area" role="dialog" aria-modal="true">
      <!-- Progress bar (steps 2–6) -->
      <div v-if="step > 1" class="flex-shrink-0 h-1 bg-surface-elevated">
        <div
          class="h-full bg-progress progress-fill"
          :style="{ width: `${((step - 1) / 5) * 100}%` }"
        />
      </div>
      <div class="flex items-center justify-between px-4 py-3 flex-shrink-0 border-b border-surface-elevated">
        <span v-if="step > 1" class="text-sm text-gray-400">Step {{ step }} of 6</span>
        <span v-else class="text-sm text-gray-400">&nbsp;</span>
        <button
          type="button"
          @click="$emit('close')"
          class="p-2 -m-2 rounded-full text-gray-400 hover:text-white hover:bg-surface-elevated transition-colors"
          aria-label="Close form"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div class="flex-1 overflow-y-auto overscroll-contain px-4 py-6">
        <!-- Step 1 – Intro / Branding -->
        <div v-show="step === 1" class="max-w-md mx-auto text-center">
          <div class="w-16 h-16 mx-auto mb-4 rounded-full bg-surface-card border border-surface-elevated flex items-center justify-center">
            <span class="text-2xl font-bold text-accent">LC</span>
          </div>
          <h2 class="text-xl font-semibold text-white mb-2">We're here to help</h2>
          <p class="text-gray-400 text-sm mb-6">Get started with a quick conversation.</p>
          <div class="flex flex-wrap justify-center gap-2 mb-8">
            <span class="px-3 py-1.5 rounded-full text-xs font-medium bg-surface-card text-gray-300 border border-surface-elevated">10+ years in business</span>
            <span class="px-3 py-1.5 rounded-full text-xs font-medium bg-surface-card text-gray-300 border border-surface-elevated">Budget-friendly</span>
            <span class="px-3 py-1.5 rounded-full text-xs font-medium bg-surface-card text-gray-300 border border-surface-elevated">Customized solutions</span>
            <span class="px-3 py-1.5 rounded-full text-xs font-medium bg-surface-card text-gray-300 border border-surface-elevated">Licensed</span>
          </div>
          <button
            type="button"
            @click="step = 2"
            class="w-full py-3 rounded-form bg-accent text-white font-medium hover:bg-blue-600 active:bg-blue-700 transition-colors"
          >
            Continue
          </button>
        </div>

        <!-- Step 2 – Appointment timing -->
        <div v-show="step === 2" class="max-w-md mx-auto">
          <h2 class="text-lg font-semibold text-white mb-4">How soon would you like to schedule an appointment?</h2>
          <div class="space-y-2">
            <label
              v-for="opt in timingOptions"
              :key="opt.value"
              class="flex items-center gap-3 p-4 rounded-card bg-surface-card border border-surface-elevated cursor-pointer card-tap"
              :class="{ 'border-accent bg-accent/10': form.timing === opt.value }"
            >
              <input
                v-model="form.timing"
                type="radio"
                :value="opt.value"
                name="timing"
                class="w-4 h-4 text-accent border-gray-500 focus:ring-accent"
                @change="step = 3"
              />
              <span class="text-white">{{ opt.label }}</span>
            </label>
          </div>
          <button
            v-if="form.timing"
            type="button"
            @click="step = 3"
            class="mt-6 w-full py-3 rounded-form bg-accent text-white font-medium hover:bg-blue-600 active:bg-blue-700 transition-colors"
          >
            Continue
          </button>
        </div>

        <!-- Step 3 – Previous consultation -->
        <div v-show="step === 3" class="max-w-md mx-auto">
          <h2 class="text-lg font-semibold text-white mb-4">Have you discussed your concerns with a professional before?</h2>
          <div class="space-y-2">
            <label
              v-for="opt in yesNoOptions"
              :key="opt.value"
              class="flex items-center gap-3 p-4 rounded-card bg-surface-card border border-surface-elevated cursor-pointer card-tap"
              :class="{ 'border-accent bg-accent/10': form.previousConsultation === opt.value }"
            >
              <input
                v-model="form.previousConsultation"
                type="radio"
                :value="opt.value"
                name="previous"
                class="w-4 h-4 text-accent border-gray-500 focus:ring-accent"
                @change="step = 4"
              />
              <span class="text-white">{{ opt.label }}</span>
            </label>
          </div>
          <button
            v-if="form.previousConsultation !== null"
            type="button"
            @click="step = 4"
            class="mt-6 w-full py-3 rounded-form bg-accent text-white font-medium hover:bg-blue-600 active:bg-blue-700 transition-colors"
          >
            Continue
          </button>
        </div>

        <!-- Step 4 – Free consultation -->
        <div v-show="step === 4" class="max-w-md mx-auto">
          <h2 class="text-lg font-semibold text-white mb-4">Would you like to book a free consultation?</h2>
          <div class="space-y-2 mb-6">
            <label
              v-for="opt in yesNoOptions"
              :key="opt.value"
              class="flex items-center gap-3 p-4 rounded-card bg-surface-card border border-surface-elevated cursor-pointer card-tap"
              :class="{ 'border-accent bg-accent/10': form.freeConsultation === opt.value }"
            >
              <input
                v-model="form.freeConsultation"
                type="radio"
                :value="opt.value"
                name="free"
                class="w-4 h-4 text-accent border-gray-500 focus:ring-accent"
              />
              <span class="text-white">{{ opt.label }}</span>
            </label>
          </div>
          <div v-if="form.freeConsultation === 'yes'" class="space-y-4 p-4 rounded-card bg-surface-card border border-surface-elevated mb-6">
            <div>
              <label class="block text-sm text-gray-400 mb-1">Date</label>
              <input
                v-model="form.consultationDate"
                type="date"
                :min="todayIso"
                class="w-full px-4 py-3 rounded-card bg-surface border border-surface-elevated text-white focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
            <div>
              <label class="block text-sm text-gray-400 mb-1">Time</label>
              <input
                v-model="form.consultationTime"
                type="time"
                class="w-full px-4 py-3 rounded-card bg-surface border border-surface-elevated text-white focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
            <button
              type="button"
              @click="step = 5"
              class="w-full py-3 rounded-form bg-accent text-white font-medium hover:bg-blue-600 active:bg-blue-700 transition-colors"
            >
              Done
            </button>
          </div>
          <button
            v-else-if="form.freeConsultation === 'no'"
            type="button"
            @click="step = 5"
            class="w-full py-3 rounded-form bg-accent text-white font-medium hover:bg-blue-600 active:bg-blue-700 transition-colors"
          >
            Continue
          </button>
        </div>

        <!-- Step 5 – Main concern -->
        <div v-show="step === 5" class="max-w-md mx-auto">
          <h2 class="text-lg font-semibold text-white mb-4">What is your major concern?</h2>
          <textarea
            v-model="form.majorConcern"
            rows="4"
            placeholder="Type your concern here…"
            class="w-full px-4 py-3 rounded-card bg-surface-card border border-surface-elevated text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-accent resize-none"
          />
          <button
            type="button"
            @click="step = 6"
            class="mt-6 w-full py-3 rounded-form bg-accent text-white font-medium hover:bg-blue-600 active:bg-blue-700 transition-colors"
          >
            Continue
          </button>
        </div>

        <!-- Step 6 – Contact & summary -->
        <div v-show="step === 6" class="max-w-md mx-auto">
          <h2 class="text-lg font-semibold text-white mb-4">Contact information & summary</h2>

          <div class="space-y-4 mb-6">
            <div>
              <label class="block text-sm text-gray-400 mb-1">First name</label>
              <input
                v-model="form.firstName"
                type="text"
                placeholder="Your first name"
                class="w-full px-4 py-3 rounded-card bg-surface-card border border-surface-elevated text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
            <div>
              <label class="block text-sm text-gray-400 mb-1">Email</label>
              <input
                v-model="form.email"
                type="email"
                placeholder="you@example.com"
                class="w-full px-4 py-3 rounded-card bg-surface-card border border-surface-elevated text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
            <div>
              <label class="block text-sm text-gray-400 mb-1">Phone (with country code)</label>
              <div class="flex gap-2">
                <select
                  v-model="form.phoneCountry"
                  class="w-24 px-3 py-3 rounded-card bg-surface-card border border-surface-elevated text-white focus:outline-none focus:ring-2 focus:ring-accent"
                >
                  <option value="+92">PK +92</option>
                  <option value="+1">US +1</option>
                  <option value="+44">UK +44</option>
                  <option value="+91">IN +91</option>
                  <option value="+971">UAE +971</option>
                  <option value="+61">AU +61</option>
                  <option value="+49">DE +49</option>
                  <option value="+33">FR +33</option>
                  <option value="other">Other</option>
                </select>
                <input
                  v-model="form.phone"
                  type="tel"
                  placeholder="300 1234567"
                  class="flex-1 px-4 py-3 rounded-card bg-surface-card border border-surface-elevated text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </div>
            </div>
            <div>
              <label class="block text-sm text-gray-400 mb-1">Gender</label>
              <select
                v-model="form.gender"
                class="w-full px-4 py-3 rounded-card bg-surface-card border border-surface-elevated text-white focus:outline-none focus:ring-2 focus:ring-accent"
              >
                <option value="">Select</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="non-binary">Non-binary</option>
                <option value="prefer-not">Prefer not to say</option>
              </select>
            </div>
            <div>
              <label class="block text-sm text-gray-400 mb-1">Town / City</label>
              <input
                v-model="form.city"
                type="text"
                placeholder="Your town or city"
                class="w-full px-4 py-3 rounded-card bg-surface-card border border-surface-elevated text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
            <label class="flex items-center gap-3 cursor-pointer">
              <input
                v-model="form.allowUpdates"
                type="checkbox"
                class="w-4 h-4 rounded text-accent border-gray-500 focus:ring-accent"
              />
              <span class="text-sm text-gray-300">I’d like to receive updates and chat from the business.</span>
            </label>
          </div>

          <div class="p-4 rounded-card bg-surface-card border border-surface-elevated mb-6 text-sm text-gray-300 space-y-2">
            <p><span class="text-gray-500">Appointment:</span> {{ timingLabel }}</p>
            <p><span class="text-gray-500">Previous consultation:</span> {{ form.previousConsultation === 'yes' ? 'Yes' : form.previousConsultation === 'no' ? 'No' : '—' }}</p>
            <p><span class="text-gray-500">Free consultation:</span> {{ form.freeConsultation === 'yes' ? (form.consultationDate || form.consultationTime ? `${form.consultationDate || '—'} ${form.consultationTime || ''}` : 'Yes') : form.freeConsultation === 'no' ? 'No' : '—' }}</p>
            <p><span class="text-gray-500">Major concern:</span> {{ form.majorConcern || '—' }}</p>
          </div>

          <button
            type="button"
            @click="submit"
            :disabled="submitting"
            class="w-full py-3 rounded-form bg-accent text-white font-medium hover:bg-blue-600 active:bg-blue-700 disabled:opacity-60 transition-colors"
          >
            {{ submitting ? 'Submitting…' : 'Submit' }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'

const emit = defineEmits(['close', 'submit'])

const step = ref(1)
const submitting = ref(false)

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
  phoneCountry: '+92',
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
  const d = new Date()
  return d.toISOString().slice(0, 10)
})

function submit() {
  submitting.value = true
  emit('submit', {
    timing: form.timing,
    timingLabel: timingLabel.value,
    previousConsultation: form.previousConsultation,
    freeConsultation: form.freeConsultation,
    consultationDate: form.consultationDate,
    consultationTime: form.consultationTime,
    majorConcern: form.majorConcern,
    firstName: form.firstName,
    email: form.email,
    phone: form.phoneCountry + form.phone,
    gender: form.gender,
    city: form.city,
    allowUpdates: form.allowUpdates,
  })
  submitting.value = false
  emit('close')
}
</script>
