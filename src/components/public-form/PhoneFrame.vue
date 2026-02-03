<template>
  <div
    class="phone-frame"
    :style="frameStyle"
  >
    <div class="phone-frame__device">
      <!-- Top row: Close (X) + optional progress -->
      <header class="phone-frame__header">
        <div v-if="showProgress" class="phone-frame__progress-wrap">
          <div class="phone-frame__progress-track">
            <div
              class="phone-frame__progress-fill"
              :style="progressStyle"
            />
          </div>
          <span class="phone-frame__step-label">Step {{ step }} of {{ totalSteps }}</span>
        </div>
        <button
          v-if="showClose"
          type="button"
          class="phone-frame__close"
          aria-label="Close form"
          @click="$emit('close')"
        >
          <svg class="phone-frame__close-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </header>

      <!-- Optional title (e.g. for steps 2–6) -->
      <h2 v-if="title" class="phone-frame__title">{{ title }}</h2>

      <!-- Content slot: scrollable middle -->
      <div class="phone-frame__content">
        <slot />
      </div>

      <!-- Bottom action slot: primary button pinned with padding -->
      <footer v-if="$slots.footer" class="phone-frame__footer">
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
  title: { type: String, default: '' },
  showClose: { type: Boolean, default: true },
})

defineEmits(['close'])

const showProgress = computed(() => props.step > 1 && props.totalSteps > 1)

const frameStyle = computed(() => ({ '--brand': props.brandColor }))

const progressStyle = computed(() => ({
  width: `${((props.step - 1) / (props.totalSteps - 1)) * 100}%`,
  backgroundColor: props.brandColor,
}))
</script>

<style scoped>
.phone-frame {
  width: 100%;
  max-width: 420px;
  min-height: min(100%, 100vh);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 24px 16px 32px;
  background: radial-gradient(ellipse 80% 50% at 50% 0%, rgba(30, 35, 50, 0.6), transparent 60%),
    radial-gradient(ellipse 100% 100% at 50% 100%, rgba(0, 0, 0, 0.4), transparent 50%),
    linear-gradient(180deg, #0f1419 0%, #151a22 40%, #12161d 100%);
}
@media (min-height: 600px) {
  .phone-frame {
    min-height: 85vh;
  }
}

/* Phone device: brand-tinted inner screen, fixed size */
.phone-frame__device {
  width: 100%;
  max-width: 420px;
  min-height: clamp(720px, 80vh, 90vh);
  border-radius: 24px;
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--brand, #2563eb) 20%, #0b1020),
    #0b1020
  );
  border: 1px solid color-mix(in srgb, var(--brand, #2563eb) 25%, rgba(255, 255, 255, 0.08));
  box-shadow:
    0 0 0 1px color-mix(in srgb, var(--brand, #2563eb) 20%, transparent),
    0 8px 32px color-mix(in srgb, var(--brand, #2563eb) 12%, transparent);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  display: flex;
  flex-direction: column;
  position: relative;
  overflow: hidden;
}

/* Header: progress (steps 2–6) + Close top-right */
.phone-frame__header {
  flex-shrink: 0;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 44px 0 16px;
  min-height: 44px;
}

.phone-frame__progress-wrap {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding-top: 8px;
}

.phone-frame__progress-track {
  height: 4px;
  background: rgba(255, 255, 255, 0.15);
  border-radius: 2px;
  overflow: hidden;
}

.phone-frame__progress-fill {
  height: 100%;
  border-radius: 2px;
  transition: width 0.25s ease;
}

.phone-frame__step-label {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.8);
}

.phone-frame__close {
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
  border-radius: 0 24px 0 0;
  cursor: pointer;
  transition: color 0.2s, background 0.2s;
}
.phone-frame__close:hover,
.phone-frame__close:focus-visible {
  color: #fff;
  background: rgba(255, 255, 255, 0.06);
}
.phone-frame__close:focus-visible {
  outline: 2px solid var(--brand, #2563eb);
  outline-offset: 2px;
}

.phone-frame__close-icon {
  width: 20px;
  height: 20px;
}

/* Optional title below header */
.phone-frame__title {
  flex-shrink: 0;
  font-size: 1.125rem;
  font-weight: 600;
  color: #fff;
  margin: 0 24px 16px;
  line-height: 1.3;
}

/* Content: scrollable, consistent padding */
.phone-frame__content {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 16px 24px 24px;
  -webkit-overflow-scrolling: touch;
}

/* Footer: bottom action area, 24px padding */
.phone-frame__footer {
  flex-shrink: 0;
  padding: 24px;
  border-radius: 0 0 24px 24px;
}
</style>
