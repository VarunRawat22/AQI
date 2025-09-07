import React from 'react'
import { motion } from 'react'
import { Heart, Target, Users, Award, Globe, Shield } from 'lucide-react'

const stats = [
  { label: 'Cities Monitored', value: '50+', icon: Globe },
  { label: 'Data Points Daily', value: '1M+', icon: Target },
  { label: 'Users Protected', value: '10K+', icon: Users },
  { label: 'Accuracy Rate', value: '95%', icon: Award },
]

const values = [
  {
    icon: Heart,
    title: 'Health First',
    description: 'We prioritize your health and well-being above all else, providing accurate information to help you make informed decisions.',
  },
  {
    icon: Shield,
    title: 'Data Integrity',
    description: 'We ensure the highest quality of data through multiple sources, rigorous validation, and continuous monitoring.',
  },
  {
    icon: Globe,
    title: 'Global Impact',
    description: 'We believe clean air is a fundamental right and work to make air quality information accessible to everyone worldwide.',
  },
  {
    icon: Target,
    title: 'Innovation',
    description: 'We continuously innovate using cutting-edge technology to provide the most accurate and useful air quality predictions.',
  },
]

const timeline = [
  {
    year: '2024',
    title: 'BreatheWise Founded',
    description: 'Started with a mission to make air quality information accessible to everyone.',
  },
  {
    year: '2024',
    title: 'First ML Models',
    description: 'Developed and deployed our first machine learning models for air quality prediction.',
  },
  {
    year: '2024',
    title: 'Platform Launch',
    description: 'Launched the BreatheWise platform with real-time monitoring and predictions.',
  },
  {
    year: '2024',
    title: 'Global Expansion',
    description: 'Expanded to monitor air quality in 50+ cities worldwide.',
  },
]

export function About() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Hero Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center">
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-4xl md:text-6xl font-bold text-gray-900 dark:text-white mb-6"
            >
              About{' '}
              <span className="bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent">
                BreatheWise
              </span>
            </motion.h1>
            
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-xl text-gray-600 dark:text-gray-400 mb-8 max-w-3xl mx-auto"
            >
              We're on a mission to make clean air information accessible to everyone, 
              helping people make informed decisions about their health and outdoor activities.
            </motion.p>
          </div>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white dark:bg-gray-800">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
                Our Mission
              </h2>
              <p className="text-lg text-gray-600 dark:text-gray-400 mb-6">
                Air pollution is one of the biggest environmental health risks of our time, 
                affecting millions of people worldwide. At BreatheWise, we believe that 
                everyone has the right to know about the air they breathe.
              </p>
              <p className="text-lg text-gray-600 dark:text-gray-400 mb-6">
                We combine real-time data from multiple sources with advanced machine learning 
                to provide accurate, actionable air quality information that helps people 
                protect their health and make informed decisions.
              </p>
              <p className="text-lg text-gray-600 dark:text-gray-400">
                Our goal is to create a world where clean air information is as accessible 
                as weather forecasts, empowering everyone to breathe cleaner and live healthier.
              </p>
            </div>
            <div className="relative">
              <div className="bg-gradient-to-br from-blue-500 to-green-500 rounded-2xl p-8 text-white">
                <Heart className="h-12 w-12 mb-4" />
                <h3 className="text-2xl font-bold mb-4">Health & Safety First</h3>
                <p className="text-blue-100">
                  Every feature we build is designed with your health and safety in mind. 
                  We provide clear, actionable information to help you protect yourself 
                  and your loved ones from air pollution.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
              Our Impact
            </h2>
            <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Numbers that reflect our commitment to making air quality information accessible to everyone.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, index) => {
              const Icon = stat.icon
              return (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  className="text-center"
                >
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 dark:bg-blue-900/20 rounded-full mb-4">
                    <Icon className="h-8 w-8 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                    {stat.value}
                  </div>
                  <div className="text-gray-600 dark:text-gray-400">
                    {stat.label}
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white dark:bg-gray-800">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
              Our Values
            </h2>
            <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              The principles that guide everything we do at BreatheWise.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, index) => {
              const Icon = value.icon
              return (
                <motion.div
                  key={value.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  className="text-center"
                >
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 dark:bg-green-900/20 rounded-full mb-4">
                    <Icon className="h-8 w-8 text-green-600 dark:text-green-400" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
                    {value.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    {value.description}
                  </p>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Timeline Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
              Our Journey
            </h2>
            <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Key milestones in our mission to make air quality information accessible to everyone.
            </p>
          </div>

          <div className="relative">
            <div className="absolute left-1/2 transform -translate-x-1/2 w-1 h-full bg-blue-200 dark:bg-blue-800"></div>
            
            <div className="space-y-12">
              {timeline.map((item, index) => (
                <motion.div
                  key={item.year}
                  initial={{ opacity: 0, x: index % 2 === 0 ? -50 : 50 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.2 }}
                  className={`flex items-center ${
                    index % 2 === 0 ? 'flex-row' : 'flex-row-reverse'
                  }`}
                >
                  <div className={`w-1/2 ${index % 2 === 0 ? 'pr-8 text-right' : 'pl-8 text-left'}`}>
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 border border-gray-200 dark:border-gray-700">
                      <div className="text-2xl font-bold text-blue-600 dark:text-blue-400 mb-2">
                        {item.year}
                      </div>
                      <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                        {item.title}
                      </h3>
                      <p className="text-gray-600 dark:text-gray-400">
                        {item.description}
                      </p>
                    </div>
                  </div>
                  
                  <div className="w-8 h-8 bg-blue-600 rounded-full border-4 border-white dark:border-gray-900 flex-shrink-0 z-10"></div>
                  
                  <div className="w-1/2"></div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-blue-600 to-green-600">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Join Us in Our Mission
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Help us make clean air information accessible to everyone. 
            Together, we can create a healthier world.
          </p>
          <a
            href="/dashboard"
            className="inline-flex items-center px-8 py-4 bg-white text-blue-600 font-semibold rounded-lg hover:bg-gray-100 transition-colors duration-200"
          >
            Get Started Today
          </a>
        </div>
      </section>
    </div>
  )
}
