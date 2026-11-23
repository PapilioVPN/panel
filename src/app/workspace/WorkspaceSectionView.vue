<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { RouterLink, RouterView, useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { PhArrowLeft } from '@phosphor-icons/vue'
import type { WorkspaceSection } from '../../shared/workspace/section'
import { sectionPageName } from './sections'
import './sections.css'

defineProps<{ section: WorkspaceSection }>()
const { locale, t } = useI18n()
const route = useRoute()
const language = computed(() => locale.value === 'fa' ? 'fa' : 'en')
const navigation = ref<HTMLElement>()

watch(() => route.name, async () => {
  await nextTick()
  const activeLink = navigation.value?.querySelector<HTMLElement>('.section-link-active')
  activeLink?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
}, { immediate: true })
</script>

<template>
  <div class="section-view">
    <div v-if="route.name !== section.id" class="section-navigation">
      <RouterLink class="section-return" :to="{ name: section.id }">
        <PhArrowLeft :size="16" aria-hidden="true" />
        {{ t('app.' + section.id) }}
      </RouterLink>
      <nav ref="navigation" class="section-links" :aria-label="t('app.sectionNavigation', { section: t('app.' + section.id) })">
        <RouterLink
          v-for="page in section.pages"
          :key="page.slug"
          class="section-link"
          :class="{ 'section-link-active': route.name === sectionPageName(section.id, page.slug) }"
          :to="{ name: sectionPageName(section.id, page.slug), params: page.slug === 'operators' ? { operatorId: '' } : {} }"
        >
          {{ page.title[language] }}
        </RouterLink>
      </nav>
    </div>
    <RouterView />
  </div>
</template>
