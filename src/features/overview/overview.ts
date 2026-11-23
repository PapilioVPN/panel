export type OverviewPeriod = 7 | 30

export interface TrafficDay {
  date: string
  downloadGB: number
  uploadGB: number
}

export interface CountryNodes {
  country: string
  coordinates: [longitude: number, latitude: number]
  online: number
  total: number
}

export interface NetworkObservation {
  observedAt: string
  countries: readonly CountryNodes[]
}

export type ObserveNetwork = (receive: (observation: NetworkObservation) => void) => () => void

export interface OverviewData {
  observedAt: string
  activeSubscriptions: number
  subscriberChangePercent: number
  salesIRR: Readonly<Record<OverviewPeriod, number>>
  traffic: readonly TrafficDay[]
  network: NetworkObservation
}
