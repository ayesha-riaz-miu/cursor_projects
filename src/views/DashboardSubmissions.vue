<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-2xl sm:text-3xl font-bold text-white tracking-tight">Submissions</h1>
      <p class="mt-1 text-sm text-gray-400">Leads from your public form.</p>
    </div>

    <p v-if="deletedMessage" class="text-sm text-green-400">{{ deletedMessage }}</p>

    <section class="dashboard-card">
      <div v-if="loadingSubmissions" class="dashboard-card-content py-12 flex justify-center">
        <div class="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
      <p v-else-if="submissionsError" class="dashboard-card-content text-sm text-red-400 py-6">{{ submissionsError }}</p>
      <div v-else-if="submissions.length === 0" class="dashboard-card-content text-gray-400 text-sm py-10 text-center rounded-xl bg-white/5 border border-white/5">
        No submissions yet. Share your form link to start receiving leads.
      </div>
      <div v-else class="dashboard-card-content overflow-x-auto -mx-1">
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
    </section>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useDashboardData } from '../composables/useDashboardData'

const router = useRouter()
const route = useRoute()
const deletedMessage = ref('')
const {
  submissions,
  loadingSubmissions,
  submissionsError,
  formatDate,
  init,
} = useDashboardData()

watch(() => route.query.deleted, (v) => {
  if (v === '1') {
    deletedMessage.value = 'Submission deleted.'
    router.replace({ ...route, query: {} }).catch(() => {})
  }
}, { immediate: true })

function goToSubmission(id) {
  router.push({ name: 'SubmissionDetail', params: { id } })
}

onMounted(() => init())
</script>
