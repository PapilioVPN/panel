<script setup lang="ts">
import { useRouter } from 'vue-router'
import PanelBrand from '../shared/branding/PanelBrand.vue'
import type { createPanelTheme } from '../shared/theme/theme'
import LoginPage from '../features/core/account/LoginPage.vue'
import type { SignIn } from '../features/core/account/login'
import AppearanceControls from './AppearanceControls.vue'

const props = defineProps<{
  appearance: ReturnType<typeof createPanelTheme>
  signIn?: SignIn
}>()
const router = useRouter()
const { theme } = props.appearance
</script>

<template>
  <div class="panel">
    <header class="panel-header">
      <PanelBrand />
      <AppearanceControls :appearance="appearance" />
    </header>
    <LoginPage :theme="theme" :sign-in="signIn" @authenticated="router.replace({ name: 'overview' })" />
  </div>
</template>

<style scoped>
.panel {
  display: grid;
  grid-template-rows: auto 1fr;
  min-block-size: 100svh;
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: .75rem;
  inline-size: min(100%, 92rem);
  margin-inline: auto;
  padding: .85rem clamp(1rem, 3vw, 2.75rem);
}
</style>
