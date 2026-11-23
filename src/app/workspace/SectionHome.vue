<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { PhCaretRight } from '@phosphor-icons/vue'
import WorkspaceHeading from '../../shared/workspace/WorkspaceHeading.vue'
import type { WorkspaceSection } from '../../shared/workspace/section'
import { sectionPageName } from './sections'

defineProps<{ section: WorkspaceSection }>()
const { locale, t } = useI18n()
const language = computed(() => locale.value === 'fa' ? 'fa' : 'en')
</script>

<template>
  <WorkspaceHeading :title="t('app.' + section.id)" :description="section.description[language]" />
  <div class="section-directory">
    <RouterLink
      v-for="page in section.pages"
      :key="page.slug"
      class="section-tile"
      :to="{ name: sectionPageName(section.id, page.slug) }"
    >
      <div class="section-tile-copy">
        <h2>{{ page.title[language] }}</h2>
        <p>{{ page.description[language] }}</p>
      </div>
      <PhCaretRight :size="18" class="section-tile-arrow" aria-hidden="true" />
    </RouterLink>
  </div>
</template>
