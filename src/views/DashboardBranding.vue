<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-2xl sm:text-3xl font-bold text-white tracking-tight">Branding</h1>
      <p class="mt-1 text-sm text-gray-400">How your clinic appears on the public form.</p>
    </div>

    <section class="dashboard-card">
      <div v-if="loadingSettings" class="dashboard-card-content py-12 flex justify-center">
        <div class="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
      <template v-else-if="settings">
        <form @submit.prevent="saveSettings" class="dashboard-card-content">
          <div>
            <div class="dashboard-field">
              <label class="dashboard-label">Clinic name</label>
              <input v-model="form.clinic_name" type="text" class="input-field" placeholder="My Clinic" />
            </div>
            <div class="dashboard-field">
              <label class="dashboard-label">Tagline (under clinic name)</label>
              <input v-model="form.tagline" type="text" class="input-field" placeholder="e.g. Ultimate Hair Care" />
            </div>
            <div class="dashboard-field">
              <label class="dashboard-label">Promotional offer (optional)</label>
              <input v-model="form.promotional_offer" type="text" class="input-field" placeholder="e.g. Limited Time Offer 50%" />
            </div>
            <div class="dashboard-field">
              <label class="dashboard-label">Brand color</label>
              <div class="flex items-center gap-3">
                <input
                  v-model="form.brand_color"
                  type="color"
                  class="h-12 w-14 rounded-xl cursor-pointer border border-white/10 bg-surface focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-surface"
                />
                <input v-model="form.brand_color" type="text" class="input-field flex-1 font-mono text-sm" placeholder="#2563eb" />
              </div>
            </div>
            <div class="dashboard-field">
              <label class="dashboard-label">Clinic logo</label>
              <div class="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <div class="flex-shrink-0 w-24 h-24 rounded-2xl border-2 border-white/10 bg-surface/50 flex items-center justify-center overflow-hidden shadow-inner">
                  <img v-if="form.logo_url" :src="form.logo_url" alt="Clinic logo" class="w-full h-full object-cover" />
                  <span v-else class="text-3xl font-bold text-gray-500">{{ form.clinic_name?.charAt(0) || 'C' }}</span>
                </div>
                <div class="flex-1 min-w-0">
                  <input ref="logoInputRef" type="file" accept="image/jpeg,image/png,image/gif,image/webp" class="hidden" @change="handleLogoChange" />
                  <button type="button" @click="logoInputRef?.click()" class="btn-secondary w-full sm:w-auto">
                    {{ form.logo_url ? 'Change logo' : 'Upload logo' }}
                  </button>
                  <p class="mt-2 text-xs text-gray-500">PNG, JPG, GIF or WebP. Max 2MB.</p>
                </div>
              </div>
            </div>
            <div class="dashboard-field">
              <label class="dashboard-label">Badges</label>
              <p class="text-xs text-gray-500 mb-2">Pill labels on your public form (0–6 badges, max 30 characters each).</p>
              <div class="space-y-2">
                <div
                  v-for="(badge, index) in form.badges"
                  :key="index"
                  class="flex items-center gap-2"
                >
                  <input
                    :value="badge"
                    type="text"
                    class="input-field flex-1 max-w-xs"
                    placeholder="e.g. 10+ years in business"
                    maxlength="30"
                    @input="(e) => setBadge(index, e.target.value)"
                  />
                  <span class="text-xs text-gray-500 w-8 flex-shrink-0">{{ (badge || '').length }}/30</span>
                  <div class="flex items-center gap-1 flex-shrink-0">
                    <button
                      type="button"
                      title="Move up"
                      :disabled="index === 0"
                      class="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 disabled:opacity-40 disabled:pointer-events-none"
                      @click="moveBadge(index, -1)"
                    >
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 15l7-7 7 7" /></svg>
                    </button>
                    <button
                      type="button"
                      title="Move down"
                      :disabled="index === form.badges.length - 1"
                      class="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 disabled:opacity-40 disabled:pointer-events-none"
                      @click="moveBadge(index, 1)"
                    >
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" /></svg>
                    </button>
                    <button
                      type="button"
                      title="Remove badge"
                      class="p-2 rounded-lg text-gray-400 hover:text-red-400 hover:bg-white/10"
                      @click="removeBadge(index)"
                    >
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  </div>
                </div>
                <button
                  v-if="form.badges.length < 6"
                  type="button"
                  class="btn-secondary text-sm"
                  @click="addBadge"
                >
                  Add badge
                </button>
              </div>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-3 mt-6">
            <button type="submit" :disabled="saving" class="btn-primary w-full sm:w-auto">
              {{ saving ? 'Saving…' : 'Save settings' }}
            </button>
            <p v-if="saveSuccess" class="text-sm text-green-400">Saved.</p>
            <p v-if="saveError" class="text-sm text-red-400">{{ saveError }}</p>
          </div>
        </form>
      </template>
      <p v-else class="dashboard-card-content text-gray-400 text-sm py-6">Could not load settings.</p>
    </section>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useDashboardData } from '../composables/useDashboardData'

const logoInputRef = ref(null)
const {
  settings,
  loadingSettings,
  form,
  saving,
  saveError,
  saveSuccess,
  saveSettings,
  onLogoChange,
  loadSettings,
  init,
} = useDashboardData()

function handleLogoChange(e) {
  onLogoChange(e, logoInputRef.value)
}

const MAX_BADGES = 6
const MAX_BADGE_LEN = 30

function setBadge(index, value) {
  // Preserve spaces while typing; only enforce max length (trim/collapse on save)
  const raw = (value || '').slice(0, MAX_BADGE_LEN)
  const next = [...(form.value.badges || [])]
  next[index] = raw
  form.value.badges = next
}

function addBadge() {
  if ((form.value.badges || []).length >= MAX_BADGES) return
  form.value.badges = [...(form.value.badges || []), '']
}

function removeBadge(index) {
  const next = [...(form.value.badges || [])]
  next.splice(index, 1)
  form.value.badges = next
}

function moveBadge(index, delta) {
  const next = [...(form.value.badges || [])]
  const to = index + delta
  if (to < 0 || to >= next.length) return
  ;[next[index], next[to]] = [next[to], next[index]]
  form.value.badges = next
}

onMounted(() => init())
</script>
