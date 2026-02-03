<template>
  <div class="min-h-screen bg-surface safe-area">
    <LeadCaptureForm
      @close="onClose"
      @submit="onSubmit"
    />
    <div
      v-if="submitted"
      class="fixed inset-0 z-50 flex flex-col items-center justify-center p-6 bg-surface"
    >
      <p class="text-lg font-semibold text-white mb-2">Thank you</p>
      <p class="text-gray-400 text-center text-sm">We’ve received your information and will be in touch soon.</p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import LeadCaptureForm from '../components/LeadCaptureForm.vue'

const submitted = ref(false)

function onClose() {
  if (!submitted.value) {
    window.history.back()
  }
}

function onSubmit(_payload) {
  submitted.value = true
  // In production: send payload to your backend or Firestore
}
</script>
