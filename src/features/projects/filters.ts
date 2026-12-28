import { oneOf } from '@/lib/one-of'
import type { Project } from '@/services/types/project'

export const PROJECT_ROLES = ['ALL', 'OWNED', 'SHARED'] as const
export type ProjectRole = (typeof PROJECT_ROLES)[number]

export const PROJECT_SORTS = ['recent', 'name'] as const
export type ProjectSort = (typeof PROJECT_SORTS)[number]

export interface ProjectFilters {
  role: ProjectRole
  sort: ProjectSort
}

export const DEFAULT_FILTERS: ProjectFilters = { role: 'ALL', sort: 'recent' }

export function readFilters(params: URLSearchParams): ProjectFilters {
  return {
    role: oneOf(PROJECT_ROLES, params.get('role')) ?? DEFAULT_FILTERS.role,
    sort: oneOf(PROJECT_SORTS, params.get('sort')) ?? DEFAULT_FILTERS.sort,
  }
}

/** La API no devuelve la fecha de creación, pero los ID son crecientes. */
const COMPARATORS: Record<ProjectSort, (a: Project, b: Project) => number> = {
  recent: (a, b) => b.id - a.id,
  name: (a, b) =>
    a.projectName.localeCompare(b.projectName, 'es', { sensitivity: 'base', numeric: true }) ||
    a.id - b.id,
}

export interface ProjectView {
  visible: Project[]
  counts: Record<ProjectRole, number>
}

export function applyFilters(
  projects: Project[],
  { role, sort }: ProjectFilters,
  userEmail: string | undefined,
): ProjectView {
  const owned = projects.filter((project) => project.ownerEmail === userEmail)
  const shared = projects.filter((project) => project.ownerEmail !== userEmail)
  const byRole = { ALL: projects, OWNED: owned, SHARED: shared }
  return {
    visible: byRole[role].toSorted(COMPARATORS[sort]),
    counts: { ALL: projects.length, OWNED: owned.length, SHARED: shared.length },
  }
}
