<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-2xl sm:text-3xl font-bold text-white tracking-tight">Share link</h1>
      <p class="mt-1 text-sm text-gray-400">Share this URL with patients. No login required.</p>
    </div>

    <section class="dashboard-card">
      <div v-if="loadingSettings" class="dashboard-card-content py-12 flex justify-center">
        <div class="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
      <div v-else class="dashboard-card-content">
        <div class="dashboard-field">
          <label class="dashboard-label">Shareable URL</label>
          <input :value="formUrl" read-only class="input-field bg-surface/50 text-gray-300 text-sm font-mono" />
        </div>
        <div class="flex flex-col sm:flex-row gap-3 mt-6">
          <button type="button" @click="copyLink" class="btn-primary w-full sm:w-auto sm:min-w-[120px]">
            {{ copied ? 'Copied!' : 'Copy link' }}
          </button>
          <a
            :href="formUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="btn-secondary w-full sm:w-auto text-center no-underline"
          >
            Open in new tab
          </a>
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
  formUrl,
  copied,
  copyLink,
  init,
} = useDashboardData()

onMounted(() => init())
</script>
