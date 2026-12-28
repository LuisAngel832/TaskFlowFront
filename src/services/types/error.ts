export type ApiErrorDetail =
  | { kind: 'validation'; status: 400; fieldErrors: Record<string, string> }
  | { kind: 'http'; status: number; message: string }
  | { kind: 'network' }

const NETWORK_MESSAGE = 'No se pudo conectar con el servidor.'
const VALIDATION_MESSAGE = 'Revisa los campos marcados.'

function messageOf(detail: ApiErrorDetail): string {
  switch (detail.kind) {
    case 'http':
      return detail.message
    case 'network':
      return NETWORK_MESSAGE
    case 'validation':
      return VALIDATION_MESSAGE
  }
}

/** Único error que lanza la capa de servicios. */
export class ApiError extends Error {
  readonly detail: ApiErrorDetail

  constructor(detail: ApiErrorDetail) {
    super(messageOf(detail))
    this.name = 'ApiError'
    this.detail = detail
  }

  get status(): number | null {
    return this.detail.kind === 'network' ? null : this.detail.status
  }
}
