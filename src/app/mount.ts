import { createApp, shallowRef, watch } from 'vue'
import { createRouter, createWebHashHistory } from 'vue-router'
import { QueryClient, VueQueryPlugin } from '@tanstack/vue-query'
import type { OperatorsSource } from '../features/core/operators/operators'
import App from './App.vue'
import LoginView from './LoginView.vue'
import { sectionRoutes } from './workspace/sectionRoutes'
import { appMessages } from './locales'
import { accountMessages } from '../features/core/account/locales'
import type { PanelSession } from './session'
import type { ObserveNetwork, OverviewData } from '../features/overview/overview'
import { createPanelI18n, locales } from '../shared/locale/i18n'
import { createPanelTheme } from '../shared/theme/theme'
import '../shared/theme/base.css'
import '@fontsource-variable/inter'
import '@fontsource-variable/vazirmatn'

export function mountPanel(
  session: PanelSession = { operator: shallowRef(null) },
  features: { overview?: { data: OverviewData; observeNetwork?: ObserveNetwork }; operators?: OperatorsSource } = {},
) {
  const i18n = createPanelI18n()
  for (const locale of locales) {
    i18n.global.mergeLocaleMessage(locale, appMessages[locale])
    i18n.global.mergeLocaleMessage(locale, accountMessages[locale])
  }
  const appearance = createPanelTheme()
  const { overview, operators } = features
  const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: 20_000, retry: false } } })
  watch(session.operator, () => queryClient.clear(), { flush: 'sync' })

  async function loadOperatorsPage() {
    const [{ default: OperatorsPage }, { operatorMessages }] = await Promise.all([
      import('../features/core/operators/OperatorsPage.vue'),
      import('../features/core/operators/locales'),
    ])
    for (const locale of locales) i18n.global.mergeLocaleMessage(locale, operatorMessages[locale])
    return OperatorsPage
  }
  const router = createRouter({
    history: createWebHashHistory(),
    routes: [
      { path: '/', name: 'login', component: LoginView, props: { appearance, signIn: session.signIn } },
      {
        path: '/workspace',
        redirect: { name: 'overview' },
        component: () => import('./workspace/WorkspaceView.vue'),
        props: { appearance, session },
        meta: { requiresSession: true },
        children: [
          {
            path: '/overview',
            name: 'overview',
            component: async () => {
              const [{ default: OverviewPage }, { overviewMessages }] = await Promise.all([
                import('../features/overview/OverviewPage.vue'),
                import('../features/overview/locales'),
              ])
              for (const locale of locales) i18n.global.mergeLocaleMessage(locale, overviewMessages[locale])
              return OverviewPage
            },
            props: { data: overview?.data, observeNetwork: overview?.observeNetwork },
          },
          ...sectionRoutes(operators ? {
            operators: { path: 'operators/:operatorId?', component: loadOperatorsPage, props: { source: operators } },
          } : {}),
        ],
      },
      { path: '/:pathMatch(.*)*', redirect: { name: 'login' } },
    ],
    scrollBehavior(to, from, savedPosition) {
      if (savedPosition) return savedPosition
      if (to.path !== from.path) return { top: 0 }
      if (to.name === 'operators' && !to.params.operatorId && to.query.page !== from.query.page) {
        return { el: '.operator-panel', top: 12 }
      }
      return false
    },
  })
  router.beforeEach(to => {
    if (to.meta.requiresSession && !session.operator.value) return { name: 'login' }
    if (to.name === 'overview' && !overview) return operators ? { name: 'operators' } : { name: 'login' }
    if (to.name === 'login' && session.operator.value) {
      if (overview) return { name: 'overview' }
      if (operators) return { name: 'operators' }
    }
  })
  watch(session.operator, operator => {
    if (!operator && router.currentRoute.value.meta.requiresSession) {
      void router.replace({ name: 'login' })
    }
  })
  const app = createApp(App).use(i18n).use(router).use(VueQueryPlugin, { queryClient })
  void router.isReady().then(() => app.mount('#app'))
}
