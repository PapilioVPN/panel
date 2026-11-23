<script setup lang="ts">
import logo from './papilio-mark.webp'

defineProps<{ compact?: boolean }>()
</script>

<template>
  <div class="panel-brand" :class="{ compact }">
    <img :src="logo" alt="" width="32" height="25">
    <span dir="ltr">PapilioVPN</span>
  </div>
</template>

<style scoped>
.panel-brand {
  display: flex;
  align-items: center;
  gap: .53rem;
  font: 660 1.1rem/1 'Inter Variable', sans-serif;
  letter-spacing: -.04em;
}
.panel-brand img { flex: none; object-fit: contain; }
@media (max-width: 370px) {
  .panel-brand { gap: .37rem; font-size: 1rem; }
  .panel-brand img { inline-size: 1.7rem; }
}
@media (max-width: 355px) {
  .compact span {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
}
</style>
