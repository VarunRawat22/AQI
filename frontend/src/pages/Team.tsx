import React from 'react'
import { motion } from 'framer-motion'
import { Github, Linkedin, Twitter, Mail } from 'lucide-react'

const team = [
  {
    name: 'Dr. Sarah Chen',
    role: 'CEO & Co-Founder',
    bio: 'Environmental scientist with 15+ years of experience in air quality research and policy.',
    image: '/api/placeholder/300/300',
    social: {
      linkedin: '#',
      twitter: '#',
      email: 'sarah@breathewise.com',
    },
  },
  {
    name: 'Alex Rodriguez',
    role: 'CTO & Co-Founder',
    bio: 'Machine learning engineer specializing in time series forecasting and environmental data.',
    image: '/api/placeholder/300/300',
    social: {
      github: '#',
      linkedin: '#',
      email: 'alex@breathewise.com',
    },
  },
  {
    name: 'Dr. Priya Sharma',
    role: 'Head of Data Science',
    bio: 'Data scientist with expertise in atmospheric modeling and air quality prediction algorithms.',
    image: '/api/placeholder/300/300',
    social: {
      linkedin: '#',
      email: 'priya@breathewise.com',
    },
  },
  {
    name: 'Michael Johnson',
    role: 'Lead Frontend Engineer',
    bio: 'Full-stack developer passionate about creating intuitive user experiences for health applications.',
    image: '/api/placeholder/300/300',
    social: {
      github: '#',
      linkedin: '#',
      email: 'michael@breathewise.com',
    },
  },
  {
    name: 'Dr. Elena Petrov',
    role: 'Head of Research',
    bio: 'Environmental health researcher focused on the impact of air pollution on public health.',
    image: '/api/placeholder/300/300',
    social: {
      linkedin: '#',
      email: 'elena@breathewise.com',
    },
  },
  {
    name: 'David Kim',
    role: 'Lead Backend Engineer',
    bio: 'Backend engineer specializing in scalable systems and real-time data processing.',
    image: '/api/placeholder/300/300',
    social: {
      github: '#',
      linkedin: '#',
      email: 'david@breathewise.com',
    },
  },
]

const advisors = [
  {
    name: 'Prof. Dr. Maria Gonzalez',
    role: 'Environmental Science Advisor',
    affiliation: 'MIT Environmental Engineering',
    bio: 'World-renowned expert in atmospheric science and air quality monitoring.',
  },
  {
    name: 'Dr. James Wilson',
    role: 'Health Impact Advisor',
    affiliation: 'WHO Air Quality Expert',
    bio: 'Leading researcher in the health effects of air pollution and public health policy.',
  },
  {
    name: 'Dr. Li Wei',
    role: 'Machine Learning Advisor',
    affiliation: 'Stanford AI Research',
    bio: 'Expert in applying machine learning to environmental and climate science problems.',
  },
]

export function Team() {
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
            Meet Our{' '}
            <span className="bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent">
              Team
            </span>
          </motion.h1>
          
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-xl text-gray-600 dark:text-gray-400 mb-8 max-w-3xl mx-auto"
          >
            A diverse team of scientists, engineers, and health experts working together 
            to make clean air information accessible to everyone.
          </motion.p>
        </div>
      </section>

      {/* Core Team */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
              Core Team
            </h2>
            <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              The passionate individuals behind BreatheWise's mission and technology.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {team.map((member, index) => (
              <motion.div
                key={member.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden border border-gray-200 dark:border-gray-700 hover:shadow-xl transition-shadow duration-300"
              >
                <div className="p-6">
                  <div className="flex items-center mb-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-green-500 rounded-full flex items-center justify-center text-white font-bold text-xl mr-4">
                      {member.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        {member.name}
                      </h3>
                      <p className="text-blue-600 dark:text-blue-400 font-medium">
                        {member.role}
                      </p>
                    </div>
                  </div>
                  
                  <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">
                    {member.bio}
                  </p>
                  
                  <div className="flex space-x-3">
                    {member.social.github && (
                      <a
                        href={member.social.github}
                        className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors duration-200"
                        aria-label="GitHub"
                      >
                        <Github className="h-5 w-5" />
                      </a>
                    )}
                    {member.social.linkedin && (
                      <a
                        href={member.social.linkedin}
                        className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors duration-200"
                        aria-label="LinkedIn"
                      >
                        <Linkedin className="h-5 w-5" />
                      </a>
                    )}
                    {member.social.twitter && (
                      <a
                        href={member.social.twitter}
                        className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors duration-200"
                        aria-label="Twitter"
                      >
                        <Twitter className="h-5 w-5" />
                      </a>
                    )}
                    {member.social.email && (
                      <a
                        href={`mailto:${member.social.email}`}
                        className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors duration-200"
                        aria-label="Email"
                      >
                        <Mail className="h-5 w-5" />
                      </a>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Advisors */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white dark:bg-gray-800">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
              Advisory Board
            </h2>
            <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Leading experts who guide our research and development efforts.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {advisors.map((advisor, index) => (
              <motion.div
                key={advisor.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="bg-gray-50 dark:bg-gray-700 rounded-xl p-6 border border-gray-200 dark:border-gray-600"
              >
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                  {advisor.name}
                </h3>
                <p className="text-blue-600 dark:text-blue-400 font-medium mb-2">
                  {advisor.role}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                  {advisor.affiliation}
                </p>
                <p className="text-gray-600 dark:text-gray-400 text-sm">
                  {advisor.bio}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Join Us Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="bg-gradient-to-r from-blue-600 to-green-600 rounded-2xl p-12 text-white"
          >
            <h2 className="text-3xl font-bold mb-4">
              Join Our Mission
            </h2>
            <p className="text-xl text-blue-100 mb-8">
              We're always looking for passionate individuals who want to make a difference 
              in environmental health and air quality monitoring.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="/careers"
                className="inline-flex items-center px-8 py-4 bg-white text-blue-600 font-semibold rounded-lg hover:bg-gray-100 transition-colors duration-200"
              >
                View Open Positions
              </a>
              <a
                href="mailto:careers@breathewise.com"
                className="inline-flex items-center px-8 py-4 border border-white text-white font-semibold rounded-lg hover:bg-white/10 transition-colors duration-200"
              >
                Get in Touch
              </a>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
