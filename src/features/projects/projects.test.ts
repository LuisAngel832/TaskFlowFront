import { describe, expect, it } from 'vitest'
import { toFieldErrors } from '@/lib/form-errors'
import { ApiError } from '@/services/types/error'
import type { Project } from '@/services/types/project'
import { applyFilters, readFilters } from './filters'
import { projectSchema } from './project-form'

const project = (id: number, projectName: string, ownerEmail: string): Project => ({
  id,
  projectName,
  description: 'x',
  ownerEmail,
})
const ana = 'ana@taskflow.test'
const projects = [
  project(1, 'Web', ana),
  project(2, 'Ámbar', 'leo@taskflow.test'),
  project(3, 'app 10', ana),
  project(4, 'App 9', ana),
]
const ids = (role: string, sort: string) =>
  applyFilters(projects, readFilters(new URLSearchParams({ role, sort })), ana).visible.map(
    ({ id }) => id,
  )

describe('lista de proyectos', () => {
  it('separa propios y compartidos sin cambiar los recuentos', () => {
    expect(ids('OWNED', 'recent')).toEqual([4, 3, 1])
    expect(ids('SHARED', 'recent')).toEqual([2])
    const { counts } = applyFilters(projects, { role: 'SHARED', sort: 'recent' }, ana)
    expect(counts).toEqual({ ALL: 4, OWNED: 3, SHARED: 1 })
  })

  it('ordena por nombre sin distinguir tildes ni mayúsculas, y los números por valor', () => {
    expect(ids('ALL', 'name')).toEqual([2, 4, 3, 1])
  })

  it('ignora filtros desconocidos en la URL', () => {
    expect(readFilters(new URLSearchParams('role=x&sort=y'))).toEqual({ role: 'ALL', sort: 'recent' })
  })
})

describe('formulario de proyecto', () => {
  it('exige nombre y descripción, como la API', () => {
    const { error } = projectSchema.safeParse({ projectName: ' ', description: ' ' })
    expect(error?.issues.map(({ path }) => path[0])).toEqual(['projectName', 'description'])
  })

  it('lleva los errores de la API a su campo y lo desconocido al formulario', () => {
    const error = new ApiError({
      kind: 'validation',
      status: 400,
      fieldErrors: { projectName: 'Vacío', otro: 'Raro' },
    })
    expect(toFieldErrors(error, ['projectName', 'description'])).toEqual([
      ['projectName', 'Vacío'],
      ['root', 'Raro'],
    ])
  })
})
