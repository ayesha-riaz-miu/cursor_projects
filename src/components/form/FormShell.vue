<template>
  <div class="form-shell">
    <div
      class="form-shell__card"
      :style="cardStyle"
    >
      <!-- Header: Back (steps 2–6) + progress + Close (X) -->
      <header class="form-shell__header" :class="{ 'form-shell__header--with-back': step > 1 }">
        <button
          v-if="step > 1"
          type="button"
          class="form-shell__back"
          aria-label="Previous step"
          @click="$emit('back')"
        >
          <svg class="form-shell__back-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <div v-if="showProgress" class="form-shell__progress-wrap">
          <div class="form-shell__progress-track">
            <div
              class="form-shell__progress-fill"
              :style="progressStyle"
            />
          </div>
          <span class="form-shell__step-label">Step {{ step }} of {{ totalSteps }}</span>
        </div>
        <button
          v-if="showClose"
          type="button"
          class="form-shell__close"
          aria-label="Close form"
          @click="$emit('close')"
        >
          <svg class="form-shell__close-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </header>

      <!-- Content: scrollable, 24px padding -->
      <div class="form-shell__content">
        <slot />
      </div>

      <!-- Footer: stable, 24px padding -->
      <footer v-if="$slots.footer" class="form-shell__footer">
        <slot name="footer" />
      </footer>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  brandColor: { type: String, default: '#2563eb' },
  step: { type: Number, required: true },
  totalSteps: { type: Number, default: 6 },
  showClose: { type: Boolean, default: true },
})

defineEmits(['close', 'back'])

const showProgress = computed(() => props.step > 1 && props.totalSteps > 1)

/** Hex to rgba for theme: primarySoft (0.15), primaryGlow (0.25) */
function hexToRgba(hex, alpha = 1) {
  if (!hex || typeof hex !== 'string') return `rgba(37, 99, 235, ${alpha})`
  const h = hex.replace(/^#/, '')
  const r = h.length === 3
    ? parseInt(h[0] + h[0], 16)
    : parseInt(h.slice(0, 2), 16)
  const g = h.length === 3
    ? parseInt(h[1] + h[1], 16)
    : parseInt(h.slice(2, 4), 16)
  const b = h.length === 3
    ? parseInt(h[2] + h[2], 16)
    : parseInt(h.slice(4, 6), 16)
  return `rgba(${r},${g},${b},${alpha})`
}

/** Theme vars on card: --brand, --brand-soft, --brand-glow */
const cardStyle = computed(() => {
  const primary = props.brandColor || '#2563eb'
  return {
    '--brand': primary,
    '--brand-soft': hexToRgba(primary, 0.15),
    '--brand-glow': hexToRgba(primary, 0.25),
  }
})

const progressStyle = computed(() => ({
  width: `${((props.step - 1) / Math.max(1, props.totalSteps - 1)) * 100}%`,
  backgroundColor: props.brandColor,
}))
</script>

<style scoped>
/* Outer wrapper: top-aligned, fill container so card fits in viewport */
.form-shell {
  width: 100%;
  max-width: 420px;
  min-height: 0;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  padding: 16px;
  background: radial-gradient(ellipse 80% 50% at 50% 0%, rgba(25, 30, 45, 0.7), transparent 60%),
    radial-gradient(ellipse 100% 100% at 50% 100%, rgba(0, 0, 0, 0.5), transparent 50%),
    linear-gradient(180deg, #0d1117 0%, #161b22 50%, #0d1117 100%);
}

/* Phone card: tall mobile aspect, brand-tinted background, never exceeds viewport */
.form-shell__card,
.form-shell__card *,
.form-shell__card *::before,
.form-shell__card *::after {
  box-sizing: border-box;
}

.form-shell__card {
  width: clamp(340px, 92vw, 420px);
  min-height: clamp(480px, 60svh, 680px);
  height: min(clamp(680px, 86vh, 820px), calc(100vh - 32px));
  height: min(clamp(680px, 86svh, 820px), calc(100svh - 32px));
  max-height: min(calc(100% - 32px), calc(100svh - 32px));
  border-radius: 28px;
  background:
    radial-gradient(120% 80% at 50% 0%, var(--brand-soft, rgba(37, 99, 235, 0.15)), transparent 60%),
    linear-gradient(180deg, rgba(255, 255, 255, 0.08), rgba(0, 0, 0, 0.35)),
    rgba(10, 14, 24, 0.85);
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow:
    0 24px 80px rgba(0, 0, 0, 0.55),
    0 0 0 1px var(--brand-soft, rgba(37, 99, 235, 0.15));
  display: flex;
  flex-direction: column;
  position: relative;
  overflow: hidden;
  min-height: 0;
}

/* Header: stable, 24px padding, space for close (and back when step > 1) */
.form-shell__header {
  flex-shrink: 0;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 24px 56px 0 24px;
  min-height: 52px;
}
.form-shell__header--with-back {
  padding-left: 56px;
}

.form-shell__back {
  position: absolute;
  top: 0;
  left: 0;
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgba(255, 255, 255, 0.7);
  border: none;
  background: transparent;
  border-radius: 28px 0 0 0;
  cursor: pointer;
  transition: color 0.2s, background 0.2s;
}
.form-shell__back:hover,
.form-shell__back:focus-visible {
  color: #fff;
  background: rgba(255, 255, 255, 0.06);
}
.form-shell__back:focus-visible {
  outline: 2px solid var(--brand-glow, var(--brand, #2563eb));
  outline-offset: 2px;
}

.form-shell__back-icon {
  width: 22px;
  height: 22px;
}

.form-shell__progress-wrap {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-shell__progress-track {
  height: 4px;
  background: rgba(255, 255, 255, 0.12);
  border-radius: 2px;
  overflow: hidden;
}

.form-shell__progress-fill {
  height: 100%;
  border-radius: 2px;
  transition: width 0.25s ease;
}

.form-shell__step-label {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.75);
}

.form-shell__close {
  position: absolute;
  top: 0;
  right: 0;
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgba(255, 255, 255, 0.7);
  border: none;
  background: transparent;
  border-radius: 0 28px 0 0;
  cursor: pointer;
  transition: color 0.2s, background 0.2s;
}
.form-shell__close:hover,
.form-shell__close:focus-visible {
  color: #fff;
  background: rgba(255, 255, 255, 0.06);
}
.form-shell__close:focus-visible {
  outline: 2px solid var(--brand, #2563eb);
  outline-offset: 2px;
}

.form-shell__close-icon {
  width: 20px;
  height: 20px;
}

/* Content: scrollable inside card, 24px padding – no text touches borders */
.form-shell__content {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 24px;
  -webkit-overflow-scrolling: touch;
}

/* Footer: sticky at bottom of card so Continue button always visible, subtle brand tint */
.form-shell__footer {
  flex-shrink: 0;
  position: sticky;
  bottom: 0;
  padding: 16px 24px 24px;
  background: linear-gradient(to top, #0f1419 0%, #131920 20%, rgba(15, 20, 25, 0.98) 100%);
  border-radius: 0 0 28px 28px;
}
</style>
