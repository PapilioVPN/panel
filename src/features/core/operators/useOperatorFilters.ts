import { computed, onScopeDispose, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { LocationQuery, LocationQueryRaw, LocationQueryValue } from 'vue-router'
import { asciiDigits } from '../../../shared/locale/digits'
import { isRecordId } from './operators'
import type { OperatorFilters } from './operators'

const perPage = 20
const maxPage = 2_147_483_647

function single(value: LocationQueryValue | LocationQueryValue[] | undefined) {
  return typeof value === 'string' ? value : undefined
}

export function parseOperatorFilters(query: LocationQuery): OperatorFilters {
  const pageString = single(query.page)
  const page = pageString && /^[1-9][0-9]{0,9}$/.test(pageString) ? Math.min(maxPage, Number(pageString)) : 1
  const roleId = single(query.role)
  const status = single(query.status)
  return {
    page,
    per_page: perPage,
    q: single(query.q)?.trim().slice(0, 255) || undefined,
    role_id: isRecordId(roleId) ? roleId : undefined,
    is_active: status === 'active' ? true : status === 'inactive' ? false : undefined,
  }
}

export function useOperatorFilters() {
  const route = useRoute()
  const router = useRouter()
  const criteria = computed(() => parseOperatorFilters(route.query))
  const search = ref(criteria.value.q ?? '')
  let debounce: ReturnType<typeof setTimeout> | undefined

  function cancelSearch() { clearTimeout(debounce) }

  watch(() => route.fullPath, () => {
    cancelSearch()
    search.value = criteria.value.q ?? ''
  })
  onScopeDispose(cancelSearch)

  function searchValue() {
    const value = search.value.trim()
    return /^[0-9۰-۹٠-٩]+$/.test(value) ? asciiDigits(value) : value
  }

  function update(filters: LocationQueryRaw, replace = false) {
    cancelSearch()
    const q = searchValue() || undefined
    const query: LocationQueryRaw = { ...route.query, page: undefined, q, ...filters }
    if (!Object.hasOwn(filters, 'q') && q !== criteria.value.q) delete query.page
    for (const key of Object.keys(query)) {
      if (query[key] === undefined) delete query[key]
    }
    return router[replace ? 'replace' : 'push']({ query })
  }

  function applySearch(replace = false) {
    const q = searchValue()
    if (q === (criteria.value.q ?? '')) return
    void update({ q: q || undefined }, replace)
  }

  function editSearch() {
    cancelSearch()
    debounce = setTimeout(() => applySearch(true), 280)
  }

  return { criteria, search, editSearch, applySearch, update }
}
