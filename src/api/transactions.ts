import { http } from './http'
import type {
  PageResponse,
  SummaryResponse,
  TransactionRequest,
  TransactionResponse,
} from '../types'

export async function getTransactions(
  page = 0,
  size = 10,
): Promise<PageResponse<TransactionResponse>> {
  const { data } = await http.get<PageResponse<TransactionResponse>>('/transactions', {
    params: { page, size },
  })
  return data
}

export async function getTransactionSummary(): Promise<SummaryResponse> {
  const { data } = await http.get<SummaryResponse>('/transactions/summary')
  return data
}

export async function getTransactionById(id: number): Promise<TransactionResponse> {
  const { data } = await http.get<TransactionResponse>(`/transactions/${id}`)
  return data
}

export async function createTransaction(
  payload: TransactionRequest,
): Promise<TransactionResponse> {
  const { data } = await http.post<TransactionResponse>('/transactions', payload)
  return data
}

export async function updateTransaction(
  id: number,
  payload: TransactionRequest,
): Promise<TransactionResponse> {
  const { data } = await http.put<TransactionResponse>(`/transactions/${id}`, payload)
  return data
}

export async function deleteTransaction(id: number): Promise<string> {
  const { data } = await http.delete<string>(`/transactions/${id}`)
  return data
}
