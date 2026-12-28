import { z } from 'zod'
import type { Member, Project } from '@/services/types/project'

export interface ProjectMember extends Member {
  id: number
  isOwner: boolean
}

/** El propietario va primero; los demás conservan el orden de la API, por antigüedad. */
export function toProjectMembers(members: Member[], project: Project): ProjectMember[] {
  return members
    .map((member) => ({
      ...member,
      id: member.userId,
      isOwner: member.email === project.ownerEmail,
    }))
    .toSorted((a, b) => Number(b.isOwner) - Number(a.isOwner))
}

export const roleLabel = ({ isOwner }: ProjectMember) => (isOwner ? 'Propietario' : 'Miembro')

export const addMemberSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'El correo electrónico no puede estar vacío')
    .regex(/^[^\s@]+@\S+$/, { message: 'Debe ser un correo electrónico válido', abort: true }),
})
