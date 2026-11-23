<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { PhHourglassSimple } from '@phosphor-icons/vue'
import WorkspaceHeading from '../../shared/workspace/WorkspaceHeading.vue'
import type { WorkspacePage } from '../../shared/workspace/section'

defineProps<{ page: WorkspacePage }>()
const { t, locale } = useI18n()
const language = computed(() => locale.value === 'fa' ? 'fa' : 'en')
</script>

<template>
  <WorkspaceHeading :title="page.title[language]" :description="page.description[language]" />
  <section class="section-pending" :aria-label="page.title[language]">
    <span class="section-pending-icon"><PhHourglassSimple :size="21" aria-hidden="true" /></span>
    <p>{{ t('app.sectionPending') }}</p>
  </section>
</template>
