<script setup lang="ts">
import { computed } from 'vue'
import type { SummaryResponse } from '../types'

const props = defineProps<{
  summary: SummaryResponse | null
  loading?: boolean
}>()

const cards = computed(() => {
  const s = props.summary
  return [
    { label: 'Balance', value: s?.balance ?? 0, tone: 'balance' },
    { label: 'Income', value: s?.totalIncome ?? 0, tone: 'income' },
    { label: 'Expense', value: s?.totalExpense ?? 0, tone: 'expense' },
    { label: 'Transactions', value: s?.totalTransaction ?? 0, tone: 'count', isCount: true },
  ]
})

function formatMoney(value: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value)
}
</script>

<template>
  <div class="summary-grid" :class="{ skeleton: loading }">
    <article
      v-for="(card, index) in cards"
      :key="card.label"
      class="summary-card reveal-up"
      :data-tone="card.tone"
      :style="{ animationDelay: `${index * 80}ms` }"
    >
      <p class="summary-label">{{ card.label }}</p>
      <p class="summary-value">
        {{ card.isCount ? card.value : formatMoney(Number(card.value)) }}
      </p>
    </article>
  </div>
</template>
