import React from 'react'
import { motion } from 'framer-motion'
import { AlertTriangle, CheckCircle, Info, XCircle } from 'lucide-react'
import { AQIData, AQICategory } from '../types'
import { getAQICategory, getAQIIcon } from '../utils/aqi'

interface AQICardProps {
  data: AQIData
  showDetails?: boolean
  className?: string
}

export function AQICard({ data, showDetails = false, className = '' }: AQICardProps) {
  const category = getAQICategory(data.aqi)
  const Icon = getAQIIcon(category)

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden ${className}`}
    >
      {/* Header */}
      <div className={`px-6 py-4 ${category.color} text-white`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Icon className="h-6 w-6" />
            <div>
              <h3 className="text-lg font-semibold">{data.city}</h3>
              <p className="text-sm opacity-90">{category.label}</p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold">{data.aqi}</div>
            <div className="text-sm opacity-90">AQI</div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">
          {category.description}
        </p>

        {showDetails && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3">
                <div className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                  PM2.5
                </div>
                <div className="text-lg font-semibold text-gray-900 dark:text-white">
                  {data.pm25} μg/m³
                </div>
              </div>
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3">
                <div className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                  PM10
                </div>
                <div className="text-lg font-semibold text-gray-900 dark:text-white">
                  {data.pm10} μg/m³
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3">
                <div className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                  NO₂
                </div>
                <div className="text-lg font-semibold text-gray-900 dark:text-white">
                  {data.no2} μg/m³
                </div>
              </div>
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3">
                <div className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                  O₃
                </div>
                <div className="text-lg font-semibold text-gray-900 dark:text-white">
                  {data.o3} μg/m³
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Health Advice */}
        <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <div className="flex items-start space-x-2">
            <Info className="h-4 w-4 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
            <p className="text-sm text-blue-800 dark:text-blue-200">
              {category.healthAdvice}
            </p>
          </div>
        </div>

        {/* Timestamp */}
        <div className="mt-4 text-xs text-gray-500 dark:text-gray-400">
          Last updated: {new Date(data.timestamp).toLocaleString()}
        </div>
      </div>
    </motion.div>
  )
}
