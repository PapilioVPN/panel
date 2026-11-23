<script setup lang="ts">
import { watchEffect } from 'vue'
import { RouterView } from 'vue-router'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
watchEffect(() => { document.title = t('app.name') })
</script>

<template><RouterView /></template>
