import { useQuery } from 'react-query'
import { AQIData } from '../types'
import { apiService } from '../services/api'

export function useAQIData(city: string) {
  return useQuery(
    ['aqi', city],
    () => apiService.getCurrentAQI(city),
    {
      enabled: !!city,
      refetchInterval: 5 * 60 * 1000, // Refetch every 5 minutes
      staleTime: 2 * 60 * 1000, // Consider data stale after 2 minutes
    }
  )
}

export function useAQITrend(city: string, hours: number = 72) {
  return useQuery(
    ['aqi-trend', city, hours],
    () => apiService.getAQITrend(city, hours),
    {
      enabled: !!city,
      refetchInterval: 10 * 60 * 1000, // Refetch every 10 minutes
    }
  )
}

export function useAQIPrediction(city: string) {
  return useQuery(
    ['aqi-prediction', city],
    () => apiService.getAQIPrediction(city),
    {
      enabled: !!city,
      refetchInterval: 30 * 60 * 1000, // Refetch every 30 minutes
    }
  )
}
