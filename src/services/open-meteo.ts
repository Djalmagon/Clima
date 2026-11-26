import type {
  CurrentWeatherUnitsApi,
  GeoLocation,
  GeoLocationApiResponse,
  WeatherData,
  WeatherForecastApiResponse,
  WeatherSearchResult,
} from '../types/weather'

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search'
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast'

let activeSearchId = 0
let activeSearchController: AbortController | null = null

function normalizeCity(city: string): string {
  if (typeof city !== 'string') {
    return ''
  }

  return city.trim().replace(/\s+/g, ' ')
}

function isValidCityName(city: string): boolean {
  if (city.length < 2 || city.length > 150) {
    return false
  }

  return (
    /\p{L}/u.test(city) &&
    /^[\p{L}\p{M}][\p{L}\p{M}\d .,'()-]*$/u.test(city)
  )
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

function isValidCoordinate(latitude: unknown, longitude: unknown): boolean {
  return (
    isFiniteNumber(latitude) &&
    isFiniteNumber(longitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180
  )
}

export async function searchLocation(
  city: string,
  signal?: AbortSignal,
): Promise<GeoLocation | null> {
  const normalizedCity = normalizeCity(city)

  if (!isValidCityName(normalizedCity)) {
    return null
  }

  const params = new URLSearchParams({
    name: normalizedCity,
    count: '10',
    language: 'pt',
    format: 'json',
  })

  try {
    const response = await fetch(`${GEOCODING_URL}?${params.toString()}`, { signal })
    if (!response.ok) {
      return null
    }

    const payload = (await response.json()) as GeoLocationApiResponse
    const first = payload?.results?.[0]

    if (
      !first ||
      typeof first.name !== 'string' ||
      first.name.trim().length === 0 ||
      !isFiniteNumber(first.latitude) ||
      !isFiniteNumber(first.longitude) ||
      !isValidCoordinate(first.latitude, first.longitude)
    ) {
      return null
    }

    if (
      typeof first.country_code !== 'string' ||
      first.country_code.trim().length === 0 ||
      typeof first.timezone !== 'string' ||
      first.timezone.trim().length === 0
    ) {
      return null
    }

    return {
      name: first.name.trim(),
      latitude: first.latitude,
      longitude: first.longitude,
      countryCode: first.country_code.trim(),
      timezone: first.timezone.trim(),
    }
  } catch {
    return null
  }
}

function isValidOptionalUnit(value: unknown): boolean {
  return value === undefined || typeof value === 'string'
}

function validateUnits(units: unknown): units is CurrentWeatherUnitsApi {
  if (!units || typeof units !== 'object') {
    return false
  }

  const unitValues = units as Record<string, unknown>
  const mandatoryUnits = [
    'temperature_2m',
    'relative_humidity_2m',
    'apparent_temperature',
    'is_day',
    'wind_speed_10m',
    'wind_direction_10m',
    'precipitation_probability',
    'weather_code',
  ] as const

  return mandatoryUnits.every((field) =>
    isValidOptionalUnit(unitValues[field]),
  ) && isValidOptionalUnit(unitValues.time)
}

function mapUnits(units: CurrentWeatherUnitsApi): Record<string, string> {
  const result: Record<string, string> = {}

  for (const [key, value] of Object.entries(units)) {
    if (typeof value === 'string') {
      result[key] = value
    }
  }

  return result
}

export async function getCurrentWeather(
  location: GeoLocation,
  signal?: AbortSignal,
): Promise<WeatherData | null> {
  if (
    !location ||
    typeof location.name !== 'string' ||
    location.name.trim().length === 0 ||
    typeof location.timezone !== 'string' ||
    location.timezone.trim().length === 0 ||
    !isValidCoordinate(location.latitude, location.longitude)
  ) {
    return null
  }

  const params = new URLSearchParams({
    latitude: String(location.latitude),
    longitude: String(location.longitude),
    hourly: 'temperature_2m',
    current: [
      'temperature_2m',
      'relative_humidity_2m',
      'apparent_temperature',
      'is_day',
      'wind_speed_10m',
      'wind_direction_10m',
      'precipitation_probability',
      'weather_code',
    ].join(','),
    timezone: location.timezone,
  })

  try {
    const response = await fetch(`${FORECAST_URL}?${params.toString()}`, { signal })
    if (!response.ok) {
      return null
    }

    const payload = (await response.json()) as WeatherForecastApiResponse
    const current = payload?.current
    const units = payload?.current_units

    if (!current || !validateUnits(units)) {
      return null
    }

    const temperature = current.temperature_2m
    const relativeHumidity = current.relative_humidity_2m
    const apparentTemperature = current.apparent_temperature
    const windSpeed = current.wind_speed_10m
    const windDirection = current.wind_direction_10m
    const precipitationProbability = current.precipitation_probability
    const weatherCode = current.weather_code

    if (
      !isFiniteNumber(temperature) ||
      !isFiniteNumber(relativeHumidity) ||
      !isFiniteNumber(apparentTemperature) ||
      !isFiniteNumber(windSpeed) ||
      !isFiniteNumber(windDirection) ||
      !isFiniteNumber(precipitationProbability) ||
      !isFiniteNumber(weatherCode) ||
      typeof current.time !== 'string' ||
      current.time.trim().length === 0
    ) {
      return null
    }

    const isDay = current.is_day
    const validIsDay =
      isDay === 0 ||
      isDay === 1 ||
      isDay === false ||
      isDay === true

    if (!validIsDay) {
      return null
    }

    if (!Number.isInteger(weatherCode)) {
      return null
    }

    if (
      relativeHumidity < 0 ||
      relativeHumidity > 100 ||
      precipitationProbability < 0 ||
      precipitationProbability > 100 ||
      windDirection < 0 ||
      windDirection >= 360 ||
      windSpeed < 0
    ) {
      return null
    }

    let precipitation: number | undefined
    if (current.precipitation !== undefined) {
      if (
        isFiniteNumber(current.precipitation) &&
        current.precipitation >= 0
      ) {
        precipitation = current.precipitation
      }
    }

    let elevation: number | undefined
    if (isFiniteNumber(payload.elevation)) {
      elevation = payload.elevation
    }

    return {
      temperature,
      relativeHumidity,
      apparentTemperature,
      isDay: isDay === 1 || isDay === true,
      windSpeed,
      windDirection,
      precipitationProbability,
      weatherCode,
      units: mapUnits(units),
      time: current.time,
      precipitation,
      elevation,
    }
  } catch {
    return null
  }
}

export function cancelActiveSearch(): void {
  ++activeSearchId
  activeSearchController?.abort()
  activeSearchController = null
}

export async function searchWeather(
  city: string,
): Promise<WeatherSearchResult | null> {
  const searchId = ++activeSearchId
  activeSearchController?.abort()
  activeSearchController = new AbortController()
  const signal = activeSearchController.signal

  const normalizedCity = normalizeCity(city)
  if (!isValidCityName(normalizedCity)) {
    return null
  }

  try {
    const location = await searchLocation(normalizedCity, signal)
    if (searchId !== activeSearchId || !location) {
      return null
    }

    const weather = await getCurrentWeather(location, signal)
    if (searchId !== activeSearchId || !weather) {
      return null
    }

    return { location, weather }
  } catch {
    return null
  } finally {
    if (searchId === activeSearchId) {
      activeSearchController = null
    }
  }
}
