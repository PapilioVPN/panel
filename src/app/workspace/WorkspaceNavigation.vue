<script setup lang="ts">
import type { Component } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import {
  PhGauge, PhGlobeHemisphereWest, PhKey, PhShieldCheck,
  PhShoppingBag, PhSignOut, PhTelegramLogo, PhUsersThree,
} from '@phosphor-icons/vue'
import PanelBrand from '../../shared/branding/PanelBrand.vue'
import type { PanelOperator } from '../session'
import type { WorkspaceArea } from '../../shared/workspace/section'
import { workspaceSections } from './sections'

defineProps<{ operator: PanelOperator; exiting: boolean }>()
defineEmits<{ navigate: []; signOut: [] }>()
const { t } = useI18n()
const route = useRoute()
const icons = {
  core: PhShieldCheck,
  shop: PhShoppingBag,
  vpn: PhKey,
  network: PhGlobeHemisphereWest,
  dealers: PhUsersThree,
  telegram: PhTelegramLogo,
} satisfies Record<WorkspaceArea, Component>
</script>

<template>
  <div class="workspace-navigation">
    <div class="workspace-brand">
      <PanelBrand />
      <slot name="close" />
    </div>

    <nav class="workspace-links" :aria-label="t('app.workspace')">
      <p class="navigation-label">{{ t('app.workspace') }}</p>
      <RouterLink class="navigation-item" active-class="navigation-current" :to="{ name: 'overview' }" @click="$emit('navigate')">
        <PhGauge :size="21" weight="duotone" aria-hidden="true" />
        <span>{{ t('app.overview') }}</span>
      </RouterLink>
      <p class="navigation-label applications-label">{{ t('app.apps') }}</p>
      <RouterLink
        v-for="section in workspaceSections"
        :key="section.id"
        class="navigation-item"
        :class="{ 'navigation-current': route.meta.workspaceArea === section.id }"
        :to="{ name: section.id }"
        @click="$emit('navigate')"
      >
        <component :is="icons[section.id]" :size="20" aria-hidden="true" />
        <span>{{ t('app.' + section.id) }}</span>
      </RouterLink>
    </nav>

    <footer class="workspace-operator">
      <div class="operator-avatar" aria-hidden="true">{{ operator.initials }}</div>
      <div class="operator-label">
        <bdi>{{ operator.displayName }}</bdi>
        <small>{{ t('app.operator') }}</small>
      </div>
      <button
        class="workspace-icon-button operator-exit"
        type="button"
        :disabled="exiting"
        :aria-label="t('app.signOut')"
        :title="t('app.signOut')"
        @click="$emit('signOut')"
      >
        <PhSignOut :size="19" aria-hidden="true" />
      </button>
    </footer>
  </div>
</template>

<style scoped>
.workspace-navigation {
  display: flex;
  flex-direction: column;
  block-size: 100%;
  min-block-size: 0;
}

.workspace-brand {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: .4rem;
  min-block-size: var(--workspace-topbar);
  padding-inline: 1.3rem .85rem;
  border-block-end: 1px solid var(--workspace-rule);
}

.workspace-links { flex: 1; overflow-y: auto; padding: 1.35rem .75rem; }
.navigation-label {
  margin: 0 .6rem .47rem;
  color: var(--subtle);
  font-size: .75rem;
  font-weight: 650;
}
.applications-label { margin-block-start: 1.55rem; }

.navigation-item {
  display: flex;
  align-items: center;
  gap: .68rem;
  min-block-size: 2.63rem;
  margin-block: .13rem;
  padding-inline: .65rem;
  border: 1px solid transparent;
  border-radius: .6rem;
  color: var(--subtle);
  font-size: .89rem;
  text-decoration: none;
}

.navigation-item svg { flex: none; }

.navigation-current {
  color: var(--accent);
  background: var(--workspace-selected);
  border-color: var(--workspace-selected-border);
  font-weight: 650;
}

.navigation-item:hover { background: var(--surface-hover); }

.workspace-operator {
  display: flex;
  align-items: center;
  gap: .56rem;
  min-inline-size: 0;
  padding: .75rem;
  border-block-start: 1px solid var(--workspace-rule);
}

.operator-avatar {
  display: grid;
  flex: none;
  place-items: center;
  inline-size: 2.23rem;
  block-size: 2.23rem;
  border: 1px solid var(--workspace-selected-border);
  border-radius: 50%;
  color: var(--accent);
  background: var(--workspace-selected);
  font: 650 .8rem 'Vazirmatn Variable', sans-serif;
}

.operator-label { display: grid; flex: 1; min-inline-size: 0; gap: .06rem; }
.operator-label bdi { overflow: hidden; font-size: .82rem; font-weight: 650; text-overflow: ellipsis; white-space: nowrap; }
.operator-label small { color: var(--subtle); font-size: .72rem; }
.operator-exit { flex: none; inline-size: 2.55rem; block-size: 2.55rem; }
</style>
