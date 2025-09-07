import React from 'react'
import { render, screen } from '@testing-library/react'
import { AQICard } from '../AQICard'
import { AQIData } from '../../types'

const mockAQIData: AQIData = {
  city: 'Delhi',
  aqi: 75,
  pm25: 35,
  pm10: 45,
  no2: 20,
  o3: 15,
  co: 2.5,
  so2: 10,
  timestamp: '2024-01-01T12:00:00Z',
  location: {
    lat: 28.6139,
    lng: 77.2090
  }
}

describe('AQICard', () => {
  it('renders basic AQI information', () => {
    render(<AQICard data={mockAQIData} />)
    
    expect(screen.getByText('Delhi')).toBeInTheDocument()
    expect(screen.getByText('75')).toBeInTheDocument()
    expect(screen.getByText('AQI')).toBeInTheDocument()
  })

  it('renders detailed information when showDetails is true', () => {
    render(<AQICard data={mockAQIData} showDetails />)
    
    expect(screen.getByText('PM2.5')).toBeInTheDocument()
    expect(screen.getByText('35 μg/m³')).toBeInTheDocument()
    expect(screen.getByText('PM10')).toBeInTheDocument()
    expect(screen.getByText('45 μg/m³')).toBeInTheDocument()
  })

  it('displays correct AQI category', () => {
    render(<AQICard data={mockAQIData} />)
    
    // AQI 75 should be "Moderate"
    expect(screen.getByText('Moderate')).toBeInTheDocument()
  })

  it('applies correct CSS class based on AQI value', () => {
    const { container } = render(<AQICard data={mockAQIData} />)
    
    // Should have aqi-moderate class for AQI 75
    expect(container.querySelector('.aqi-moderate')).toBeInTheDocument()
  })

  it('formats timestamp correctly', () => {
    render(<AQICard data={mockAQIData} />)
    
    expect(screen.getByText(/Last updated:/)).toBeInTheDocument()
  })
})
