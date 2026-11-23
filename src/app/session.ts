import type { ShallowRef } from 'vue'
import type { SignIn } from '../features/core/account/login'

export interface PanelOperator {
  displayName: string
  initials: string
}

export interface PanelSession {
  operator: Readonly<ShallowRef<PanelOperator | null>>
  signIn?: SignIn
  signOut?: () => void | Promise<void>
}
