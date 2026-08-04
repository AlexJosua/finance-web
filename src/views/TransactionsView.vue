<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { getErrorMessage } from '../api/http'
import * as transactionsApi from '../api/transactions'
import ConfirmModal from '../components/ConfirmModal.vue'
import TransactionForm from '../components/TransactionForm.vue'
import { useToastStore } from '../stores/toast'
import type { TransactionRequest, TransactionResponse } from '../types'

const toast = useToastStore()

const items = ref<TransactionResponse[]>([])
const page = ref(0)
const size = ref(10)
const totalPages = ref(0)
const totalElements = ref(0)
const loading = ref(true)
const saving = ref(false)
const deleting = ref(false)
const error = ref('')
const showForm = ref(false)
const editing = ref<TransactionResponse | null>(null)
const pendingDelete = ref<TransactionResponse | null>(null)

function formatMoney(value: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value)
}

async function load() {
  loading.value = true
  error.value = ''
  try {
    const data = await transactionsApi.getTransactions(page.value, size.value)
    items.value = data.content
    totalPages.value = data.totalPages
    totalElements.value = data.totalElements
  } catch (err) {
    error.value = getErrorMessage(err, 'Failed to load transactions')
  } finally {
    loading.value = false
  }
}

function openCreate() {
  editing.value = null
  showForm.value = true
}

function openEdit(tx: TransactionResponse) {
  editing.value = tx
  showForm.value = true
}

function closeForm() {
  showForm.value = false
  editing.value = null
}

async function onSubmit(payload: TransactionRequest) {
  saving.value = true
  error.value = ''
  try {
    if (editing.value) {
      await transactionsApi.updateTransaction(editing.value.id, payload)
      toast.success('Transaction updated')
    } else {
      await transactionsApi.createTransaction(payload)
      toast.success('Transaction created')
    }
    closeForm()
    await load()
  } catch (err) {
    const message = getErrorMessage(err, 'Failed to save transaction')
    error.value = message
    toast.error(message)
  } finally {
    saving.value = false
  }
}

function askDelete(tx: TransactionResponse) {
  pendingDelete.value = tx
}

function cancelDelete() {
  if (deleting.value) return
  pendingDelete.value = null
}

async function confirmDelete() {
  if (!pendingDelete.value) return
  deleting.value = true
  error.value = ''
  try {
    await transactionsApi.deleteTransaction(pendingDelete.value.id)
    toast.success(`Deleted “${pendingDelete.value.title}”`)
    pendingDelete.value = null
    if (items.value.length === 1 && page.value > 0) {
      page.value -= 1
    }
    await load()
  } catch (err) {
    const message = getErrorMessage(err, 'Failed to delete transaction')
    error.value = message
    toast.error(message)
  } finally {
    deleting.value = false
  }
}

async function goToPage(next: number) {
  if (next < 0 || next >= totalPages.value) return
  page.value = next
  await load()
}

onMounted(load)
</script>

<template>
  <section class="stack">
    <div class="page-header">
      <div>
        <h1>Transactions</h1>
        <p class="muted">{{ totalElements }} total · page {{ page + 1 }} of {{ totalPages || 1 }}</p>
      </div>
      <button type="button" class="btn btn-primary" @click="openCreate">Add transaction</button>
    </div>

    <p v-if="error" class="error">{{ error }}</p>

    <div v-if="showForm" class="panel">
      <div class="panel-head">
        <h2>{{ editing ? 'Edit transaction' : 'New transaction' }}</h2>
      </div>
      <TransactionForm
        :model-value="editing"
        :saving="saving"
        @submit="onSubmit"
        @cancel="closeForm"
      />
    </div>

    <div class="panel">
      <div v-if="loading" class="empty">Loading…</div>
      <div v-else-if="!items.length" class="empty">No transactions yet. Create your first one.</div>
      <table v-else class="table">
        <thead>
          <tr>
            <th>Title</th>
            <th>Type</th>
            <th>Category</th>
            <th>Date</th>
            <th class="num">Amount</th>
            <th class="actions">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="tx in items" :key="tx.id">
            <td>{{ tx.title }}</td>
            <td>
              <span class="badge" :data-type="tx.type.toUpperCase()">{{ tx.type }}</span>
            </td>
            <td>{{ tx.category }}</td>
            <td>{{ tx.transactionDate }}</td>
            <td class="num" :data-type="tx.type.toUpperCase()">
              {{ formatMoney(Number(tx.amount)) }}
            </td>
            <td class="actions">
              <button type="button" class="btn btn-ghost btn-sm" @click="openEdit(tx)">Edit</button>
              <button type="button" class="btn btn-danger btn-sm" @click="askDelete(tx)">
                Delete
              </button>
            </td>
          </tr>
        </tbody>
      </table>

      <div v-if="totalPages > 1" class="pagination">
        <button
          type="button"
          class="btn btn-ghost"
          :disabled="page === 0 || loading"
          @click="goToPage(page - 1)"
        >
          Previous
        </button>
        <span>Page {{ page + 1 }} / {{ totalPages }}</span>
        <button
          type="button"
          class="btn btn-ghost"
          :disabled="page >= totalPages - 1 || loading"
          @click="goToPage(page + 1)"
        >
          Next
        </button>
      </div>
    </div>

    <ConfirmModal
      :open="Boolean(pendingDelete)"
      title="Delete transaction?"
      :message="
        pendingDelete
          ? `“${pendingDelete.title}” will be removed permanently. This can’t be undone.`
          : ''
      "
      confirm-label="Delete"
      loading-label="Deleting…"
      :loading="deleting"
      @confirm="confirmDelete"
      @cancel="cancelDelete"
    />
  </section>
</template>
