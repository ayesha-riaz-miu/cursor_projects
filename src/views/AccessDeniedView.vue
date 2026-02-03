<template>
  <div class="min-h-screen bg-surface flex flex-col items-center justify-center p-6 safe-area">
    <h1 class="text-xl font-semibold text-white mb-2">Access denied</h1>
    <p class="text-gray-400 text-sm mb-6 text-center">Only doctor or admin users can access the dashboard.</p>
    <div class="flex flex-col gap-3 w-full max-w-xs">
      <button
        type="button"
        @click="signOutAndGoToLogin"
        class="w-full px-4 py-3 rounded-form bg-accent text-white font-medium hover:bg-blue-600"
      >
        Sign out and go to sign-in page
      </button>
      <router-link
        to="/login"
        class="px-4 py-2 rounded-form bg-surface-elevated text-white text-sm font-medium hover:bg-surface-elevated/80 text-center"
      >
        Back to login
      </router-link>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { signOut } from '../lib/supabase'

const router = useRouter()

async function signOutAndGoToLogin() {
  await signOut()
  router.push({ name: 'Login' })
}
</script>
