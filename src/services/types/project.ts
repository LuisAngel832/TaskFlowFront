export interface Project {
  id: number
  projectName: string
  description: string
  ownerEmail: string
}

export interface CreateProjectRequest {
  projectName: string
  description: string
}

/** Los campos omitidos conservan su valor actual. */
export interface UpdateProjectRequest {
  projectName?: string
  description?: string
}

/** La API devuelve aquí `name` (no `projectName`) y omite `ownerEmail`. */
export interface UpdateProjectResponse {
  id: number
  name: string
  description: string
}

/** El propietario siempre aparece, aunque no tenga registro de miembro: entonces `joinedAt` es null. */
export interface Member {
  userId: number
  name: string
  email: string
  joinedAt: string | null
}

export interface AddMemberResponse {
  projectId: number
  userId: number
  joinedAt: string
}

export interface TransferOwnerRequest {
  projectId: number
  newOwnerEmail: string
}
