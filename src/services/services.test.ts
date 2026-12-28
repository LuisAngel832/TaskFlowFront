import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { projectService } from './project.service'
import { taskService } from './task.service'
import { ApiError } from './types/error'

const BASE = 'http://localhost:8080/api/v1'
const fetchMock = vi.fn<typeof fetch>()

function reply(status: number, body?: unknown) {
  fetchMock.mockResolvedValueOnce(
    new Response(body === undefined ? null : JSON.stringify(body), { status }),
  )
}

async function failure(promise: Promise<unknown>): Promise<ApiError> {
  const error = await promise.then(
    () => null,
    (reason: unknown) => reason,
  )
  if (!(error instanceof ApiError)) throw new Error('Se esperaba un ApiError')
  return error
}

beforeEach(() => {
  vi.stubEnv('VITE_API_URL', BASE)
  vi.stubGlobal('fetch', fetchMock)
  vi.stubGlobal('localStorage', { getItem: () => 'jwt', setItem: vi.fn(), removeItem: vi.fn() })
})

afterEach(() => {
  fetchMock.mockReset()
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

describe('rutas que se confunden con facilidad', () => {
  it('remove elimina el proyecto: sin barra final, que solo sacaría al usuario', async () => {
    reply(204)
    await projectService.remove(7)
    expect(fetchMock.mock.calls[0]?.[0]).toBe(`${BASE}/projects/7`)
  })

  it('removeMember nunca apunta al proyecto entero', async () => {
    reply(204)
    await projectService.removeMember(7, 2)
    expect(fetchMock.mock.calls[0]?.[0]).toBe(`${BASE}/projects/7/members/2`)
  })
})

describe('peticiones', () => {
  it('envía el token y codifica el email del miembro', async () => {
    reply(200, { projectId: 7, userId: 2, joinedAt: '2026-01-01T10:00:00' })
    await projectService.addMember(7, 'leo+qa@taskflow.test')
    const [url, init] = fetchMock.mock.calls[0] ?? []
    expect(url).toBe(`${BASE}/projects/7?userEmail=leo%2Bqa%40taskflow.test`)
    expect(new Headers(init?.headers).get('Authorization')).toBe('Bearer jwt')
  })
})

describe('errores', () => {
  it('separa los errores de validación por campo', async () => {
    reply(400, { title: 'El título de la tarea no puede estar vacío' })
    const { detail } = await failure(taskService.update(1, { title: '' }))
    expect(detail).toEqual({
      kind: 'validation',
      status: 400,
      fieldErrors: { title: 'El título de la tarea no puede estar vacío' },
    })
  })

  it('no confunde un 400 general con uno de validación', async () => {
    reply(400, { timestamp: '2026-01-01T10:00:00', message: 'Fecha', details: 'uri=/api/v1/tasks' })
    const { detail } = await failure(taskService.update(1, {}))
    expect(detail).toEqual({ kind: 'http', status: 400, message: 'Fecha' })
  })

  it('tolera respuestas de error sin JSON', async () => {
    fetchMock.mockResolvedValueOnce(new Response('<html>', { status: 502 }))
    expect((await failure(projectService.list())).status).toBe(502)
  })

  it('convierte un fallo de conexión en error de red', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'))
    expect((await failure(projectService.list())).detail).toEqual({ kind: 'network' })
  })
})
