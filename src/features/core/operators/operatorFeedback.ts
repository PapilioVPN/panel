import { OperatorReadError } from './operators.api'

export function operatorFeedback(error: unknown, record = false) {
  if (!(error instanceof OperatorReadError)) return 'failed'
  if (error.code === 'connection_failed') return 'connection'
  if (error.code === 'invalid_response') return 'invalid'
  if (error.code === 'invalid_id') return 'notFound'
  switch (error.status) {
    case 400:
    case 422: return 'badQuery'
    case 401: return 'expired'
    case 403: return 'forbidden'
    case 404: return record && error.code !== 'route_not_found' ? 'notFound' : 'failed'
    case 429: return 'rateLimited'
    default: return 'failed'
  }
}
