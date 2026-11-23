<script setup lang="ts">
defineProps<{ title: string; description?: string }>()
</script>

<template>
  <header class="workspace-heading">
    <div>
      <h1>{{ title }}</h1>
      <p v-if="description">{{ description }}</p>
    </div>
    <div v-if="$slots.actions" class="workspace-heading-actions"><slot name="actions" /></div>
  </header>
</template>

<style scoped>
.workspace-heading {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  justify-content: space-between;
  gap: .85rem 1rem;
  margin-block-end: clamp(1.17rem, 2.55vw, 2rem);
}
.workspace-heading h1 {
  margin: 0;
  overflow-wrap: anywhere;
  font-size: clamp(1.85rem, 3.2vw, 2.6rem);
  font-weight: 680;
  letter-spacing: -.047em;
  line-height: 1.18;
}
.workspace-heading h1:lang(fa) { font-weight: 720; letter-spacing: 0; line-height: 1.33; }
.workspace-heading p { margin: .42rem 0 0; color: var(--subtle); font-size: .89rem; }
.workspace-heading-actions { display: flex; flex-wrap: wrap; align-items: center; gap: .5rem; }
</style>
