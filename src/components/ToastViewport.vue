<script setup lang="ts">
import { useToastStore } from '../stores/toast'

const toast = useToastStore()
</script>

<template>
  <div class="toast-viewport" aria-live="polite" aria-atomic="true">
    <TransitionGroup name="toast">
      <div
        v-for="item in toast.items"
        :key="item.id"
        class="toast"
        :data-tone="item.tone"
        role="status"
      >
        <span class="toast-message">{{ item.message }}</span>
        <button type="button" class="toast-close" aria-label="Dismiss" @click="toast.dismiss(item.id)">
          ×
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>
