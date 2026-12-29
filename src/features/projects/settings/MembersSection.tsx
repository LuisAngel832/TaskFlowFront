import { UserPlus } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import { Button, DataList, ErrorState, Panel, Text, type DataListColumn } from '@/components/ui'
import { useCurrentUser } from '@/features/auth/queries'
import { formatDate } from '@/lib/dates'
import type { Project } from '@/services/types/project'
import { useMembers } from '../queries'
import { AddMemberSheet } from './AddMemberSheet'
import { roleLabel, toProjectMembers, type ProjectMember } from './members'
import { MemberSheet } from './MemberSheet'

const COLUMNS: DataListColumn<ProjectMember>[] = [
  {
    header: 'Rol',
    width: '7rem',
    cell: (member) => (
      <Text as="span" className="pb-2 @4xl:pb-0">
        {roleLabel(member)}
      </Text>
    ),
  },
  {
    header: 'Correo electrónico',
    width: 'minmax(0,1fr)',
    cell: ({ email }) => (
      <Text as="span" tone="muted" title={email} className="min-w-0 truncate pb-2 @4xl:pb-0">
        {email}
      </Text>
    ),
  },
  {
    // Con filas apiladas se lee al abrir el miembro.
    header: 'Se unió',
    width: '8rem',
    cell: ({ joinedAt }) =>
      joinedAt && (
        <Text as="time" dateTime={joinedAt} numeric className="hidden @4xl:block">
          {formatDate(joinedAt)}
        </Text>
      ),
  },
]

interface MembersSectionProps {
  project: Project
  isOwner: boolean
}

export function MembersSection({ project, isOwner }: Readonly<MembersSectionProps>) {
  const { data: user } = useCurrentUser()
  const { data, error, isFetching, refetch } = useMembers(project.id)
  const members = useMemo(() => data && toProjectMembers(data, project), [data, project])
  const [adding, setAdding] = useState(false)
  const [openId, setOpenId] = useState<number | null>(null)
  const openMember = members?.find(({ id }) => id === openId)

  const closeAdd = useCallback(() => setAdding(false), [])
  const closeMember = useCallback(() => setOpenId(null), [])

  return (
    <Panel label="Miembros">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 md:px-5">
        <Text as="h2" size="section" weight="semibold">
          Miembros
        </Text>
        {isOwner && (
          <Button icon={UserPlus} onClick={() => setAdding(true)}>
            Agregar miembro
          </Button>
        )}
      </div>

      {!members && error ? (
        <ErrorState
          title="No se pudieron cargar los miembros"
          error={error}
          onRetry={() => void refetch()}
          retrying={isFetching}
        />
      ) : (
        <DataList
          items={members}
          loadingLabel="Cargando miembros"
          title={{
            header: 'Nombre',
            text: ({ name, email }) => (email === user?.email ? `${name} (tú)` : name),
            onOpen: ({ id }) => setOpenId(id),
          }}
          columns={COLUMNS}
        />
      )}

      {adding && <AddMemberSheet projectId={project.id} onClose={closeAdd} />}
      {openMember && (
        <MemberSheet
          key={openMember.id}
          projectId={project.id}
          member={openMember}
          canManage={isOwner && !openMember.isOwner}
          onClose={closeMember}
        />
      )}
    </Panel>
  )
}
