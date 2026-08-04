<script setup lang="ts">
import { computed } from 'vue'
import { Doughnut } from 'vue-chartjs'
import {
  ArcElement,
  Chart as ChartJS,
  Legend,
  Tooltip,
  type ChartData,
  type ChartOptions,
} from 'chart.js'
import type { SummaryResponse } from '../types'

ChartJS.register(ArcElement, Tooltip, Legend)

const props = defineProps<{
  summary: SummaryResponse | null
  loading?: boolean
}>()

const hasData = computed(() => {
  const income = Number(props.summary?.totalIncome ?? 0)
  const expense = Number(props.summary?.totalExpense ?? 0)
  return income > 0 || expense > 0
})

const chartData = computed<ChartData<'doughnut'>>(() => ({
  labels: ['Income', 'Expense'],
  datasets: [
    {
      data: [
        Number(props.summary?.totalIncome ?? 0),
        Number(props.summary?.totalExpense ?? 0),
      ],
      backgroundColor: ['#1a7a4c', '#b42318'],
      borderColor: ['#ffffff', '#ffffff'],
      borderWidth: 3,
      hoverOffset: 6,
    },
  ],
}))

const chartOptions: ChartOptions<'doughnut'> = {
  responsive: true,
  maintainAspectRatio: false,
  cutout: '62%',
  animation: {
    animateRotate: true,
    duration: 900,
  },
  plugins: {
    legend: {
      position: 'bottom',
      labels: {
        usePointStyle: true,
        padding: 16,
        font: { size: 13, weight: 600 },
        color: '#5f7168',
      },
    },
    tooltip: {
      callbacks: {
        label(context) {
          const value = Number(context.raw ?? 0)
          const formatted = new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0,
          }).format(value)
          return ` ${context.label}: ${formatted}`
        },
      },
    },
  },
}
</script>

<template>
  <div class="chart-panel">
    <div class="panel-head">
      <h2>Income vs Expense</h2>
      <p class="muted">Visual breakdown of your cash flow</p>
    </div>

    <div v-if="loading" class="chart-empty">Loading chart…</div>
    <div v-else-if="!hasData" class="chart-empty">
      Add income or expense transactions to see the chart.
    </div>
    <div v-else class="chart-wrap">
      <Doughnut :data="chartData" :options="chartOptions" />
    </div>
  </div>
</template>
