export type GeoLocation = {
  name: string
  latitude: number
  longitude: number
  countryCode: string
  timezone: string
}

export type WeatherData = {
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

export type WeatherSearchResult = {
  location: GeoLocation
  weather: WeatherData
}

export type GeoLocationApiItem = {
  name?: unknown
  latitude?: unknown
  longitude?: unknown
  country_code?: unknown
  timezone?: unknown
}

export type GeoLocationApiResponse = {
  results?: GeoLocationApiItem[] | null
}

export type CurrentWeatherApi = {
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

export type CurrentWeatherUnitsApi = {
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

export type WeatherForecastApiResponse = {
  current?: CurrentWeatherApi | null
  current_units?: CurrentWeatherUnitsApi | null
  elevation?: unknown
}
