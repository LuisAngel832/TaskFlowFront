import { describe, expect, it } from 'vitest'
import type { Member } from '@/services/types/project'
import { addMemberSchema, toProjectMembers } from './members'

const member = (userId: number, email: string): Member => ({
  userId,
  name: email,
  email,
  joinedAt: null,
})
const project = { id: 1, projectName: 'Web', description: '', ownerEmail: 'leo@x.test' }

describe('miembros', () => {
  it('pone primero al propietario actual y conserva el orden de los demás', () => {
    const members = [member(1, 'ana@x.test'), member(2, 'leo@x.test'), member(3, 'mia@x.test')]
    const result = toProjectMembers(members, project)
    expect(result.map(({ id }) => id)).toEqual([2, 1, 3])
    expect(result.map(({ isOwner }) => isOwner)).toEqual([true, false, false])
  })

  it('exige un correo para agregar', () => {
    expect(addMemberSchema.safeParse({ email: ' ' }).success).toBe(false)
    expect(addMemberSchema.safeParse({ email: 'leo' }).success).toBe(false)
    expect(addMemberSchema.parse({ email: ' leo+qa@x.test ' })).toEqual({ email: 'leo+qa@x.test' })
  })
})
