<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { PhMoon, PhSun } from '@phosphor-icons/vue'
import LanguageMenu from '../shared/locale/LanguageMenu.vue'
import type { createPanelTheme } from '../shared/theme/theme'

const props = defineProps<{ appearance: ReturnType<typeof createPanelTheme> }>()
const { t } = useI18n()
const { theme, toggleTheme } = props.appearance
</script>

<template>
  <div class="panel-preferences">
    <LanguageMenu />
    <button
      class="theme-toggle"
      :aria-label="t(theme === 'dark' ? 'app.lightTheme' : 'app.darkTheme')"
      :title="t(theme === 'dark' ? 'app.lightTheme' : 'app.darkTheme')"
      type="button"
      @click="toggleTheme"
    >
      <Transition name="theme-icon">
        <PhSun v-if="theme === 'dark'" key="sun" :size="19" aria-hidden="true" />
        <PhMoon v-else key="moon" :size="18" aria-hidden="true" />
      </Transition>
    </button>
  </div>
</template>

<style scoped>
.panel-preferences { display: flex; align-items: center; gap: .18rem; }
.theme-toggle {
  display: grid;
  place-items: center;
  inline-size: 2.75rem;
  block-size: 2.75rem;
  padding: 0;
  border: 1px solid transparent;
  border-radius: var(--radius-control);
  color: var(--subtle);
  background: transparent;
  transition: background var(--motion-quick), color var(--motion-quick), border-color var(--motion-quick);
}
.theme-toggle svg { grid-area: 1 / 1; }
.theme-toggle:hover { color: var(--ink); border-color: var(--rule); background: var(--surface-hover); }
.theme-icon-enter-active, .theme-icon-leave-active {
  transition: rotate var(--motion-menu) var(--motion-ease), opacity var(--motion-quick);
}
.theme-icon-enter-from { opacity: 0; rotate: -35deg; }
.theme-icon-leave-to { opacity: 0; rotate: 35deg; }
</style>
