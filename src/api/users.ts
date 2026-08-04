import { http } from './http'
import type { UserResponse } from '../types'

export async function getMe(): Promise<UserResponse> {
  const { data } = await http.get<UserResponse>('/users/me')
  return data
}
