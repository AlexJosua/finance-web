export type TransactionType = 'INCOME' | 'EXPENSE'

export interface RegisterRequest {
  name: string
  email: string
  password: string
}

export interface LoginRequest {
  email: string
  password: string
}

export interface AuthResponse {
  id: number
  name: string
  email: string
}

export interface LoginResponse {
  message: string
  token: string
  id: number
  name: string
  email: string
}

export interface UserResponse {
  id: number
  name: string
  email: string
  createdAt: string
}

export interface TransactionRequest {
  title: string
  amount: number
  type: TransactionType
  category: string
  transactionDate: string
}

export interface TransactionResponse {
  id: number
  title: string
  amount: number
  type: string
  category: string
  transactionDate: string
}

export interface SummaryResponse {
  totalIncome: number
  totalExpense: number
  balance: number
  totalTransaction: number
}

export interface PageResponse<T> {
  content: T[]
  totalElements: number
  totalPages: number
  size: number
  number: number
  first: boolean
  last: boolean
  empty: boolean
}

export interface ApiErrorBody {
  timestamp?: string
  status?: number
  message?: string
  errors?: Record<string, string>
}
