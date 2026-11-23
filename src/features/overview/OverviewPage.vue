<script setup lang="ts">
import { computed, defineAsyncComponent, h, ref, shallowRef, watchEffect } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import {
  PhClock, PhCreditCard, PhHardDrives, PhPulse, PhTrendDown, PhTrendUp, PhUsers,
} from '@phosphor-icons/vue'
import NetworkLocations from './NetworkLocations.vue'
import type { ObserveNetwork, OverviewData, OverviewPeriod } from './overview'
import './overview.css'

const props = defineProps<{
  data: OverviewData
  theme: 'dark' | 'light'
  observeNetwork?: ObserveNetwork
}>()
const { t, locale } = useI18n()
const route = useRoute()
const router = useRouter()
const network = shallowRef(props.data.network)
const paused = ref(false)

watchEffect(onCleanup => {
  if (!props.observeNetwork || paused.value) return
  onCleanup(props.observeNetwork(observation => { network.value = observation }))
})
const TrafficChart = defineAsyncComponent({
  loader: () => import('./TrafficChart.vue'),
  loadingComponent: () => h('section', { class: 'overview-card panel-placeholder', role: 'status' }, t('overview.loadingChart')),
  errorComponent: () => h('section', { class: 'overview-card panel-placeholder', role: 'alert' }, t('overview.chartError')),
})

const number = computed(() => new Intl.NumberFormat(locale.value))
const units = computed(() => new Intl.NumberFormat(locale.value, { maximumFractionDigits: 2 }))
const percent = computed(() => new Intl.NumberFormat(locale.value, { style: 'percent', maximumFractionDigits: 1, signDisplay: 'exceptZero' }))
const period = computed<OverviewPeriod>(() => route.query.days === '30' ? 30 : 7)
const days = computed(() => props.data.traffic.slice(-period.value))
const totalTraffic = computed(() => days.value.reduce((total, day) => total + day.uploadGB + day.downloadGB, 0))
const observed = computed(() => new Intl.DateTimeFormat(locale.value === 'fa' ? 'fa-IR-u-ca-persian' : 'en-GB', {
  hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Tehran',
}).format(new Date(props.data.observedAt)))
const online = computed(() => network.value.countries.reduce((total, node) => total + node.online, 0))
const allNodes = computed(() => network.value.countries.reduce((total, node) => total + node.total, 0))

const metrics = computed(() => [
  { key: 'subscribers', icon: PhUsers, value: number.value.format(props.data.activeSubscriptions), tone: 'violet', note: t('overview.subscribersChange') },
  { key: 'onlineNodes', icon: PhHardDrives, value: number.value.format(online.value), tone: 'green', note: t('overview.onlineCount', { online: number.value.format(online.value), total: number.value.format(allNodes.value) }) },
  { key: 'totalTraffic', icon: PhPulse, value: units.value.format(totalTraffic.value / 1000), unit: t('overview.tb'), tone: 'blue', note: t('overview.lastDays', { count: number.value.format(period.value) }) },
  { key: 'totalSales', icon: PhCreditCard, value: number.value.format(props.data.salesIRR[period.value]), unit: t('overview.irr'), tone: 'amber', note: t('overview.lastDays', { count: number.value.format(period.value) }) },
])

function changePeriod(days: OverviewPeriod) {
  const query = { ...route.query }
  if (days === 30) query.days = '30'
  else delete query.days
  void router.replace({ query })
}
</script>

<template>
  <div class="overview-page">
    <div class="overview-heading">
      <div>
        <h1>{{ t('overview.title') }}</h1>
        <p>{{ t('overview.description') }}</p>
      </div>
      <div class="overview-period" role="group" :aria-label="t('overview.periodLabel')">
        <button type="button" :aria-pressed="period === 7" @click="changePeriod(7)">{{ t('overview.days7') }}</button>
        <button type="button" :aria-pressed="period === 30" @click="changePeriod(30)">{{ t('overview.days30') }}</button>
      </div>
    </div>

    <div class="overview-metrics">
      <section v-for="metric in metrics" :key="metric.key" class="overview-card overview-metric" :aria-labelledby="'metric-' + metric.key">
        <div class="metric-label">
          <span class="metric-icon" :data-tone="metric.tone"><component :is="metric.icon" :size="18" aria-hidden="true" /></span>
          <h2 :id="'metric-' + metric.key">{{ t('overview.' + metric.key) }}</h2>
        </div>
        <div class="metric-amount">
          <bdi v-if="metric.key === 'onlineNodes'" :key="metric.value" class="metric-online-value">{{ metric.value }}</bdi>
          <bdi v-else>{{ metric.value }}</bdi>
          <small v-if="metric.unit">{{ metric.unit }}</small>
        </div>
        <div class="metric-note">
          <bdi v-if="metric.key === 'subscribers'" class="metric-change" :class="{ 'metric-decline': data.subscriberChangePercent < 0 }">
            <component :is="data.subscriberChangePercent < 0 ? PhTrendDown : PhTrendUp" :size="15" aria-hidden="true" />
            {{ percent.format(data.subscriberChangePercent / 100) }}
          </bdi>
          <span>{{ metric.note }}</span>
        </div>
      </section>
    </div>

    <div class="overview-panels">
      <NetworkLocations
        v-model:paused="paused"
        :network="network"
        :sample-feed="!!observeNetwork"
      />
      <TrafficChart :days="days" :theme="theme" />
    </div>

    <div class="overview-footer">
      <PhClock :size="15" aria-hidden="true" />
      <span>{{ t('overview.updated', { time: observed }) }}</span>
    </div>
  </div>
</template>
