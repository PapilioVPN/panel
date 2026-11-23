import type { PanelLocale } from '../locale/i18n'

export type WorkspaceArea = 'core' | 'shop' | 'vpn' | 'network' | 'dealers' | 'telegram'

export type WorkspaceCopy = Record<PanelLocale, string>

export interface WorkspacePage {
  slug: string
  title: WorkspaceCopy
  description: WorkspaceCopy
}

export interface WorkspaceSection {
  id: WorkspaceArea
  description: WorkspaceCopy
  pages: readonly WorkspacePage[]
}
