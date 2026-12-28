import { request } from './http'
import type { AuthResponse, LoginRequest, RegisterRequest } from './types/auth'

export const authService = {
  login: (body: LoginRequest) => request<AuthResponse>('POST', '/auth/login', { body }),
  register: (body: RegisterRequest) => request<AuthResponse>('POST', '/auth/register', { body }),
  me: (signal?: AbortSignal) => request<AuthResponse>('GET', '/auth/me', { signal }),
}
