<template>
  <div class="space-y-6 sm:space-y-8">
    <div>
      <h1 class="text-2xl sm:text-3xl font-bold text-white tracking-tight">Overview</h1>
      <p class="mt-1 text-sm text-gray-400">Summary of your clinic and recent activity.</p>
    </div>

    <!-- Branding summary -->
    <section class="dashboard-card">
      <div class="dashboard-card-header">
        <h2 class="text-base font-semibold text-white">Branding</h2>
        <router-link :to="{ name: 'DashboardBranding' }" class="text-sm text-accent hover:underline">Edit</router-link>
      </div>
      <div v-if="loadingSettings" class="dashboard-card-content py-8 flex justify-center">
        <div class="w-6 h-6 border-2 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
      <div v-else class="dashboard-card-content flex flex-col sm:flex-row gap-4 items-start sm:items-center">
        <div class="flex-shrink-0 w-16 h-16 rounded-2xl border-2 border-white/10 bg-surface/50 flex items-center justify-center overflow-hidden">
          <img v-if="form.logo_url" :src="form.logo_url" alt="Logo" class="w-full h-full object-cover" />
          <span v-else class="text-2xl font-bold text-gray-500">{{ form.clinic_name?.charAt(0) || 'C' }}</span>
        </div>
        <div class="min-w-0">
          <p class="font-medium text-white">{{ form.clinic_name || 'My Clinic' }}</p>
          <p class="text-sm text-gray-400 mt-0.5">Brand color: <span class="font-mono" :style="{ color: form.brand_color }">{{ form.brand_color }}</span></p>
        </div>
      </div>
    </section>

    <!-- Notifications summary -->
    <section class="dashboard-card">
      <div class="dashboard-card-header">
        <h2 class="text-base font-semibold text-white">Notifications</h2>
        <router-link :to="{ name: 'DashboardNotifications' }" class="text-sm text-accent hover:underline">Edit</router-link>
      </div>
      <div v-if="loadingSettings" class="dashboard-card-content py-6 flex justify-center">
        <div class="w-5 h-5 border-2 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
      <div v-else class="dashboard-card-content">
        <p class="text-sm text-gray-300">{{ form.notification_email || 'No email set' }}</p>
        <p class="text-xs text-gray-500 mt-1">{{ form.notification_email ? 'New submissions will be sent here.' : 'Set an email to receive alerts.' }}</p>
      </div>
    </section>

    <!-- Share link summary -->
    <section class="dashboard-card">
      <div class="dashboard-card-header">
        <h2 class="text-base font-semibold text-white">Share link</h2>
        <router-link :to="{ name: 'DashboardShareLink' }" class="text-sm text-accent hover:underline">Open</router-link>
      </div>
      <div class="dashboard-card-content flex flex-col sm:flex-row gap-3">
        <input :value="formUrl" read-only class="input-field flex-1 bg-surface/50 text-gray-300 text-sm font-mono truncate" />
        <button type="button" @click="copyLink" class="btn-primary w-full sm:w-auto sm:min-w-[100px]">
          {{ copied ? 'Copied!' : 'Copy' }}
        </button>
      </div>
    </section>

    <!-- Recent submissions -->
    <section class="dashboard-card">
      <div class="dashboard-card-header">
        <h2 class="text-base font-semibold text-white">Recent submissions</h2>
        <router-link :to="{ name: 'DashboardSubmissions' }" class="text-sm text-accent hover:underline">View all</router-link>
      </div>
      <div v-if="loadingSubmissions" class="dashboard-card-content py-8 flex justify-center">
        <div class="w-6 h-6 border-2 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
      <div v-else-if="submissionsError" class="dashboard-card-content text-sm text-red-400 py-4">{{ submissionsError }}</div>
      <div v-else-if="recentSubmissions.length === 0" class="dashboard-card-content text-sm text-gray-400 py-6 text-center rounded-xl bg-white/5 border border-white/5">
        No submissions yet.
      </div>
      <div v-else class="dashboard-card-content overflow-x-auto -mx-1">
        <table class="w-full text-sm text-left min-w-[400px]">
          <thead>
            <tr class="text-gray-400 border-b border-white/10">
              <th class="py-2 pr-3 font-medium">Date</th>
              <th class="py-2 pr-3 font-medium">Name</th>
              <th class="py-2 pr-3 font-medium">Email</th>
            </tr>
          </thead>
          <tbody class="text-white">
            <tr
              v-for="row in recentSubmissions"
              :key="row.id"
              class="border-b border-white/5 hover:bg-white/5 cursor-pointer transition-colors"
              @click="goToSubmission(row.id)"
            >
              <td class="py-2 pr-3 text-gray-300">{{ formatDate(row.created_at) }}</td>
              <td class="py-2 pr-3 font-medium">{{ row.patient_name }}</td>
              <td class="py-2 pr-3 text-gray-300">{{ row.patient_email || '—' }}</td>
            </tr>
          </tbody>
        </table>
        <p v-if="submissions.length > 5" class="text-xs text-gray-500 mt-3">Showing latest 5 of {{ submissions.length }}</p>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useDashboardData } from '../composables/useDashboardData'

const router = useRouter()
const {
  loadingSettings,
  loadingSubmissions,
  submissions,
  submissionsError,
  form,
  formUrl,
  copied,
  copyLink,
  formatDate,
  init,
} = useDashboardData()

const recentSubmissions = computed(() => submissions.value.slice(0, 5))

function goToSubmission(id) {
  router.push({ name: 'SubmissionDetail', params: { id } })
}

onMounted(() => init())
</script>
