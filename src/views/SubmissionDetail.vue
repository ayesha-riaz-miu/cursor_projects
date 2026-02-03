<template>
  <div class="space-y-6">
    <div class="flex items-center gap-4">
      <router-link
        :to="{ name: 'DashboardSubmissions' }"
        class="text-sm text-gray-400 hover:text-white"
      >
        ← Back
      </router-link>
    </div>
    <template v-if="loading">
      <p class="text-gray-400 text-sm">Loading…</p>
    </template>
    <template v-else-if="error">
      <p class="text-red-400 text-sm">{{ error }}</p>
    </template>
    <template v-else-if="submission">
      <h1 class="text-lg font-semibold text-white">Submission details</h1>
      <div class="bg-surface-card rounded-form p-4 border border-surface-elevated space-y-3 text-sm">
        <p><span class="text-gray-400">Date received:</span> {{ formatDate(submission.created_at) }}</p>
        <p><span class="text-gray-400">Patient name:</span> {{ submission.patient_name }}</p>
        <p><span class="text-gray-400">Email:</span> {{ submission.patient_email || '—' }}</p>
        <p><span class="text-gray-400">Phone:</span> {{ submission.patient_phone || '—' }}</p>
        <p><span class="text-gray-400">Preferred date:</span> {{ submission.preferred_date || '—' }}</p>
        <p><span class="text-gray-400">Preferred time:</span> {{ submission.preferred_time || '—' }}</p>
        <p><span class="text-gray-400">Notes:</span> {{ submission.notes || '—' }}</p>
      </div>

      <p v-if="actionError" class="text-sm text-red-400">{{ actionError }}</p>

      <div class="flex flex-wrap gap-3">
        <button
          type="button"
          :disabled="!!actionLoading"
          class="btn-danger"
          @click="confirmDelete"
        >
          <span v-if="actionLoading === 'delete'" class="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
          {{ actionLoading === 'delete' ? 'Deleting…' : 'Delete' }}
        </button>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { supabase, supabaseUrl } from '../lib/supabase'

const route = useRoute()
const router = useRouter()
const submission = ref(null)
const loading = ref(true)
const error = ref('')
const actionLoading = ref(null)
const actionError = ref('')

const id = computed(() => route.params.id)

function formatDate(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleString()
}

function clearActionMessages() {
  actionError.value = ''
}

async function getAuthHeaders() {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session?.access_token) {
    throw new Error('Not authenticated')
  }
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${session.access_token}`,
  }
}

function confirmDelete() {
  if (!window.confirm('Are you sure you want to delete this submission? This cannot be undone.')) return
  doDelete()
}

async function doDelete() {
  if (!id.value) return
  clearActionMessages()
  actionLoading.value = 'delete'
  try {
    const headers = await getAuthHeaders()
    const res = await fetch(`${supabaseUrl}/functions/v1/delete-appointment`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ appointment_id: id.value }),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      actionError.value = data?.error || res.statusText || 'Delete failed.'
      actionLoading.value = null
      return
    }
    if (data?.error) {
      actionError.value = data.error
      actionLoading.value = null
      return
    }
    router.replace({ name: 'DashboardSubmissions', query: { deleted: '1' } })
  } catch (e) {
    actionError.value = e?.message || 'Network error.'
    actionLoading.value = null
  }
}

onMounted(async () => {
  if (!id.value) {
    loading.value = false
    error.value = 'Invalid submission'
    return
  }
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    loading.value = false
    error.value = 'Not authenticated'
    return
  }
  const { data, error: err } = await supabase
    .from('appointments')
    .select('*')
    .eq('id', id.value)
    .eq('owner_id', user.id)
    .single()
  if (err) {
    error.value = err.message
    loading.value = false
    return
  }
  submission.value = data
  loading.value = false
})
</script>
