<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import OperatorDetails from './OperatorDetails.vue'
import OperatorList from './OperatorList.vue'
import type { OperatorsSource } from './operators'
import './operators.css'

defineProps<{ source: OperatorsSource }>()
const route = useRoute()
const id = computed(() => typeof route.params.operatorId === 'string' ? route.params.operatorId : undefined)
</script>

<template>
  <OperatorDetails v-if="id" :id="id" :source="source" />
  <OperatorList v-else :source="source" />
</template>
