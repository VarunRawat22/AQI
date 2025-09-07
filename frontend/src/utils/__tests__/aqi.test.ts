import { getAQICategory, getAQIIcon, getAQIColor, formatAQIValue, formatPollutantValue } from '../aqi'

describe('AQI Utils', () => {
  describe('getAQICategory', () => {
    it('returns correct category for Good AQI', () => {
      const category = getAQICategory(25)
      expect(category.label).toBe('Good')
      expect(category.min).toBe(0)
      expect(category.max).toBe(50)
    })

    it('returns correct category for Moderate AQI', () => {
      const category = getAQICategory(75)
      expect(category.label).toBe('Moderate')
      expect(category.min).toBe(51)
      expect(category.max).toBe(100)
    })

    it('returns correct category for Unhealthy AQI', () => {
      const category = getAQICategory(175)
      expect(category.label).toBe('Unhealthy')
      expect(category.min).toBe(151)
      expect(category.max).toBe(200)
    })

    it('returns correct category for Hazardous AQI', () => {
      const category = getAQICategory(400)
      expect(category.label).toBe('Hazardous')
      expect(category.min).toBe(301)
      expect(category.max).toBe(500)
    })
  })

  describe('getAQIIcon', () => {
    it('returns correct icon for Good AQI', () => {
      const category = getAQICategory(25)
      const Icon = getAQIIcon(category)
      expect(Icon.name).toBe('CheckCircle')
    })

    it('returns correct icon for Moderate AQI', () => {
      const category = getAQICategory(75)
      const Icon = getAQIIcon(category)
      expect(Icon.name).toBe('AlertTriangle')
    })

    it('returns correct icon for Hazardous AQI', () => {
      const category = getAQICategory(400)
      const Icon = getAQIIcon(category)
      expect(Icon.name).toBe('Skull')
    })
  })

  describe('getAQIColor', () => {
    it('returns correct color for Good AQI', () => {
      const color = getAQIColor(25)
      expect(color).toBe('bg-green-500')
    })

    it('returns correct color for Moderate AQI', () => {
      const color = getAQIColor(75)
      expect(color).toBe('bg-yellow-500')
    })

    it('returns correct color for Unhealthy AQI', () => {
      const color = getAQIColor(175)
      expect(color).toBe('bg-red-500')
    })
  })

  describe('formatAQIValue', () => {
    it('formats AQI value correctly', () => {
      expect(formatAQIValue(75.7)).toBe('76')
      expect(formatAQIValue(50.2)).toBe('50')
      expect(formatAQIValue(100.9)).toBe('101')
    })
  })

  describe('formatPollutantValue', () => {
    it('formats pollutant value correctly', () => {
      expect(formatPollutantValue(25.7)).toBe('25.7 μg/m³')
      expect(formatPollutantValue(50.123)).toBe('50.1 μg/m³')
      expect(formatPollutantValue(100, 'ppm')).toBe('100.0 ppm')
    })
  })
})
