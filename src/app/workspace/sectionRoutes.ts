import type { RouteRecordRaw, RouteRecordSingleView } from 'vue-router'
import { sectionPageName, workspaceSections } from './sections'

type SectionPageRoute = Pick<RouteRecordSingleView, 'component' | 'props'> & { path?: string }

export function sectionRoutes(implementations: Readonly<Record<string, SectionPageRoute>>): RouteRecordRaw[] {
  return workspaceSections.map(section => ({
    path: '/' + section.id,
    component: () => import('./WorkspaceSectionView.vue'),
    props: { section },
    meta: { workspaceArea: section.id },
    children: [
      {
        path: '',
        name: section.id,
        component: () => import('./SectionHome.vue'),
        props: { section },
      },
      ...section.pages.map(page => {
        const name = sectionPageName(section.id, page.slug)
        const implementation = implementations[name]
        if (implementation) return { ...implementation, path: implementation.path ?? page.slug, name }
        return {
          path: page.slug,
          name,
          component: () => import('./SectionPending.vue'),
          props: { page },
        }
      }),
    ],
  }))
}
