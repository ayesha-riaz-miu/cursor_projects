<template>
  <div class="min-h-screen safe-area bg-gradient-to-b from-surface via-surface to-slate-900/80">
    <header class="sticky top-0 z-20 bg-surface/90 backdrop-blur-sm border-b border-white/5">
      <div class="max-w-3xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
        <div class="flex flex-col min-w-0">
          <span class="text-xs font-medium text-gray-500 uppercase tracking-wider">Signed in</span>
          <span class="text-sm font-medium text-white truncate mt-0.5" :title="user?.email">{{ user?.email }}</span>
        </div>
        <button
          type="button"
          @click="signOutAndGoLogin"
          class="flex-shrink-0 text-sm font-medium text-gray-400 hover:text-white transition-colors px-3 py-1.5 rounded-lg hover:bg-white/5"
        >
          Sign out
        </button>
      </div>
      <!-- Tab bar: hide on submission detail -->
      <div v-if="!isDetail" class="border-b border-white/5 bg-surface/50">
        <div class="max-w-3xl mx-auto px-4 sm:px-6">
          <nav class="flex gap-0 overflow-x-auto scrollbar-hide -mb-px" aria-label="Dashboard tabs">
            <router-link
              v-for="tab in tabs"
              :key="tab.name"
              :to="tab.to"
              class="tab-link"
              :class="{ 'tab-link-active': isActive(tab.name) }"
            >
              {{ tab.label }}
            </router-link>
          </nav>
        </div>
      </div>
    </header>
    <main class="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-8 pb-12">
      <router-view />
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { signOut, onAuthStateChange } from '../lib/supabase'

const route = useRoute()
const router = useRouter()
const user = ref(null)
let unsubAuth = () => {}

const tabs = [
  { name: 'DashboardOverview', label: 'Overview', to: { name: 'DashboardOverview' } },
  { name: 'DashboardBranding', label: 'Branding', to: { name: 'DashboardBranding' } },
  { name: 'DashboardNotifications', label: 'Notifications', to: { name: 'DashboardNotifications' } },
  { name: 'DashboardShareLink', label: 'Share Link', to: { name: 'DashboardShareLink' } },
  { name: 'DashboardSubmissions', label: 'Submissions', to: { name: 'DashboardSubmissions' } },
]

const isDetail = computed(() => route.name === 'SubmissionDetail')

function isActive(name) {
  return route.name === name
}

onMounted(() => {
  unsubAuth = onAuthStateChange((u) => { user.value = u })
})
onUnmounted(() => { unsubAuth?.unsubscribe?.() })

async function signOutAndGoLogin() {
  await signOut()
  router.push({ name: 'Login' })
}
</script>

<style scoped>
.tab-link {
  @apply flex-shrink-0 px-4 py-3 text-sm font-medium text-gray-400 hover:text-white border-b-2 border-transparent transition-colors whitespace-nowrap;
}
.tab-link-active {
  @apply text-white border-accent;
}
.scrollbar-hide {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
.scrollbar-hide::-webkit-scrollbar {
  display: none;
}
</style>
