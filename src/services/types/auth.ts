export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  name: string
  email: string
  password: string
}

export interface AuthResponse {
  id: number
  username: string
  email: string
  /** Solo tiene valor en la respuesta de /login. */
  token: string | null
}
