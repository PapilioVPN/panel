<script setup lang="ts">
import { computed, onMounted, onScopeDispose, ref, shallowRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { geoArea, geoNaturalEarth1, geoPath } from 'd3-geo'
import type { Feature, FeatureCollection, MultiPolygon, Polygon } from 'geojson'
import { PhGlobeHemisphereWest, PhPause, PhPlay } from '@phosphor-icons/vue'
import type { CountryNodes, NetworkObservation } from './overview'
import countriesAsset from './geodata/countries.geojson?url'

type CountryShape = Feature<Polygon | MultiPolygon, { code: string }>
type World = FeatureCollection<Polygon | MultiPolygon, { code: string }>

const props = defineProps<{ network: NetworkObservation; sampleFeed: boolean }>()
const paused = defineModel<boolean>('paused', { required: true })
const { t, locale } = useI18n()
const width = 840
const height = 370
const project = geoNaturalEarth1().scale(156).translate([width / 2, height * .60])
const path = geoPath(project).digits(1)
const terrain = ref<{ code: string; path: string }[]>([])
const failed = ref(false)
const selected = ref<string>()
const changed = shallowRef<ReadonlySet<string>>(new Set())

watch(() => props.network.countries, (next, previous) => {
  const previousByCountry = new Map(previous.map(node => [node.country, node]))
  changed.value = new Set(next.filter(node => {
    const earlier = previousByCountry.get(node.country)
    return earlier?.online !== node.online || earlier.total !== node.total
  }).map(node => node.country))
})
watch(paused, isPaused => {
  if (isPaused) changed.value = new Set()
})
let pending: AbortController | undefined

const names = computed(() => new Intl.DisplayNames([locale.value], { type: 'region' }))
const numbers = computed(() => new Intl.NumberFormat(locale.value))
const observed = computed(() => new Intl.DateTimeFormat(locale.value, {
  hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Tehran',
}).format(new Date(props.network.observedAt)))
const label = (code: string) => names.value.of(code) ?? code
const details = (node: CountryNodes) => t('overview.onlineCount', {
  online: numbers.value.format(node.online),
  total: numbers.value.format(node.total),
})
const selection = computed(() => props.network.countries.find(node => node.country === selected.value))
const points = computed(() => props.network.countries.flatMap(node => {
  const position = project(node.coordinates)
  return position ? [{ ...node, x: position[0], y: position[1] }] : []
}))

function toggleCountry(code: string) {
  selected.value = selected.value === code ? undefined : code
}

function d3Winding(feature: CountryShape): CountryShape {
  // A reversed exterior covers most of the sphere in D3's winding convention.
  if (geoArea(feature) <= 2 * Math.PI) return feature
  const geometry = feature.geometry
  if (geometry.type === 'Polygon') {
    return { ...feature, geometry: { ...geometry, coordinates: geometry.coordinates.map(ring => [...ring].reverse()) } }
  }
  return {
    ...feature,
    geometry: { ...geometry, coordinates: geometry.coordinates.map(polygon => polygon.map(ring => [...ring].reverse())) },
  }
}

async function loadMap() {
  pending?.abort()
  const request = new AbortController()
  pending = request
  failed.value = false
  try {
    const response = await fetch(countriesAsset, { signal: request.signal })
    if (!response.ok) throw new Error('Map download failed')
    const world = await response.json() as World
    if (world.type !== 'FeatureCollection' || !world.features.length) throw new Error('Map contains no countries')
    terrain.value = world.features.flatMap(feature => {
      const outline = path(d3Winding(feature))
      return outline ? [{ code: feature.properties.code, path: outline }] : []
    })
  } catch {
    if (!request.signal.aborted) failed.value = true
  }
}

onMounted(loadMap)
onScopeDispose(() => pending?.abort())
</script>

<template>
  <section class="overview-card locations-card" aria-labelledby="map-heading">
    <div class="overview-card-heading">
      <div>
        <h2 id="map-heading">{{ t('overview.nodeMap') }}</h2>
        <p>{{ t('overview.nodeMapDescription') }}</p>
      </div>
      <div v-if="sampleFeed" class="network-feed">
        <span class="feed-label" :class="{ 'feed-paused': paused }">
          <i aria-hidden="true"></i>{{ t(paused ? 'overview.feedPaused' : 'overview.sampleFeed') }}
        </span>
        <button
          class="feed-toggle"
          type="button"
          :aria-label="t(paused ? 'overview.resumeFeed' : 'overview.pauseFeed')"
          :title="t(paused ? 'overview.resumeFeed' : 'overview.pauseFeed')"
          @click="paused = !paused"
        >
          <PhPlay v-if="paused" :size="15" weight="fill" aria-hidden="true" />
          <PhPause v-else :size="15" weight="fill" aria-hidden="true" />
        </button>
      </div>
      <PhGlobeHemisphereWest v-else :size="20" class="map-icon" aria-hidden="true" />
    </div>

    <div class="network-map">
      <svg v-if="!failed" :viewBox="`0 0 ${width} ${height}`" aria-hidden="true" focusable="false" dir="ltr">
        <g>
          <path
            v-for="(shape, index) in terrain"
            :key="shape.code + index"
            :d="shape.path"
            :class="{ 'country-active': shape.code === selected }"
            class="country-path"
            vector-effect="non-scaling-stroke"
          />
        </g>
        <g v-if="terrain.length" class="map-points">
          <g
            v-for="point in points"
            :key="point.country"
            :transform="`translate(${point.x} ${point.y})`"
            :class="{
              'point-selected': selected === point.country,
              'point-muted': selected && selected !== point.country && !changed.has(point.country),
              'point-degraded': point.online < point.total,
            }"
          >
            <circle
              v-if="changed.has(point.country) && !paused"
              :key="network.observedAt"
              class="map-point-pulse"
              r="7"
            />
            <circle class="map-point-ring" r="8" />
            <circle class="map-point-center" r="3.8" />
            <circle class="map-point-touch" r="14" @click="toggleCountry(point.country)" />
          </g>
        </g>
      </svg>
      <div v-else class="map-unavailable" role="status">
        {{ t('overview.mapError') }}
        <button type="button" @click="loadMap">{{ t('overview.retry') }}</button>
      </div>
    </div>

    <div class="country-bar" :aria-label="t('overview.region')" role="group">
      <button
        v-for="node in network.countries"
        :key="node.country"
        type="button"
        class="country-chip"
        :aria-pressed="selected === node.country"
        @click="toggleCountry(node.country)"
      >
        <span>{{ label(node.country) }}</span>
        <bdi :key="node.online" :class="{ 'country-count-update': changed.has(node.country) && !paused }">{{ numbers.format(node.online) }}</bdi>
      </button>
    </div>
    <div class="location-foot">
      <p class="location-detail" role="status">
        <template v-if="selection">{{ label(selection.country) }} · {{ details(selection) }}</template>
        <template v-else>{{ t('overview.countriesCount', { count: numbers.format(network.countries.length) }) }}</template>
      </p>
      <time class="location-time" :datetime="network.observedAt">{{ t('overview.updated', { time: observed }) }}</time>
    </div>
  </section>
</template>

<style scoped>
.map-icon { flex: none; color: var(--subtle); }
.network-feed { display: inline-flex; flex: none; align-items: center; gap: .25rem; }
.feed-label {
  display: inline-flex;
  align-items: center;
  gap: .37rem;
  color: var(--workspace-up);
  font-size: .73rem;
  font-weight: 590;
}
.feed-label i {
  inline-size: .4rem;
  block-size: .4rem;
  border-radius: 50%;
  background: currentColor;
}
.feed-paused { color: var(--subtle); }
.feed-toggle {
  display: grid;
  place-items: center;
  min-inline-size: 2.2rem;
  min-block-size: 2.2rem;
  padding: 0;
  border: 0;
  border-radius: .5rem;
  color: var(--subtle);
  background: transparent;
  transition: color var(--motion-quick), background var(--motion-quick);
}
.feed-toggle:hover { color: var(--ink); background: var(--surface-hover); }

.network-map {
  display: grid;
  place-items: center;
  min-block-size: 13rem;
  border: 1px solid var(--workspace-rule);
  border-radius: .7rem;
  overflow: hidden;
  background: var(--workspace-map) radial-gradient(var(--workspace-map-dots) 1px, transparent 1px) 0 0 / 11px 11px;
}
.network-map svg { display: block; inline-size: 100%; min-block-size: 12rem; }
.country-path { fill: var(--workspace-land); stroke: var(--workspace-land-edge); stroke-width: .52; transition: fill var(--motion-menu); }
.country-active { fill: color-mix(in srgb, var(--workspace-mapping) 39%, var(--workspace-land)); }
.map-points { color: var(--workspace-mapping); fill: currentColor; }
.map-points > g { transition: color var(--motion-quick), opacity var(--motion-quick); }
.map-point-touch { fill: transparent; cursor: pointer; }
.map-point-ring, .map-point-center, .map-point-pulse { pointer-events: none; }
.map-point-pulse {
  fill: none;
  stroke: currentColor;
  stroke-width: 1.5;
  transform-box: fill-box;
  transform-origin: center;
  animation: node-pulse 1.45s var(--motion-ease) 2 both;
}
.point-degraded { color: var(--workspace-degraded); fill: currentColor; }
@keyframes node-pulse {
  from { opacity: .9; transform: scale(.8); }
  to { opacity: 0; transform: scale(3.6); }
}

.map-point-ring { opacity: .2; transform-box: fill-box; transform-origin: center; transition: opacity var(--motion-quick), transform var(--motion-menu) var(--motion-ease); }
.point-selected .map-point-ring { opacity: .48; transform: scale(1.45); }
.point-muted { opacity: .36; }
.map-unavailable { display: grid; place-items: center; gap: .65rem; color: var(--subtle); font-size: .9rem; }
.map-unavailable button {
  min-block-size: 2.5rem;
  padding-inline: .7rem;
  color: var(--accent);
  border: 1px solid var(--workspace-rule);
  border-radius: .55rem;
  background: var(--workspace-card);
}
.country-bar { display: flex; flex-wrap: wrap; gap: .36rem; margin-block-start: .8rem; }
.country-chip {
  display: inline-flex;
  align-items: center;
  gap: .35rem;
  min-block-size: 2.45rem;
  padding-inline: .57rem;
  border: 1px solid var(--workspace-rule);
  border-radius: .5rem;
  background: var(--workspace-card);
  color: var(--ink);
  font-size: .78rem;
  transition: background var(--motion-quick), border-color var(--motion-quick), color var(--motion-quick);
}
.country-chip bdi { color: var(--subtle); font-variant-numeric: tabular-nums; }
.country-chip:hover { background: var(--surface-hover); }
.country-chip[aria-pressed='true'] { color: var(--accent); border-color: var(--workspace-selected-border); background: var(--workspace-selected); }
.country-count-update { animation: country-count .64s var(--motion-ease); }
@keyframes country-count {
  from { color: var(--accent); transform: translateY(.25rem); opacity: .4; }
  to { transform: none; opacity: 1; }
}
.location-foot {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: .25rem .55rem;
  margin-block-start: .55rem;
  color: var(--subtle);
  font-size: .76rem;
}
.location-detail, .location-time { margin: 0; }
.location-time { font-variant-numeric: tabular-nums; }
@media (prefers-reduced-motion: reduce) {
  .map-point-pulse { display: none; }
}
</style>
