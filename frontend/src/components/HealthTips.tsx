import React from 'react'
import { motion } from 'framer-motion'
import { Heart, Shield, Home, Wind, Eye, Activity } from 'lucide-react'
import { getAQICategory } from '../utils/aqi'

interface HealthTipsProps {
  aqi: number
  className?: string
}

const healthTips = [
  {
    icon: Heart,
    title: 'For Heart & Lung Patients',
    tips: [
      'Avoid outdoor activities when AQI > 100',
      'Use air purifiers indoors',
      'Keep medications handy',
      'Monitor symptoms closely',
    ],
    aqiRange: { min: 0, max: 500 },
  },
  {
    icon: Shield,
    title: 'General Population',
    tips: [
      'Limit outdoor exercise when AQI > 150',
      'Stay indoors with windows closed when AQI > 200',
      'Use N95 masks for outdoor activities',
      'Keep indoor air clean',
    ],
    aqiRange: { min: 0, max: 500 },
  },
  {
    icon: Home,
    title: 'Indoor Protection',
    tips: [
      'Use air purifiers with HEPA filters',
      'Keep windows and doors closed',
      'Avoid vacuuming during high pollution',
      'Use exhaust fans in kitchen and bathroom',
    ],
    aqiRange: { min: 0, max: 500 },
  },
  {
    icon: Wind,
    title: 'Outdoor Activities',
    tips: [
      'Check AQI before planning outdoor activities',
      'Exercise in the morning when pollution is lower',
      'Choose indoor alternatives when possible',
      'Wear appropriate protective gear',
    ],
    aqiRange: { min: 0, max: 500 },
  },
  {
    icon: Eye,
    title: 'Eye Protection',
    tips: [
      'Wear sunglasses to protect eyes',
      'Use artificial tears if eyes feel irritated',
      'Avoid rubbing eyes with dirty hands',
      'Wash face frequently',
    ],
    aqiRange: { min: 0, max: 500 },
  },
  {
    icon: Activity,
    title: 'Exercise Guidelines',
    tips: [
      'AQI 0-50: All outdoor activities safe',
      'AQI 51-100: Sensitive people should reduce exertion',
      'AQI 101-150: Everyone should reduce outdoor exertion',
      'AQI 151+: Avoid outdoor activities',
    ],
    aqiRange: { min: 0, max: 500 },
  },
]

export function HealthTips({ aqi, className = '' }: HealthTipsProps) {
  const category = getAQICategory(aqi)
  const relevantTips = healthTips.filter(tip => 
    aqi >= tip.aqiRange.min && aqi <= tip.aqiRange.max
  )

  return (
    <div className={className}>
      <div className="text-center mb-8">
        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Health Recommendations
        </h3>
        <p className="text-gray-600 dark:text-gray-400">
          Based on current AQI of {aqi} ({category.label})
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {relevantTips.map((tip, index) => {
          const Icon = tip.icon
          return (
            <motion.div
              key={tip.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700"
            >
              <div className="flex items-center mb-4">
                <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-lg mr-3">
                  <Icon className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                </div>
                <h4 className="text-lg font-semibold text-gray-900 dark:text-white">
                  {tip.title}
                </h4>
              </div>
              
              <ul className="space-y-2">
                {tip.tips.map((tipText, tipIndex) => (
                  <li key={tipIndex} className="flex items-start">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      {tipText}
                    </span>
                  </li>
                ))}
              </ul>
            </motion.div>
          )
        })}
      </div>

      {/* Emergency Alert */}
      {aqi > 200 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mt-8 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-6"
        >
          <div className="flex items-center">
            <div className="p-2 bg-red-100 dark:bg-red-900/20 rounded-lg mr-4">
              <Shield className="h-6 w-6 text-red-600 dark:text-red-400" />
            </div>
            <div>
              <h4 className="text-lg font-semibold text-red-800 dark:text-red-200">
                Health Alert - Unhealthy Air Quality
              </h4>
              <p className="text-red-700 dark:text-red-300 mt-1">
                Current air quality is unhealthy for everyone. Avoid outdoor activities 
                and stay indoors with windows and doors closed. Use air purifiers if available.
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  )
}
