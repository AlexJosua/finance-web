<script setup lang="ts">
import { reactive, watch } from 'vue'
import type { TransactionRequest, TransactionResponse, TransactionType } from '../types'

const props = defineProps<{
  modelValue: TransactionResponse | null
  saving?: boolean
}>()

const emit = defineEmits<{
  submit: [payload: TransactionRequest]
  cancel: []
}>()

const form = reactive<TransactionRequest>({
  title: '',
  amount: 0,
  type: 'EXPENSE',
  category: '',
  transactionDate: new Date().toISOString().slice(0, 10),
})

watch(
  () => props.modelValue,
  (value) => {
    if (value) {
      form.title = value.title
      form.amount = Number(value.amount)
      form.type = (value.type.toUpperCase() === 'INCOME' ? 'INCOME' : 'EXPENSE') as TransactionType
      form.category = value.category
      form.transactionDate = value.transactionDate
    } else {
      form.title = ''
      form.amount = 0
      form.type = 'EXPENSE'
      form.category = ''
      form.transactionDate = new Date().toISOString().slice(0, 10)
    }
  },
  { immediate: true },
)

function onSubmit() {
  emit('submit', {
    title: form.title.trim(),
    amount: Number(form.amount),
    type: form.type,
    category: form.category.trim(),
    transactionDate: form.transactionDate,
  })
}
</script>

<template>
  <form class="tx-form" @submit.prevent="onSubmit">
    <div class="form-grid">
      <label>
        Title
        <input v-model="form.title" type="text" required maxlength="120" />
      </label>

      <label>
        Amount
        <input v-model.number="form.amount" type="number" required min="0.01" step="0.01" />
      </label>

      <label>
        Type
        <select v-model="form.type" required>
          <option value="INCOME">INCOME</option>
          <option value="EXPENSE">EXPENSE</option>
        </select>
      </label>

      <label>
        Category
        <input v-model="form.category" type="text" required maxlength="80" />
      </label>

      <label>
        Date
        <input v-model="form.transactionDate" type="date" required />
      </label>
    </div>

    <div class="form-actions">
      <button type="button" class="btn btn-ghost" @click="emit('cancel')">Cancel</button>
      <button type="submit" class="btn btn-primary" :disabled="saving">
        {{ saving ? 'Saving…' : modelValue ? 'Update' : 'Create' }}
      </button>
    </div>
  </form>
</template>
