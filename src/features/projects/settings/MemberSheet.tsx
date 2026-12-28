import { UserMinus } from 'lucide-react'
import { useCallback } from 'react'
import {
  Button,
  ConfirmBar,
  Description,
  DescriptionList,
  Sheet,
  SheetBody,
  SheetFooter,
  Text,
} from '@/components/ui'
import { useConfirmation } from '@/hooks/useConfirmation'
import { formatDate } from '@/lib/dates'
import { errorMessage } from '@/lib/errors'
import { useRemoveMember, useTransferProject } from '../queries'
import { roleLabel, type ProjectMember } from './members'

interface MemberSheetProps {
  projectId: number
  member: ProjectMember
  /** El propietario puede expulsar a los demás o cederles el proyecto. */
  canManage: boolean
  onClose: () => void
}

export function MemberSheet({ projectId, member, canManage, onClose }: Readonly<MemberSheetProps>) {
  const { confirming, confirm, cancel } = useConfirmation<'remove' | 'transfer'>()
  const removeMember = useRemoveMember(projectId)
  const transferProject = useTransferProject(projectId)
  const pending = removeMember.isPending || transferProject.isPending

  const requestClose = useCallback(() => {
    if (pending) return
    if (confirming) cancel()
    else onClose()
  }, [cancel, confirming, onClose, pending])

  const ask = (action: 'remove' | 'transfer') => {
    removeMember.reset()
    transferProject.reset()
    confirm(action)
  }

  // Al expulsar, este panel puede desmontarse antes de terminar: `then` se ejecuta igualmente.
  // Los fallos ya se muestran en la confirmación.
  const closeAfter = (action: Promise<unknown>) => void action.then(onClose, () => undefined)

  return (
    <Sheet title="Miembro" onRequestClose={requestClose} onForcedClose={onClose}>
      <SheetBody>
        <Text as="h3" size="lg" weight="semibold" className="wrap-anywhere">
          {member.name}
        </Text>
        <DescriptionList>
          <Description term="Correo electrónico">
            <Text as="span" className="wrap-anywhere">
              {member.email}
            </Text>
          </Description>
          <Description term="Rol">{roleLabel(member)}</Description>
          {member.joinedAt && (
            <Description term="Se unió">
              <time dateTime={member.joinedAt}>{formatDate(member.joinedAt)}</time>
            </Description>
          )}
        </DescriptionList>
      </SheetBody>

      {canManage && (
        <SheetFooter>
          <div hidden={confirming !== null} className="flex flex-wrap justify-between gap-2">
            <Button
              variant="dangerGhost"
              icon={UserMinus}
              className="-ml-3"
              onClick={() => ask('remove')}
            >
              Expulsar
            </Button>
            <Button onClick={() => ask('transfer')}>Hacer propietario</Button>
          </div>
          {confirming === 'remove' && (
            <ConfirmBar
              message={
                removeMember.isError
                  ? errorMessage(removeMember.error)
                  : '¿Expulsar? Sus tareas quedarán sin asignar.'
              }
              cancelLabel="Conservar"
              confirmLabel="Expulsar"
              loading={removeMember.isPending}
              onCancel={cancel}
              onConfirm={() => closeAfter(removeMember.mutateAsync(member.userId))}
            />
          )}
          {confirming === 'transfer' && (
            <ConfirmBar
              message={
                transferProject.isError
                  ? errorMessage(transferProject.error)
                  : '¿Ceder el proyecto? Pasarás a ser miembro y solo esa persona podrá devolvértelo.'
              }
              cancelLabel="Cancelar"
              confirmLabel="Ceder"
              loading={transferProject.isPending}
              onCancel={cancel}
              onConfirm={() => closeAfter(transferProject.mutateAsync(member.email))}
            />
          )}
        </SheetFooter>
      )}
    </Sheet>
  )
}
