import React from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { useAQIPrediction } from '../hooks/useAQIData'
import { format } from 'date-fns'

interface ForecastChartProps {
  city: string
  className?: string
}

export function ForecastChart({ city, className = '' }: ForecastChartProps) {
  const { data: forecastData, isLoading, error } = useAQIPrediction(city)

  if (isLoading) {
    return (
      <div className={`animate-pulse ${className}`}>
        <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
      </div>
    )
  }

  if (error || !forecastData) {
    return (
      <div className={`text-center py-12 ${className}`}>
        <p className="text-gray-500 dark:text-gray-400">
          Unable to load forecast data
        </p>
      </div>
    )
  }

  // Prepare chart data
  const chartData = forecastData.predictions.map((prediction) => ({
    time: format(new Date(prediction.timestamp), 'HH:mm'),
    aqi: prediction.aqi,
    confidence: prediction.confidence,
    horizon: `${prediction.horizon}h`,
  }))

  return (
    <div className={className}>
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Air Quality Forecast - {city}
        </h3>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Predictions for the next 24 hours
        </p>
      </div>

      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
          <XAxis 
            dataKey="time" 
            tick={{ fontSize: 12 }}
            tickLine={{ stroke: '#6b7280' }}
          />
          <YAxis 
            tick={{ fontSize: 12 }}
            tickLine={{ stroke: '#6b7280' }}
            label={{ value: 'AQI', angle: -90, position: 'insideLeft' }}
          />
          <Tooltip
            content={({ active, payload, label }) => {
              if (active && payload && payload.length) {
                const data = payload[0].payload
                return (
                  <div className="bg-white dark:bg-gray-800 p-3 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
                    <p className="font-semibold text-gray-900 dark:text-white">
                      {label}
                    </p>
                    <p className="text-blue-600 dark:text-blue-400">
                      AQI: {data.aqi}
                    </p>
                    <p className="text-gray-600 dark:text-gray-400 text-sm">
                      Confidence: {Math.round(data.confidence * 100)}%
                    </p>
                    <p className="text-gray-600 dark:text-gray-400 text-sm">
                      Horizon: {data.horizon}
                    </p>
                  </div>
                )
              }
              return null
            }}
          />
          <Legend />
          <Line
            type="monotone"
            dataKey="aqi"
            stroke="#3b82f6"
            strokeWidth={2}
            dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
            activeDot={{ r: 6, stroke: '#3b82f6', strokeWidth: 2 }}
          />
        </LineChart>
      </ResponsiveContainer>

      <div className="mt-4 text-xs text-gray-500 dark:text-gray-400">
        Data source: BreatheWise ML Prediction Service
      </div>
    </div>
  )
}
