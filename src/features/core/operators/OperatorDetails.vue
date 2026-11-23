<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useQuery } from '@tanstack/vue-query'
import { PhArrowLeft, PhShieldCheck } from '@phosphor-icons/vue'
import RecordState from './RecordState.vue'
import OperatorStatus from './OperatorStatus.vue'
import { isRecordId, operatorKeys } from './operators'
import type { OperatorsSource } from './operators'
import { operatorFeedback } from './operatorFeedback'
import { localizeDigits } from '../../../shared/locale/digits'

const props = defineProps<{ source: OperatorsSource; id: string }>()
const route = useRoute()
const { t, locale } = useI18n()
const validId = computed(() => isRecordId(props.id))
const record = useQuery({
  queryKey: computed(() => operatorKeys.operator(props.id)),
  queryFn: ({ queryKey, signal }) => props.source.operator(queryKey[3], signal),
  enabled: validId,
})
const account = record.data
const roleId = computed(() => account.value?.roleId ?? '')
const role = useQuery({
  queryKey: computed(() => operatorKeys.role(roleId.value)),
  queryFn: ({ queryKey, signal }) => props.source.role(queryKey[3], signal),
  enabled: computed(() => !!roleId.value),
})
const dates = computed(() => new Intl.DateTimeFormat(locale.value === 'fa' ? 'fa-IR-u-ca-persian' : 'en-GB', {
  dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Tehran',
}))
const fullName = computed(() => account.value ? `${account.value.firstName} ${account.value.lastName}` : '')
</script>

<template>
  <div class="operators-page">
    <RouterLink class="operator-back" :to="{ name: 'operators', params: { operatorId: '' }, query: route.query }">
      <PhArrowLeft :size="16" aria-hidden="true" />{{ t('operators.back') }}
    </RouterLink>
    <div class="operators-heading"><h1><bdi>{{ fullName || t('operators.details') }}</bdi></h1></div>

    <section class="operator-record-card operator-panel" :aria-label="t('operators.details')">
      <RecordState v-if="!validId" kind="error" :message="t('operators.notFound')" />
      <RecordState v-else-if="record.isPending.value" kind="loading" :message="t('operators.load')" />
      <RecordState
        v-else-if="record.isError.value"
        kind="error"
        :message="t('operators.' + operatorFeedback(record.error.value, true))"
        :action="operatorFeedback(record.error.value, true) === 'notFound' ? undefined : t('operators.retry')"
        @action="record.refetch()"
      />
      <template v-else-if="account">
        <div class="operator-record-heading">
          <span class="operator-avatar record-avatar" aria-hidden="true">{{ account.firstName[0] }}{{ account.lastName[0] }}</span>
          <div>
            <h2>{{ t('operators.details') }}</h2>
            <div class="operator-record-tags">
              <OperatorStatus :active="account.active" />
              <span v-if="account.superAdmin" class="operator-super"><PhShieldCheck :size="15" aria-hidden="true" />{{ t('operators.superAdmin') }}</span>
            </div>
          </div>
        </div>
        <dl class="operator-fields">
          <div><dt>{{ t('operators.mobile') }}</dt><dd><bdi dir="ltr">{{ localizeDigits(account.mobile, locale) }}</bdi></dd></div>
          <div><dt>{{ t('operators.email') }}</dt><dd><bdi v-if="account.email" dir="ltr">{{ account.email }}</bdi><span v-else class="operator-muted">{{ t('operators.noEmail') }}</span></dd></div>
          <div>
            <dt>{{ t('operators.role') }}</dt>
            <dd><bdi v-if="role.data.value">{{ role.data.value.title }}</bdi><span v-else class="operator-muted">{{ t(role.isPending.value ? 'operators.load' : 'operators.roleMissing') }}</span></dd>
          </div>
          <div>
            <dt>{{ t('operators.accountStatus') }}</dt><dd>{{ t(account.active ? 'operators.active' : 'operators.inactive') }}</dd>
          </div>
          <div><dt>{{ t('operators.created') }}</dt><dd><time :datetime="account.createdAt">{{ dates.format(new Date(account.createdAt)) }}</time></dd></div>
          <div><dt>{{ t('operators.updated') }}</dt><dd><time :datetime="account.updatedAt">{{ dates.format(new Date(account.updatedAt)) }}</time></dd></div>
        </dl>
      </template>
    </section>
  </div>
</template>
