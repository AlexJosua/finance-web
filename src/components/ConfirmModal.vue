<script setup lang="ts">
defineProps<{
  open: boolean
  title: string
  message: string
  confirmLabel?: string
  cancelLabel?: string
  loadingLabel?: string
  loading?: boolean
}>()

const emit = defineEmits<{
  confirm: []
  cancel: []
}>()
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="open" class="modal-root" role="presentation">
        <div class="modal-backdrop" @click="!loading && emit('cancel')" />
        <div
          class="modal-card"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="confirm-title"
          aria-describedby="confirm-message"
        >
          <div class="modal-icon" aria-hidden="true">!</div>
          <h2 id="confirm-title">{{ title }}</h2>
          <p id="confirm-message" class="muted">{{ message }}</p>
          <div class="modal-actions">
            <button type="button" class="btn btn-ghost" :disabled="loading" @click="emit('cancel')">
              {{ cancelLabel || 'Cancel' }}
            </button>
            <button
              type="button"
              class="btn btn-danger"
              :disabled="loading"
              @click="emit('confirm')"
            >
              {{ loading ? loadingLabel || 'Please wait…' : confirmLabel || 'Confirm' }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
