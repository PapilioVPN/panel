import { createCoreSession } from './app/coreSession'
import { mountPanel } from './app/mount'
import { createOperatorsApi } from './features/core/operators/operators.api'

const { session, read } = createCoreSession()
mountPanel(session, { operators: createOperatorsApi(read) })
