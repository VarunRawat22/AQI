import { AQICategory } from '../types'
import { CheckCircle, AlertTriangle, XCircle, AlertCircle, Skull } from 'lucide-react'

export const AQI_CATEGORIES: AQICategory[] = [
  {
    min: 0,
    max: 50,
    label: 'Good',
    color: 'bg-green-500',
    description: 'Air quality is satisfactory, and air pollution poses little or no risk.',
    healthAdvice: 'Enjoy outdoor activities. Air quality is ideal for most people.',
  },
  {
    min: 51,
    max: 100,
    label: 'Moderate',
    color: 'bg-yellow-500',
    description: 'Air quality is acceptable. However, there may be a risk for some people.',
    healthAdvice: 'Sensitive individuals should consider reducing prolonged outdoor exertion.',
  },
  {
    min: 101,
    max: 150,
    label: 'Unhealthy for Sensitive Groups',
    color: 'bg-orange-500',
    description: 'Members of sensitive groups may experience health effects.',
    healthAdvice: 'Children, elderly, and people with heart or lung disease should avoid prolonged outdoor exertion.',
  },
  {
    min: 151,
    max: 200,
    label: 'Unhealthy',
    color: 'bg-red-500',
    description: 'Some members of the general public may experience health effects.',
    healthAdvice: 'Everyone should avoid prolonged outdoor exertion. Sensitive groups should avoid outdoor activities.',
  },
  {
    min: 201,
    max: 300,
    label: 'Very Unhealthy',
    color: 'bg-purple-500',
    description: 'Health alert: The risk of health effects is increased for everyone.',
    healthAdvice: 'Avoid outdoor activities. Stay indoors with windows and doors closed.',
  },
  {
    min: 301,
    max: 500,
    label: 'Hazardous',
    color: 'bg-red-800',
    description: 'Health warning of emergency conditions. Everyone is more likely to be affected.',
    healthAdvice: 'Stay indoors. Avoid all outdoor activities. Use air purifiers if available.',
  },
]

export function getAQICategory(aqi: number): AQICategory {
  return AQI_CATEGORIES.find(category => aqi >= category.min && aqi <= category.max) || AQI_CATEGORIES[5]
}

export function getAQIIcon(category: AQICategory) {
  switch (category.label) {
    case 'Good':
      return CheckCircle
    case 'Moderate':
      return AlertTriangle
    case 'Unhealthy for Sensitive Groups':
      return AlertCircle
    case 'Unhealthy':
      return XCircle
    case 'Very Unhealthy':
      return XCircle
    case 'Hazardous':
      return Skull
    default:
      return AlertTriangle
  }
}

export function getAQIColor(aqi: number): string {
  const category = getAQICategory(aqi)
  return category.color
}

export function getAQITextColor(aqi: number): string {
  const category = getAQICategory(aqi)
  if (category.label === 'Hazardous') {
    return 'text-white'
  }
  return 'text-gray-900 dark:text-white'
}

export function formatAQIValue(value: number): string {
  return Math.round(value).toString()
}

export function formatPollutantValue(value: number, unit: string = 'μg/m³'): string {
  return `${Math.round(value * 10) / 10} ${unit}`
}
