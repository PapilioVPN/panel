import { coreSection } from '../../features/core/section'
import { shopSection } from '../../features/shop/section'
import { vpnSection } from '../../features/vpn/section'
import { networkSection } from '../../features/network/section'
import { dealersSection } from '../../features/dealers/section'
import { telegramSection } from '../../features/telegram/section'
import type { WorkspaceArea, WorkspaceSection } from '../../shared/workspace/section'

export const workspaceSections: readonly WorkspaceSection[] = [
  coreSection, shopSection, vpnSection, networkSection, dealersSection, telegramSection,
]

export function sectionPageName(section: WorkspaceArea, page: string) {
  return section === 'core' && page === 'operators' ? 'operators' : `${section}-${page}`
}
