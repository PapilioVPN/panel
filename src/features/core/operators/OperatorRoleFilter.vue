<script setup lang="ts">
import { computed, onScopeDispose, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useQuery } from '@tanstack/vue-query'
import { PhCaretDown, PhCheck, PhMagnifyingGlass } from '@phosphor-icons/vue'
import { PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from 'reka-ui'
import { operatorKeys } from './operators'
import type { OperatorsSource, RoleFilters } from './operators'
import { operatorFeedback } from './operatorFeedback'

const props = defineProps<{ source: OperatorsSource; roleId?: string }>()
const emit = defineEmits<{ select: [id?: string] }>()
const { t, locale } = useI18n()
const open = ref(false)
const page = ref(1)
const search = ref('')
const title = ref('')
const filter = computed<RoleFilters>(() => ({ page: page.value, per_page: 20, title: title.value || undefined }))
const direction = computed(() => locale.value === 'fa' ? 'rtl' : 'ltr')
let debounce: ReturnType<typeof setTimeout> | undefined

const roles = useQuery({
  queryKey: computed(() => operatorKeys.roles(filter.value)),
  queryFn: ({ queryKey, signal }) => props.source.roles(queryKey[3], signal),
  enabled: open,
})
const selected = useQuery({
  queryKey: computed(() => operatorKeys.role(props.roleId ?? '')),
  queryFn: ({ queryKey, signal }) => props.source.role(queryKey[3], signal),
  enabled: computed(() => !!props.roleId),
})
const selectedText = computed(() => {
  if (selected.data.value) return selected.data.value.title
  if (!props.roleId) return t('operators.anyRole')
  return t(selected.isPending.value ? 'operators.load' : 'operators.roleMissing')
})

watch(search, value => {
  clearTimeout(debounce)
  if (!open.value) return
  debounce = setTimeout(() => {
    page.value = 1
    title.value = value.trim()
  }, 250)
})
watch(open, value => {
  if (value) return
  clearTimeout(debounce)
  search.value = ''
  title.value = ''
  page.value = 1
})
onScopeDispose(() => clearTimeout(debounce))

function choose(id?: string) {
  emit('select', id)
  open.value = false
}
</script>

<template>
  <PopoverRoot v-model:open="open">
    <PopoverTrigger class="operator-control operator-filter" :aria-label="t('operators.role') + ': ' + selectedText">
      <span>{{ selectedText }}</span><PhCaretDown :size="13" aria-hidden="true" />
    </PopoverTrigger>
    <PopoverPortal>
      <PopoverContent class="operator-popover role-popover" :dir="direction" align="start" :side-offset="7" :aria-label="t('operators.role')">
        <label class="operator-search role-search">
          <PhMagnifyingGlass :size="16" aria-hidden="true" />
          <input v-model="search" type="search" :placeholder="t('operators.searchRole')" :aria-label="t('operators.searchRole')" maxlength="255">
        </label>
        <button class="operator-option" type="button" :aria-pressed="!roleId" @click="choose()">
          {{ t('operators.anyRole') }}<PhCheck v-if="!roleId" :size="15" aria-hidden="true" />
        </button>
        <p v-if="roles.isPending.value" class="operator-popover-note" role="status">{{ t('operators.load') }}</p>
        <div v-else-if="roles.isError.value" class="operator-popover-note" role="alert">
          {{ t('operators.' + operatorFeedback(roles.error.value)) }}
          <button type="button" class="operator-option" @click="roles.refetch()">{{ t('operators.retry') }}</button>
        </div>
        <template v-else-if="roles.data.value">
          <div v-if="roles.data.value.records.length" class="role-results">
            <button
              v-for="role in roles.data.value.records"
              :key="role.id"
              class="operator-option"
              type="button"
              :aria-pressed="role.id === roleId"
              @click="choose(role.id)"
            >
              <bdi>{{ role.title }}</bdi><PhCheck v-if="role.id === roleId" :size="15" aria-hidden="true" />
            </button>
          </div>
          <p v-else class="operator-popover-note">{{ t('operators.noRoles') }}</p>
          <div v-if="roles.data.value.hasPrev || roles.data.value.hasNext" class="role-pages">
            <button type="button" class="operator-control" :disabled="!roles.data.value.hasPrev" @click="page--">{{ t('operators.prev') }}</button>
            <button type="button" class="operator-control" :disabled="!roles.data.value.hasNext" @click="page++">{{ t('operators.next') }}</button>
          </div>
        </template>
      </PopoverContent>
    </PopoverPortal>
  </PopoverRoot>
</template>
