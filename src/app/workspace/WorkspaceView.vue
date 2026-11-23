<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { RouterView, useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import {
  DialogClose, DialogContent, DialogOverlay, DialogPortal, DialogRoot, DialogTitle, DialogTrigger,
} from 'reka-ui'
import { PhList, PhX } from '@phosphor-icons/vue'
import AppearanceControls from '../AppearanceControls.vue'
import WorkspaceNavigation from './WorkspaceNavigation.vue'
import PanelBrand from '../../shared/branding/PanelBrand.vue'
import type { PanelSession } from '../session'
import type { createPanelTheme } from '../../shared/theme/theme'
import './workspace.css'

const props = defineProps<{
  appearance: ReturnType<typeof createPanelTheme>
  session: PanelSession
}>()
const router = useRouter()
const route = useRoute()
const { t, locale } = useI18n()
const operator = props.session.operator
const drawer = ref(false)
const exiting = ref(false)
const signOutError = ref(false)
const main = ref<HTMLElement>()
const { theme } = props.appearance
const direction = computed(() => locale.value === 'fa' ? 'rtl' : 'ltr')

function focusMain() { main.value?.focus({ preventScroll: true }) }

onMounted(focusMain)
watch(() => route.path, focusMain, { flush: 'post' })

async function signOut() {
  if (exiting.value || !props.session.signOut) return
  exiting.value = true
  signOutError.value = false
  try {
    await props.session.signOut()
    drawer.value = false
    await router.replace({ name: 'login' })
  } catch {
    signOutError.value = true
  } finally {
    exiting.value = false
  }
}
</script>

<template>
  <div v-if="operator" class="workspace-frame">
    <a class="workspace-skip" href="#workspace-main" @click.prevent="main?.focus()">{{ t('app.skipNavigation') }}</a>
    <aside class="workspace-sidebar">
      <WorkspaceNavigation :operator="operator" :exiting="exiting" @sign-out="signOut" />
    </aside>

    <div class="workspace-body">
      <header class="workspace-topbar">
        <div class="mobile-navigation">
          <DialogRoot v-model:open="drawer">
            <DialogTrigger class="workspace-icon-button" :aria-label="t('app.openNavigation')">
              <PhList :size="24" aria-hidden="true" />
            </DialogTrigger>
            <DialogPortal>
              <DialogOverlay class="workspace-drawer-overlay" />
              <DialogContent class="workspace-drawer" :dir="direction" :aria-describedby="undefined">
                <DialogTitle class="workspace-sr">{{ t('app.workspace') }}</DialogTitle>
                <WorkspaceNavigation :operator="operator" :exiting="exiting" @navigate="drawer = false" @sign-out="signOut">
                  <template #close>
                    <DialogClose class="workspace-icon-button" :aria-label="t('app.closeNavigation')"><PhX :size="20" aria-hidden="true" /></DialogClose>
                  </template>
                </WorkspaceNavigation>
              </DialogContent>
            </DialogPortal>
          </DialogRoot>
          <PanelBrand compact />
        </div>
        <AppearanceControls :appearance="appearance" class="workspace-preferences" />
      </header>

      <main id="workspace-main" ref="main" class="workspace-main" tabindex="-1">
        <p v-if="signOutError" class="workspace-alert" role="alert">{{ t('app.signOutFailed') }}</p>
        <RouterView v-slot="{ Component }">
          <component :is="Component" v-bind="route.name === 'overview' ? { theme } : {}" />
        </RouterView>
      </main>
    </div>
  </div>
</template>
