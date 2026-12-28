import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { endSession, getSessionEnd, getToken, startSession, subscribeToSession } from '@/services/session'
import { ApiError } from '@/services/types/error'
import { loginSchema, registerSchema, toAuthErrors, toRegisterRequest } from './auth-form'
import { readNext, withNext } from './next-path'

const account = {
  name: 'Ana',
  email: 'ana@taskflow.test',
  password: 'taskflow-1',
  repeatPassword: 'taskflow-1',
}

function errorsOf(values: Partial<typeof account>) {
  const { error } = registerSchema.safeParse({ ...account, ...values })
  return Object.fromEntries(error?.issues.map(({ path, message }) => [path[0], message]) ?? [])
}

describe('registro', () => {
  it('no envía a la API la contraseña repetida', () => {
    expect(toRegisterRequest(account)).toEqual({
      name: 'Ana',
      email: 'ana@taskflow.test',
      password: 'taskflow-1',
    })
  })

  it('mide la contraseña en bytes, como BCrypt', () => {
    const accents = 'ñ'.repeat(40)
    expect(errorsOf({ password: accents, repeatPassword: accents })).toHaveProperty('password')
    const ascii = 'a'.repeat(72)
    expect(errorsOf({ password: ascii, repeatPassword: ascii })).toEqual({})
  })

  it('avisa si las contraseñas no coinciden aunque fallen otros campos', () => {
    expect(errorsOf({ name: ' ', repeatPassword: 'otra' })).toEqual({
      name: 'El nombre de usuario no puede estar vacío',
      repeatPassword: 'Las contraseñas no coinciden',
    })
  })
})

describe('acceso', () => {
  it('no exige a una cuenta existente las reglas del registro', () => {
    expect(loginSchema.safeParse({ email: 'ana@localhost', password: 'corta' }).success).toBe(true)
  })
})

describe('errores de la API', () => {
  it('lleva el correo repetido a su campo y las credenciales inválidas al formulario', () => {
    const http = (status: number, message: string) => new ApiError({ kind: 'http', status, message })
    expect(toAuthErrors(http(409, 'En uso'), ['name', 'email'])).toEqual([['email', 'En uso']])
    expect(toAuthErrors(http(401, 'No'), ['email', 'password'])).toEqual([['root', 'No']])
  })
})

describe('destino tras entrar', () => {
  const next = (value: string) => readNext(new URLSearchParams({ next: value }))

  it('conserva la ruta y sus filtros', () => {
    const path = '/projects/7?task=3&status=DONE'
    expect(readNext(new URL(withNext('/login', path), 'http://x').searchParams)).toBe(path)
  })

  it.each(['https://malo.test', '//malo.test', '/\\malo.test', '/\t/malo.test', '/.//malo.test'])(
    'rechaza %j',
    (value) => expect(next(value)).toBe('/'),
  )
})

describe('sesión', () => {
  beforeEach(() => {
    const store = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => store.set(key, value),
      removeItem: (key: string) => store.delete(key),
    })
  })
  afterEach(() => vi.unstubAllGlobals())

  it('avisa al abrirse y al caducar, y recuerda el motivo', () => {
    const seen: (string | null)[] = []
    const unsubscribe = subscribeToSession(() => seen.push(getToken()))
    startSession('jwt')
    endSession('expired')
    unsubscribe()
    startSession('otro')
    expect(seen).toEqual(['jwt', null])
    expect(getSessionEnd()).toBeNull()
  })
})
