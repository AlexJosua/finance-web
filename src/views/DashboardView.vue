<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { getErrorMessage } from '../api/http'
import * as transactionsApi from '../api/transactions'
import SummaryCards from '../components/SummaryCards.vue'
import SummaryChart from '../components/SummaryChart.vue'
import type { SummaryResponse, TransactionResponse } from '../types'

const summary = ref<SummaryResponse | null>(null)
const recent = ref<TransactionResponse[]>([])
const loading = ref(true)
const error = ref('')

function formatMoney(value: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value)
}

onMounted(async () => {
  try {
    const [summaryData, page] = await Promise.all([
      transactionsApi.getTransactionSummary(),
      transactionsApi.getTransactions(0, 5),
    ])
    summary.value = summaryData
    recent.value = page.content
  } catch (err) {
    error.value = getErrorMessage(err, 'Failed to load dashboard')
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <section class="stack">
    <div class="page-header reveal-up">
      <div>
        <h1>Dashboard</h1>
        <p class="muted">Overview of your balance and recent activity.</p>
      </div>
      <RouterLink class="btn btn-primary" to="/transactions">Manage transactions</RouterLink>
    </div>

    <p v-if="error" class="error">{{ error }}</p>

    <SummaryCards :summary="summary" :loading="loading" />

    <div class="dashboard-grid">
      <div class="panel reveal-up" style="animation-delay: 200ms">
        <SummaryChart :summary="summary" :loading="loading" />
      </div>

      <div class="panel reveal-up" style="animation-delay: 280ms">
        <div class="panel-head">
          <h2>Recent transactions</h2>
        </div>

        <div v-if="loading" class="empty">Loading…</div>
        <div v-else-if="!recent.length" class="empty">No transactions yet.</div>
        <table v-else class="table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Type</th>
              <th>Category</th>
              <th>Date</th>
              <th class="num">Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="tx in recent" :key="tx.id">
              <td>{{ tx.title }}</td>
              <td>
                <span class="badge" :data-type="tx.type.toUpperCase()">{{ tx.type }}</span>
              </td>
              <td>{{ tx.category }}</td>
              <td>{{ tx.transactionDate }}</td>
              <td class="num" :data-type="tx.type.toUpperCase()">
                {{ formatMoney(Number(tx.amount)) }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </section>
</template>
