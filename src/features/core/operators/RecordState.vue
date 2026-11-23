<script setup lang="ts">
import { PhArrowClockwise, PhMagnifyingGlass, PhWarningCircle } from '@phosphor-icons/vue'
defineProps<{ kind: 'loading' | 'empty' | 'error'; message: string; action?: string }>()
defineEmits<{ action: [] }>()
</script>

<template>
  <div class="operator-state" :role="kind === 'error' ? 'alert' : 'status'">
    <span v-if="kind === 'loading'" class="operator-spinner" aria-hidden="true"></span>
    <component :is="kind === 'error' ? PhWarningCircle : PhMagnifyingGlass" v-else :size="26" aria-hidden="true" />
    <p>{{ message }}</p>
    <button v-if="action" type="button" class="operator-control" @click="$emit('action')">
      <PhArrowClockwise v-if="kind === 'error'" :size="16" aria-hidden="true" />{{ action }}
    </button>
  </div>
</template>
