<script setup lang="ts">
import { computed, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useQuery } from '@tanstack/vue-query'
import { getCoreRowModel, useVueTable } from '@tanstack/vue-table'
import type { ColumnDef } from '@tanstack/vue-table'
import {
  DropdownMenuContent, DropdownMenuItemIndicator, DropdownMenuPortal, DropdownMenuRadioGroup,
  DropdownMenuRadioItem, DropdownMenuRoot, DropdownMenuTrigger,
} from 'reka-ui'
import { PhCaretDown, PhCaretLeft, PhCaretRight, PhCheck, PhFunnelSimple, PhMagnifyingGlass, PhShieldCheck, PhX } from '@phosphor-icons/vue'
import WorkspaceHeading from '../../../shared/workspace/WorkspaceHeading.vue'
import OperatorRoleFilter from './OperatorRoleFilter.vue'
import OperatorStatus from './OperatorStatus.vue'
import RecordState from './RecordState.vue'
import { useOperatorFilters } from './useOperatorFilters'
import { operatorKeys } from './operators'
import type { OperatorRecord, OperatorsSource } from './operators'
import { operatorFeedback } from './operatorFeedback'
import { asciiDigits, localizeDigits } from '../../../shared/locale/digits'

const props = defineProps<{ source: OperatorsSource }>()
const { t, locale } = useI18n()
const route = useRoute()
const { criteria, search, editSearch, applySearch, update } = useOperatorFilters()
const direction = computed(() => locale.value === 'fa' ? 'rtl' : 'ltr')
const searchText = computed({
  get: () => /^[0-9۰-۹٠-٩]+$/.test(search.value) ? localizeDigits(asciiDigits(search.value), locale.value) : search.value,
  set: (value: string) => { search.value = value },
})
const statuses = [
  { value: 'all', label: 'allStatuses' },
  { value: 'active', label: 'active' },
  { value: 'inactive', label: 'inactive' },
] as const
const status = computed(() => {
  if (criteria.value.is_active === true) return 'active'
  if (criteria.value.is_active === false) return 'inactive'
  return 'all'
})
const statusTitle = computed(() => t('operators.' + (status.value === 'all' ? 'allStatuses' : status.value)))
const filtered = computed(() => !!(criteria.value.q || criteria.value.role_id || criteria.value.is_active !== undefined))
const result = useQuery({
  queryKey: computed(() => operatorKeys.list(criteria.value)),
  queryFn: ({ queryKey, signal }) => props.source.list(queryKey[3], signal),
})
const data = result.data
watch(data, value => {
  if (!value || value.records.length) return
  const lastPage = Math.max(value.totalPages, 1)
  if (criteria.value.page > lastPage) void update({ page: lastPage > 1 ? String(lastPage) : undefined }, true)
}, { immediate: true })
const columns: ColumnDef<OperatorRecord>[] = [{ id: 'name' }, { id: 'email' }, { id: 'status' }, { id: 'updated' }]
const table = useVueTable({
  get data() { return data.value?.records ?? [] },
  columns,
  getRowId: record => record.id,
  getCoreRowModel: getCoreRowModel(),
  manualPagination: true,
})

const numbers = computed(() => new Intl.NumberFormat(locale.value))
const dates = computed(() => new Intl.DateTimeFormat(locale.value === 'fa' ? 'fa-IR-u-ca-persian' : 'en-GB', {
  dateStyle: 'medium', timeZone: 'Asia/Tehran',
}))
const countText = computed(() => {
  const count = data.value?.totalItems ?? 0
  const start = data.value?.records.length ? (criteria.value.page - 1) * criteria.value.per_page + 1 : 0
  const end = start ? start + (data.value?.records.length ?? 1) - 1 : 0
  const n = numbers.value
  return t('operators.counts', { count: n.format(count), start: n.format(start), end: n.format(end) })
})

function changeStatus(value: unknown) {
  if ((value !== 'active' && value !== 'inactive' && value !== 'all') || value === status.value) return
  void update({ status: value === 'all' ? undefined : value })
}
function clearSearch() {
  search.value = ''
  applySearch()
}
function clearFilters() {
  void update({ q: undefined, role: undefined, status: undefined })
}
</script>

<template>
  <div class="operators-page">
    <WorkspaceHeading :title="t('operators.title')" :description="t('operators.description')" />

    <section class="operator-panel" :aria-label="t('operators.title')">
      <div class="operator-toolbar" role="group" :aria-label="t('operators.filter')">
        <form class="operator-search main-operator-search" @submit.prevent="applySearch()">
          <PhMagnifyingGlass :size="18" aria-hidden="true" />
          <input
            v-model="searchText"
            type="search"
            maxlength="255"
            :placeholder="t('operators.search')"
            :aria-label="t('operators.search')"
            @input="editSearch"
          >
          <button v-if="search" class="operator-search-clear" type="button" :aria-label="t('operators.clearSearch')" @click="clearSearch"><PhX :size="15" aria-hidden="true" /></button>
        </form>
        <div class="operator-filters">
          <DropdownMenuRoot :dir="direction">
            <DropdownMenuTrigger class="operator-control operator-filter" :aria-label="t('operators.status') + ': ' + statusTitle">
              <PhFunnelSimple :size="16" aria-hidden="true" /><span>{{ statusTitle }}</span><PhCaretDown :size="13" aria-hidden="true" />
            </DropdownMenuTrigger>
            <DropdownMenuPortal>
              <DropdownMenuContent class="operator-popover" align="start" :side-offset="7">
                <DropdownMenuRadioGroup :model-value="status" @update:model-value="changeStatus">
                  <DropdownMenuRadioItem v-for="item in statuses" :key="item.value" :value="item.value" class="operator-option">
                    {{ t('operators.' + item.label) }}
                    <DropdownMenuItemIndicator><PhCheck :size="15" aria-hidden="true" /></DropdownMenuItemIndicator>
                  </DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenuPortal>
          </DropdownMenuRoot>
          <OperatorRoleFilter :source="source" :role-id="criteria.role_id" @select="id => update({ role: id })" />
          <button v-if="filtered" type="button" class="operator-clear" @click="clearFilters">{{ t('operators.clear') }}</button>
        </div>
      </div>

      <RecordState v-if="result.isPending.value" kind="loading" :message="t('operators.load')" />
      <RecordState v-else-if="result.isError.value" kind="error" :message="t('operators.' + operatorFeedback(result.error.value))" :action="t('operators.retry')" @action="result.refetch()" />
      <template v-else-if="data">
        <div v-if="data.records.length" class="operator-table-wrap">
          <table class="operator-table" :aria-label="t('operators.title')">
            <thead><tr><th scope="col">{{ t('operators.name') }}</th><th scope="col" class="operator-hide-narrow">{{ t('operators.email') }}</th><th scope="col">{{ t('operators.status') }}</th><th scope="col" class="operator-hide-narrow">{{ t('operators.updated') }}</th></tr></thead>
            <tbody>
              <tr v-for="row in table.getRowModel().rows" :key="row.id">
                <th scope="row">
                  <RouterLink class="operator-identity" :to="{ name: 'operators', params: { operatorId: row.id }, query: route.query }">
                    <span class="operator-avatar" aria-hidden="true">{{ row.original.firstName[0] }}{{ row.original.lastName[0] }}</span>
                    <span class="operator-label">
                      <span class="operator-name">
                        <bdi>{{ row.original.firstName }} {{ row.original.lastName }}</bdi>
                        <span v-if="row.original.superAdmin" class="operator-admin-icon" :title="t('operators.superAdmin')">
                          <PhShieldCheck :size="15" aria-hidden="true" /><span class="workspace-sr">{{ t('operators.superAdmin') }}</span>
                        </span>
                      </span>
                      <bdi dir="ltr" class="operator-mobile">{{ localizeDigits(row.original.mobile, locale) }}</bdi>
                    </span>
                  </RouterLink>
                </th>
                <td class="operator-hide-narrow"><bdi v-if="row.original.email" dir="ltr">{{ row.original.email }}</bdi><span v-else class="operator-muted">{{ t('operators.noEmail') }}</span></td>
                <td><OperatorStatus :active="row.original.active" /></td>
                <td class="operator-hide-narrow"><time :datetime="row.original.updatedAt">{{ dates.format(new Date(row.original.updatedAt)) }}</time></td>
              </tr>
            </tbody>
          </table>
        </div>
        <RecordState
          v-else
          kind="empty"
          :message="t(filtered ? 'operators.empty' : 'operators.noOperators')"
          :action="filtered ? t('operators.clear') : undefined"
          @action="clearFilters"
        />
        <footer v-if="data.totalItems || data.hasPrev" class="operator-pagination">
          <span class="operator-page-count">{{ countText }}</span>
          <div class="operator-page-buttons" role="group" :aria-label="t('operators.pager', { page: numbers.format(criteria.page), pages: numbers.format(Math.max(data.totalPages, 1)) })">
            <button
              type="button"
              class="operator-control operator-page-button"
              :disabled="!data.hasPrev"
              :aria-label="t('operators.prev')"
              @click="update({ page: criteria.page === 2 ? undefined : String(criteria.page - 1) })"
            ><component :is="direction === 'rtl' ? PhCaretRight : PhCaretLeft" :size="17" aria-hidden="true" /></button>
            <span>{{ t('operators.pager', { page: numbers.format(criteria.page), pages: numbers.format(Math.max(data.totalPages, 1)) }) }}</span>
            <button
              type="button"
              class="operator-control operator-page-button"
              :disabled="!data.hasNext"
              :aria-label="t('operators.next')"
              @click="update({ page: String(criteria.page + 1) })"
            ><component :is="direction === 'rtl' ? PhCaretLeft : PhCaretRight" :size="17" aria-hidden="true" /></button>
          </div>
        </footer>
      </template>
    </section>
  </div>
</template>
