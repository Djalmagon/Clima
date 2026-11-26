export interface GeoLocation {
  name: string
  latitude: number
  longitude: number
  countryCode: string
  timezone: string
}

export interface WeatherData {
  temperature: number
  relativeHumidity: number
  apparentTemperature: number
  isDay: boolean
  windSpeed: number
  windDirection: number
  precipitationProbability: number
  weatherCode: number
  units: Record<string, string>
  time: string
  precipitation?: number
  elevation?: number
}

export interface WeatherSearchResult {
  location: GeoLocation
  weather: WeatherData
}

export interface GeoLocationApiItem {
  name?: unknown
  latitude?: unknown
  longitude?: unknown
  country_code?: unknown
  timezone?: unknown
}

export interface GeoLocationApiResponse {
  results?: GeoLocationApiItem[] | null
}

export interface CurrentWeatherApi {
  time?: unknown
  temperature_2m?: unknown
  relative_humidity_2m?: unknown
  apparent_temperature?: unknown
  is_day?: unknown
  wind_speed_10m?: unknown
  wind_direction_10m?: unknown
  precipitation_probability?: unknown
  weather_code?: unknown
  precipitation?: unknown
}

export interface CurrentWeatherUnitsApi {
  time?: unknown
  temperature_2m?: unknown
  relative_humidity_2m?: unknown
  apparent_temperature?: unknown
  is_day?: unknown
  wind_speed_10m?: unknown
  wind_direction_10m?: unknown
  precipitation_probability?: unknown
  weather_code?: unknown
  precipitation?: unknown
}

export interface WeatherForecastApiResponse {
  current?: CurrentWeatherApi | null
  current_units?: CurrentWeatherUnitsApi | null
  elevation?: unknown
}
