import type { NetworkObservation, ObserveNetwork, OverviewData, TrafficDay } from '../features/overview/overview'

const download = [
  420, 460, 403, 518, 546, 474, 492, 583, 517, 656, 534, 460, 599, 622, 531,
  648, 561, 609, 580, 644, 687, 592, 663, 572, 684, 547, 739, 623, 814, 768,
] as const
const upload = [
  142, 154, 135, 171, 161, 162, 178, 194, 160, 220, 175, 186, 211, 198, 170,
  159, 214, 190, 204, 198, 233, 179, 202, 191, 236, 174, 249, 212, 274, 249,
] as const

const traffic: TrafficDay[] = download.map((downloadGB, index) => ({
  date: new Date(Date.UTC(2026, 10, 23 - (download.length - 1 - index))).toISOString().slice(0, 10),
  downloadGB,
  uploadGB: upload[index] ?? 0,
}))

export const overview: OverviewData = {
  observedAt: '2026-11-23T13:52:00+03:30',
  activeSubscriptions: 12846,
  subscriberChangePercent: 8.4,
  salesIRR: { 7: 846800000, 30: 3473500000 },
  traffic,
  network: {
    observedAt: '2026-11-23T13:52:00+03:30',
    countries: [
      { country: 'DE', coordinates: [10.45, 51.17], online: 6, total: 6 },
      { country: 'NL', coordinates: [5.29, 52.13], online: 4, total: 4 },
      { country: 'IR', coordinates: [53.69, 32.43], online: 3, total: 3 },
      { country: 'FI', coordinates: [27.21, 64.45], online: 3, total: 4 },
      { country: 'US', coordinates: [-95.71, 37.09], online: 4, total: 5 },
      { country: 'SG', coordinates: [103.82, 1.35], online: 3, total: 3 },
    ],
  },
}

const changes = [
  { country: 'DE', online: 5 },
  { country: 'FI', online: 4 },
  { country: 'IR', online: 2 },
  { country: 'DE', online: 6 },
  { country: 'US', online: 5 },
  { country: 'IR', online: 3 },
  { country: 'FI', online: 3 },
  { country: 'US', online: 4 },
] as const

export function createPreviewNetwork(initial: NetworkObservation): ObserveNetwork {
  let snapshot = initial
  let turn = 0

  return receive => {
    let timer: number | undefined
    function publish() {
      const change = changes[turn]
      if (!change) return
      turn = (turn + 1) % changes.length

      snapshot = {
        observedAt: new Date().toISOString(),
        countries: snapshot.countries.map(node => node.country === change.country ? { ...node, online: change.online } : node),
      }
      receive(snapshot)
    }

    function syncVisibility() {
      window.clearInterval(timer)
      if (!document.hidden) timer = window.setInterval(publish, 3800)
    }

    receive(snapshot)
    document.addEventListener('visibilitychange', syncVisibility)
    syncVisibility()
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', syncVisibility)
    }
  }
}
