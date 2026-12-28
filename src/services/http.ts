import { getToken } from './session'
import { ApiError } from './types/error'

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api/v1'

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

interface RequestOptions {
  body?: unknown
  query?: Record<string, string>
  signal?: AbortSignal
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/**
 * La API responde a los errores con dos familias de cuerpo:
 * - validación (400): `{ campo: mensaje }`
 * - el resto: un objeto con `message` y `timestamp`
 */
export function toApiError(status: number, body: unknown): ApiError {
  if (isRecord(body)) {
    if ('timestamp' in body && typeof body.message === 'string') {
      return new ApiError({ kind: 'http', status, message: body.message })
    }
    const entries = Object.entries(body)
    if (status === 400 && entries.length > 0 && entries.every(([, v]) => typeof v === 'string')) {
      return new ApiError({
        kind: 'validation',
        status,
        fieldErrors: Object.fromEntries(entries) as Record<string, string>,
      })
    }
  }
  return new ApiError({
    kind: 'http',
    status,
    message: `El servidor respondió con un error (${status}).`,
  })
}

async function readBody(response: Response): Promise<unknown> {
  const text = await response.text()
  if (!text) return undefined
  try {
    return JSON.parse(text)
  } catch {
    return undefined
  }
}

export async function request<T>(
  method: Method,
  path: string,
  { body, query, signal }: RequestOptions = {},
): Promise<T> {
  const headers = new Headers({ Accept: 'application/json' })
  const token = getToken()
  if (token) headers.set('Authorization', `Bearer ${token}`)
  if (body !== undefined) headers.set('Content-Type', 'application/json')

  const search = query ? `?${new URLSearchParams(query)}` : ''

  let response: Response
  let payload: unknown
  try {
    response = await fetch(`${BASE_URL}${path}${search}`, {
      method,
      headers,
      signal,
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    payload = await readBody(response)
  } catch (error) {
    // Una cancelación no es un fallo de red: la gestiona quien canceló.
    if (signal?.aborted) throw error
    throw new ApiError({ kind: 'network' })
  }

  if (!response.ok) throw toApiError(response.status, payload)
  return payload as T
}
