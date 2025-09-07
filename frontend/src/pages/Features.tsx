import React from 'react'
import { motion } from 'framer-motion'
import { 
  BarChart3, 
  Brain, 
  Shield, 
  Bell, 
  MapPin, 
  Smartphone, 
  Cloud, 
  Zap,
  Eye,
  Heart,
  Wind,
  Activity
} from 'lucide-react'

const features = [
  {
    icon: BarChart3,
    title: 'Real-time Monitoring',
    description: 'Get live air quality data with updates every few minutes from multiple monitoring stations.',
    details: [
      'Live AQI updates every 5 minutes',
      'Multiple pollutant measurements (PM2.5, PM10, NO2, O3, CO, SO2)',
      'Weather data integration',
      'Historical data access',
    ],
  },
  {
    icon: Brain,
    title: 'AI-Powered Predictions',
    description: 'Advanced machine learning models predict air quality up to 24 hours in advance.',
    details: [
      'LSTM neural networks for time series forecasting',
      'Multiple prediction horizons (6h, 12h, 24h)',
      'Confidence intervals for predictions',
      'Continuous model retraining',
    ],
  },
  {
    icon: Shield,
    title: 'Health Protection',
    description: 'Personalized health recommendations based on current and predicted air quality.',
    details: [
      'Health tips for different AQI levels',
      'Sensitive group recommendations',
      'Exercise guidelines',
      'Indoor air quality advice',
    ],
  },
  {
    icon: Bell,
    title: 'Smart Alerts',
    description: 'Get notified when air quality changes or reaches dangerous levels.',
    details: [
      'Customizable alert thresholds',
      'Email and push notifications',
      'Location-based alerts',
      'Health advisory warnings',
    ],
  },
  {
    icon: MapPin,
    title: 'Interactive Maps',
    description: 'Visualize air quality data across different locations with interactive maps.',
    details: [
      'Real-time AQI visualization',
      'Heat map overlays',
      'Station location markers',
      'Regional comparisons',
    ],
  },
  {
    icon: Smartphone,
    title: 'Mobile-First Design',
    description: 'Optimized for mobile devices with responsive design and offline capabilities.',
    details: [
      'Progressive Web App (PWA)',
      'Offline data caching',
      'Touch-optimized interface',
      'Dark mode support',
    ],
  },
  {
    icon: Cloud,
    title: 'Cloud Infrastructure',
    description: 'Scalable cloud infrastructure ensures reliable data access and fast response times.',
    details: [
      'High availability (99.9% uptime)',
      'Global CDN distribution',
      'Auto-scaling capabilities',
      'Data redundancy and backup',
    ],
  },
  {
    icon: Zap,
    title: 'Fast Performance',
    description: 'Optimized for speed with efficient data processing and caching strategies.',
    details: [
      'Sub-second response times',
      'Intelligent data caching',
      'Optimized API endpoints',
      'Efficient data compression',
    ],
  },
]

const healthFeatures = [
  {
    icon: Eye,
    title: 'Eye Protection',
    description: 'Guidance on protecting your eyes from air pollution.',
  },
  {
    icon: Heart,
    title: 'Cardiovascular Health',
    description: 'Special recommendations for heart and lung patients.',
  },
  {
    icon: Wind,
    title: 'Respiratory Care',
    description: 'Tips for maintaining respiratory health in polluted air.',
  },
  {
    icon: Activity,
    title: 'Exercise Guidelines',
    description: 'Safe exercise recommendations based on air quality.',
  },
]

export function Features() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Hero Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-4xl md:text-6xl font-bold text-gray-900 dark:text-white mb-6"
          >
            Powerful Features for{' '}
            <span className="bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent">
              Clean Air Living
            </span>
          </motion.h1>
          
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-xl text-gray-600 dark:text-gray-400 mb-8 max-w-3xl mx-auto"
          >
            Discover the comprehensive features that make BreatheWise the most 
            advanced air quality monitoring and prediction platform.
          </motion.p>
        </div>
      </section>

      {/* Main Features */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
              Core Features
            </h2>
            <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Everything you need to monitor, understand, and protect yourself from air pollution.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon
              return (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700 hover:shadow-xl transition-shadow duration-300"
                >
                  <div className="flex items-center mb-4">
                    <div className="p-3 bg-blue-100 dark:bg-blue-900/20 rounded-lg mr-4">
                      <Icon className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                      {feature.title}
                    </h3>
                  </div>
                  
                  <p className="text-gray-600 dark:text-gray-400 mb-4">
                    {feature.description}
                  </p>
                  
                  <ul className="space-y-2">
                    {feature.details.map((detail, detailIndex) => (
                      <li key={detailIndex} className="flex items-start">
                        <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          {detail}
                        </span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Health Features */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white dark:bg-gray-800">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
              Health-Focused Features
            </h2>
            <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Specialized features designed to protect your health and well-being.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {healthFeatures.map((feature, index) => {
              const Icon = feature.icon
              return (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  className="text-center"
                >
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 dark:bg-green-900/20 rounded-full mb-4">
                    <Icon className="h-8 w-8 text-green-600 dark:text-green-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">
                    {feature.description}
                  </p>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Technology Stack */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
              Built with Modern Technology
            </h2>
            <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Leveraging cutting-edge technologies for accurate predictions and reliable performance.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                Machine Learning
              </h3>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <li>• LSTM Neural Networks</li>
                <li>• PyTorch Framework</li>
                <li>• Time Series Analysis</li>
                <li>• Ensemble Methods</li>
              </ul>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                Data Sources
              </h3>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <li>• OpenAQ API</li>
                <li>• OpenWeather API</li>
                <li>• Government Stations</li>
                <li>• Satellite Data</li>
              </ul>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                Infrastructure
              </h3>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <li>• Docker Containers</li>
                <li>• MongoDB Database</li>
                <li>• FastAPI Backend</li>
                <li>• React Frontend</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-blue-600 to-green-600">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to Experience These Features?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Start monitoring air quality and protecting your health today.
          </p>
          <a
            href="/dashboard"
            className="inline-flex items-center px-8 py-4 bg-white text-blue-600 font-semibold rounded-lg hover:bg-gray-100 transition-colors duration-200"
          >
            Get Started Now
          </a>
        </div>
      </section>
    </div>
  )
}
