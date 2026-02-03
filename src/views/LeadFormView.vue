<template>
  <div class="min-h-screen bg-surface safe-area">
    <header class="sticky top-0 z-20 bg-surface/95 backdrop-blur flex items-center justify-between px-4 py-3 border-b border-surface-elevated">
      <router-link to="/" class="text-sm text-gray-400 hover:text-white">Back</router-link>
      <span class="text-sm text-gray-400 truncate max-w-[140px]">{{ user?.email }}</span>
      <button
        type="button"
        @click="signOutAndGoHome"
        class="text-sm text-gray-400 hover:text-white"
      >
        Sign out
      </button>
    </header>
    <main class="p-4 pb-8 max-w-lg mx-auto">
      <p class="text-gray-400 text-sm mb-4">Your lead capture form is ready to share. Open it below to preview or share the link.</p>
      <div class="bg-surface-card rounded-form p-4 border border-surface-elevated space-y-4">
        <button
          type="button"
          @click="showForm = true"
          class="w-full py-3 rounded-card bg-accent text-white font-medium hover:bg-blue-600 active:bg-blue-700 transition-colors"
        >
          Open lead capture form
        </button>
        <p class="text-sm text-gray-400">Share this link with leads (e.g. from social media):</p>
        <div class="flex gap-2">
          <input
            :value="captureUrl"
            read-only
            class="flex-1 px-3 py-2 rounded-card bg-surface border border-surface-elevated text-gray-300 text-sm focus:outline-none"
          />
          <button
            type="button"
            @click="copyLink"
            class="px-4 py-2 rounded-card bg-surface-elevated text-white text-sm font-medium hover:bg-surface-elevated/80 transition-colors"
          >
            {{ copied ? 'Copied' : 'Copy' }}
          </button>
        </div>
      </div>
    </main>
    <LeadCaptureForm
      v-if="showForm"
      @close="showForm = false"
      @submit="onSubmit"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { signOut, onAuthStateChange } from '../supabase'
import LeadCaptureForm from '../components/LeadCaptureForm.vue'

const router = useRouter()
const user = ref(null)
const showForm = ref(false)
const copied = ref(false)
const captureUrl = computed(() => {
  if (typeof window === 'undefined') return ''
  const base = window.location.origin + (import.meta.env.BASE_URL || '/').replace(/\/$/, '')
  return `${base}/capture`
})
let unsubAuth = () => {}

function copyLink() {
  navigator.clipboard.writeText(captureUrl.value).then(() => {
    copied.value = true
    setTimeout(() => { copied.value = false }, 2000)
  })
}

onMounted(() => {
  unsubAuth = onAuthStateChange((u) => {
    user.value = u
  })
})
onUnmounted(() => {
  unsubAuth?.unsubscribe?.()
})

async function signOutAndGoHome() {
  await signOut()
  router.push({ name: 'Login' })
}

function onSubmit(payload) {
  console.log('Lead submitted:', payload)
  showForm.value = false
  // In production: send to your backend or Supabase
}
</script>
