<script setup lang="ts">
import { computed, onMounted, onScopeDispose, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { init, use } from 'echarts/core'
import type { EChartsCoreOption, EChartsType } from 'echarts/core'
import { LineChart } from 'echarts/charts'
import { GridComponent, TooltipComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import type { TrafficDay } from './overview'

use([LineChart, GridComponent, TooltipComponent, CanvasRenderer])

const props = defineProps<{ days: readonly TrafficDay[]; theme: 'dark' | 'light' }>()
const { t, locale } = useI18n()
const chartHost = ref<HTMLDivElement>()
const failed = ref(false)
let chart: EChartsType | undefined
let observer: ResizeObserver | undefined
const formatter = computed(() => new Intl.NumberFormat(locale.value))
const dates = computed(() => new Intl.DateTimeFormat(locale.value === 'fa' ? 'fa-IR-u-ca-persian' : 'en-GB', {
  month: 'short', day: 'numeric', timeZone: 'UTC',
}))
const dateLabel = (day: string) => dates.value.format(new Date(day + 'T00:00:00Z'))

function render() {
  if (!chart) return

  const styles = getComputedStyle(document.documentElement)
  const token = (key: string) => styles.getPropertyValue(key).trim()
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const download = token('--workspace-chart-download')
  const upload = token('--workspace-chart-upload')
  const typeface = locale.value === 'fa' ? 'Vazirmatn Variable' : 'Inter Variable'
  const dateLabels = props.days.map(day => dateLabel(day.date))
  const option: EChartsCoreOption = {
    animation: !reduced,
    animationDuration: 480,
    animationDurationUpdate: 320,
    textStyle: { color: token('--subtle'), fontFamily: typeface },
    grid: { top: 20, left: 48, right: 25, bottom: 35 },
    tooltip: {
      trigger: 'axis',
      renderMode: 'richText',
      backgroundColor: token('--workspace-card'),
      borderColor: token('--workspace-rule'),
      textStyle: { color: token('--ink'), fontFamily: typeface, fontSize: 13 },
      valueFormatter: (value: unknown) => typeof value === 'number'
        ? `${formatter.value.format(value)} ${t('overview.gb')}` : '—',
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: dateLabels,
      axisLabel: { color: token('--subtle'), hideOverlap: true, showMaxLabel: true, fontSize: 11, margin: 13 },
      axisLine: { lineStyle: { color: token('--workspace-rule') } },
      axisTick: { show: false },
    },
    yAxis: {
      type: 'value',
      min: 0,
      splitNumber: 4,
      axisLabel: { color: token('--subtle'), fontSize: 11, formatter: (value: number) => formatter.value.format(value) },
      splitLine: { lineStyle: { color: token('--workspace-rule'), type: 'dashed' } },
    },
    series: [
      {
        name: t('overview.download'), type: 'line', smooth: .27, showSymbol: false,
        data: props.days.map(day => day.downloadGB),
        lineStyle: { width: 2.4, color: download },
        itemStyle: { color: download },
        areaStyle: {
          color: {
            type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [{ offset: 0, color: download + '38' }, { offset: 1, color: download + '00' }],
          },
        },
      },
      {
        name: t('overview.upload'), type: 'line', smooth: .27, showSymbol: false,
        data: props.days.map(day => day.uploadGB),
        lineStyle: { width: 2, color: upload },
        itemStyle: { color: upload },
      },
    ],
  }
  chart.setOption(option)
}

onMounted(() => {
  if (!chartHost.value) return
  try {
    chart = init(chartHost.value)
    render()
    observer = new ResizeObserver(() => chart?.resize())
    observer.observe(chartHost.value)
    void document.fonts.ready.then(() => render())
  } catch {
    failed.value = true
  }
})
watch([() => props.days, () => props.theme, locale], render, { flush: 'post' })
onScopeDispose(() => {
  observer?.disconnect()
  chart?.dispose()
  chart = undefined
})
</script>

<template>
  <section class="overview-card traffic-card" aria-labelledby="traffic-heading">
    <div class="overview-card-heading">
      <div>
        <h2 id="traffic-heading">{{ t('overview.traffic') }}</h2>
        <p>{{ t('overview.trafficDescription') }}</p>
      </div>
      <div class="traffic-unit">{{ t('overview.gb') }}</div>
    </div>
    <div class="traffic-legend">
      <span><i class="download-dot"></i>{{ t('overview.download') }}</span>
      <span><i class="upload-dot"></i>{{ t('overview.upload') }}</span>
    </div>
    <div v-show="!failed" ref="chartHost" class="chart-host" data-traffic-chart aria-hidden="true" dir="ltr"></div>
    <p v-if="failed" class="chart-error" role="status">{{ t('overview.chartError') }}</p>

    <details class="traffic-data">
      <summary>{{ t('overview.trafficData') }}</summary>
      <table>
        <thead>
          <tr><th scope="col">{{ t('overview.date') }}</th><th scope="col">{{ t('overview.download') }}</th><th scope="col">{{ t('overview.upload') }}</th></tr>
        </thead>
        <tbody>
          <tr v-for="day in days" :key="day.date">
            <th scope="row">{{ dateLabel(day.date) }}</th>
            <td><bdi>{{ formatter.format(day.downloadGB) }}</bdi></td>
            <td><bdi>{{ formatter.format(day.uploadGB) }}</bdi></td>
          </tr>
        </tbody>
      </table>
    </details>
  </section>
</template>

<style scoped>
.traffic-unit { color: var(--subtle); font-size: .74rem; }
.traffic-legend {
  display: flex;
  flex-wrap: wrap;
  gap: .8rem;
  color: var(--subtle);
  font-size: .8rem;
}
.traffic-legend span { display: inline-flex; align-items: center; gap: .38rem; }
.traffic-legend i { inline-size: .5rem; block-size: .5rem; border-radius: 50%; }
.download-dot { background: var(--workspace-chart-download); }
.upload-dot { background: var(--workspace-chart-upload); }
.chart-host { inline-size: 100%; block-size: clamp(12rem, 21vw, 16rem); }
.chart-error { display: grid; place-items: center; min-block-size: 12rem; color: var(--subtle); }
.traffic-data { margin-block-start: .15rem; font-size: .8rem; }
.traffic-data summary { width: fit-content; min-block-size: 2rem; color: var(--accent); cursor: pointer; }
.traffic-data table { inline-size: 100%; border-collapse: collapse; }
.traffic-data th, .traffic-data td { padding: .36rem .2rem; text-align: start; border-block-end: 1px solid var(--workspace-rule); }
.traffic-data tbody th { font-weight: 500; }
</style>
