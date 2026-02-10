<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-2xl sm:text-3xl font-bold text-white tracking-tight">Notifications</h1>
      <p class="mt-1 text-sm text-gray-400">Where to receive new appointment alerts.</p>
    </div>

    <section class="dashboard-card">
      <div v-if="loadingSettings" class="dashboard-card-content py-12 flex justify-center">
        <div class="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
      <div v-else class="dashboard-card-content">
        <div class="dashboard-field">
          <label class="dashboard-label">Notification email</label>
          <input
            v-model="form.notification_email"
            type="email"
            class="input-field"
            placeholder="doctor@clinic.com"
          />
          <p class="mt-2 text-xs text-gray-500">New submissions will be sent to this address.</p>
        </div>
        <div class="flex flex-wrap items-center gap-3 mt-6">
          <button type="button" @click="saveSettings" :disabled="saving" class="btn-primary w-full sm:w-auto">
            {{ saving ? 'Saving…' : 'Save' }}
          </button>
          <p v-if="saveSuccess" class="text-sm text-green-400">Saved.</p>
          <p v-if="saveError" class="text-sm text-red-400">{{ saveError }}</p>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useDashboardData } from '../composables/useDashboardData'

const {
  loadingSettings,
  form,
  saving,
  saveError,
  saveSuccess,
  saveSettings,
  init,
} = useDashboardData()

onMounted(() => init())
</script>
