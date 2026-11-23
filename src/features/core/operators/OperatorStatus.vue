<script setup lang="ts">
import { useI18n } from 'vue-i18n'
defineProps<{ active: boolean }>()
const { t } = useI18n()
</script>

<template>
  <span class="operator-status" :data-active="active">
    <i aria-hidden="true"></i>{{ t(active ? 'operators.active' : 'operators.inactive') }}
  </span>
</template>
