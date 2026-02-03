<template>
  <div
    class="login-page min-h-screen flex flex-col items-center justify-center p-4 sm:p-6 safe-area relative overflow-hidden"
    style="
      font-family: 'Inter', system-ui, -apple-system, BlinkMacSystemFont, sans-serif;
      background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 40%, #e0f2fe 70%, #ccfbf1 100%);
    "
  >
    <!-- Soft decorative shapes -->
    <div
      class="absolute top-0 left-0 w-64 h-64 rounded-full opacity-30"
      style="background: radial-gradient(circle, #7dd3fc 0%, transparent 70%); transform: translate(-30%, -30%);"
      aria-hidden="true"
    />
    <div
      class="absolute bottom-0 right-0 w-80 h-80 rounded-full opacity-25"
      style="background: radial-gradient(circle, #5eead4 0%, transparent 70%); transform: translate(20%, 20%);"
      aria-hidden="true"
    />

    <div class="login-card w-full max-w-sm relative z-10">
      <div
        class="bg-white/95 backdrop-blur rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-200/60 p-8 sm:p-10 text-center"
      >
        <!-- Top icon: clinic / appointments -->
        <div
          class="inline-flex items-center justify-center w-14 h-14 rounded-xl mb-6 text-slate-600"
          style="background: linear-gradient(135deg, #e0f2fe 0%, #ccfbf1 100%);"
          aria-hidden="true"
        >
          <svg class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>

        <h1 class="text-2xl sm:text-3xl font-bold text-slate-800 tracking-tight mb-2">
          Clinic Leads Dashboard
        </h1>
        <p class="text-slate-600 text-sm sm:text-base leading-relaxed mb-8 max-w-xs mx-auto">
          Sign in to manage your clinic form and view submissions.
        </p>

        <button
          type="button"
          @click="signIn"
          :disabled="loading"
          aria-label="Continue with Google"
          class="w-full flex items-center justify-center gap-3 px-5 py-4 rounded-xl bg-white border-2 border-slate-200 text-slate-800 font-semibold text-base hover:bg-slate-50 hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2 active:bg-slate-100 disabled:opacity-60 disabled:cursor-not-allowed transition-colors shadow-sm"
        >
          <svg class="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          <span>{{ loading ? 'Redirecting…' : 'Continue with Google' }}</span>
        </button>

        <p v-if="error" class="mt-4 text-sm text-red-600" role="alert">
          {{ error }}
        </p>

        <p class="mt-6 text-xs text-slate-500">
          <a
            href="mailto:support@example.com"
            class="text-sky-600 hover:text-sky-700 underline underline-offset-2 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-1 rounded"
          >
            Need help? Contact support
          </a>
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { signInWithGoogle } from '../lib/supabase'

const router = useRouter()
const loading = ref(false)
const error = ref('')

async function signIn() {
  loading.value = true
  error.value = ''
  try {
    await signInWithGoogle()
    // OAuth redirects away; on return router sends to /dashboard
  } catch (e) {
    error.value = e.message || 'Sign in failed. Please try again.'
    loading.value = false
  }
}
</script>
