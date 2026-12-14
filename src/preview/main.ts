import { shallowRef } from 'vue'
import { mountPanel } from '../app/mount'
import { workspaceSections } from '../app/workspace/sections'
import type { PanelOperator, PanelSession } from '../app/session'
import type { LoginInput } from '../features/core/account/login'
import { previewOperators } from './operators'
import { createPreviewNetwork, overview } from './overview'

const sample: LoginInput = { username: 'preview-operator', password: 'preview-account' }
const operatorRecord: PanelOperator = { displayName: 'آرمان رضایی', initials: 'آر' }
const sessionKey = 'papilio.preview.operator'
const previous = sessionStorage.getItem(sessionKey)
const firstSegment = /^#\/([a-z]+)(?:[/?]|$)/.exec(location.hash)?.[1]
const openedWorkspace = previous !== 'signed-out' &&
  (firstSegment === 'overview' || workspaceSections.some(section => section.id === firstSegment))
const operator = shallowRef<PanelOperator | null>(previous === 'active' || openedWorkspace ? operatorRecord : null)

const session: PanelSession = {
  operator,
  async signIn(input) {
    await new Promise(resolve => setTimeout(resolve, 360))
    if (input.username !== sample.username || input.password !== sample.password) return { status: 'rejected', code: 'invalid_credentials' }
    sessionStorage.setItem(sessionKey, 'active')
    operator.value = operatorRecord
    return { status: 'accepted' }
  },
  signOut() {
    sessionStorage.setItem(sessionKey, 'signed-out')
    operator.value = null
  },
}

mountPanel(session, {
  overview: { data: overview, observeNetwork: createPreviewNetwork(overview.network) },
  operators: previewOperators,
})
