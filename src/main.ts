import './style.css'
import { cancelActiveSearch, searchWeather } from './services/open-meteo'
import type { WeatherSearchResult } from './types/weather'
import {
  getWeatherDescription,
  getWindDirection,
} from './utils/weather'

const app = document.querySelector<HTMLDivElement>('#app')

if (!app) {
  throw new Error('Elemento principal da aplicação não encontrado.')
}

app.setAttribute('aria-label', 'Busca Clima')
app.innerHTML = `
  <main class="weather-app">
    <header class="search-header">
      <form class="search-form" role="search" novalidate>
        <label class="sr-only" for="city-search">Nome da cidade</label>
        <input
          id="city-search"
          name="city"
          type="search"
          placeholder="Buscar cidade"
          autocomplete="off"
          aria-describedby="search-message"
        />
        <span id="search-message" class="sr-only"></span>
        <button class="search-button" type="submit" aria-label="Buscar clima">
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <circle cx="11" cy="11" r="6"></circle>
            <path d="m16 16 4 4"></path>
          </svg>
        </button>
      </form>
    </header>

    <section id="weather-state" class="weather-state" aria-live="polite" aria-atomic="true">
      ${renderEmptyState(
        'Pesquise uma cidade',
        'Digite o nome de uma cidade para consultar o clima atual.',
      )}
    </section>
  </main>
`

const form = app.querySelector<HTMLFormElement>('.search-form')
const input = app.querySelector<HTMLInputElement>('#city-search')
const button = app.querySelector<HTMLButtonElement>('.search-button')
const state = app.querySelector<HTMLElement>('#weather-state')
const searchMessage = app.querySelector<HTMLElement>('#search-message')

let latestSearch = 0

function renderEmptyState(title: string, message: string): string {
  return `
    <div class="empty-state">
      <div class="empty-icon" role="img" aria-label="Busca de clima">
        <svg aria-hidden="true" viewBox="0 0 64 64">
          <circle cx="28" cy="28" r="10"></circle>
          <path d="m35 35 14 14"></path>
          <path d="M20 19c3-5 10-6 15-3"></path>
        </svg>
      </div>
      <h1>${title}</h1>
      <p>${message}</p>
    </div>
  `
}

function renderLoadingState(): string {
  return `
    <div class="loading-state" role="status">
      <span class="loading-spinner" aria-hidden="true"></span>
      <h1>Consultando o clima</h1>
      <p>Buscando cidade e previsão atual...</p>
    </div>
  `
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;')
}

function formatDate(time: string): string {
  const datePart = time.split('T')[0]
  const date = new Date(`${datePart}T12:00:00`)
  if (Number.isNaN(date.getTime())) {
    return 'Data não informada'
  }

  const formatted = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(date)

  return formatted.charAt(0).toUpperCase() + formatted.slice(1)
}

function formatLocalTime(time: string): string | null {
  const match = /^.*[T ](\d{2}:\d{2})/.exec(time)
  return match ? match[1] : null
}

function unitFor(
  weather: WeatherSearchResult['weather'],
  key: string,
  fallback: string,
): string {
  return weather.units[key] ?? fallback
}

function formatWithUnit(
  value: number,
  unit: string,
): string {
  const formatted = new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 1,
  }).format(value)
  const normalizedUnit = unit.trim()
  return normalizedUnit ? `${formatted} ${normalizedUnit}` : formatted
}

function weatherIcon(code: number, isDay: boolean): string {
  let iconName = 'partly'
  let label = 'Parcialmente nublado'

  if (code === 0) {
    iconName = isDay ? 'sun' : 'moon'
    label = isDay ? 'Céu limpo durante o dia' : 'Céu limpo durante a noite'
  } else if (code >= 95) {
    iconName = 'storm'
    label = 'Trovoada'
  } else if (code >= 71 && code <= 86) {
    iconName = 'snow'
    label = 'Neve'
  } else if (code >= 51 || (code >= 80 && code <= 82)) {
    iconName = 'rain'
    label = 'Chuva'
  } else if (code === 45 || code === 48) {
    iconName = 'fog'
    label = 'Neblina'
  } else if (code === 3) {
    iconName = 'cloud'
    label = 'Nublado'
  }

  const symbols: Record<string, string> = {
    sun: '<circle cx="32" cy="32" r="11"></circle><g class="icon-rays"><path d="M32 10v7M32 47v7M10 32h7M47 32h7M16.5 16.5l5 5M42.5 42.5l5 5M47.5 16.5l-5 5M21.5 42.5l-5 5"></path></g>',
    moon: '<path d="M43 42A17 17 0 0 1 27 16a17 17 0 1 0 16 26Z"></path>',
    cloud: '<path d="M17 42h31a9 9 0 0 0 0-18 13 13 0 0 0-24-3A11 11 0 0 0 17 42Z"></path>',
    partly: '<circle cx="39" cy="22" r="9"></circle><path d="M17 46h28a8 8 0 0 0 0-16 11 11 0 0 0-21-3A10 10 0 0 0 17 46Z"></path>',
    rain: '<path d="M17 38h31a9 9 0 0 0 0-18 13 13 0 0 0-24-3A10 10 0 0 0 17 38Z"></path><path class="icon-rain" d="m24 44-3 7m14-7-3 7m14-7-3 7"></path>',
    snow: '<path d="M17 38h31a9 9 0 0 0 0-18 13 13 0 0 0-24-3A10 10 0 0 0 17 38Z"></path><g class="icon-snow"><circle cx="23" cy="47" r="2"></circle><circle cx="32" cy="51" r="2"></circle><circle cx="41" cy="47" r="2"></circle></g>',
    storm: '<path d="M17 37h31a9 9 0 0 0 0-18 13 13 0 0 0-24-3A10 10 0 0 0 17 37Z"></path><path class="icon-bolt" d="m34 38-8 12h7l-3 9 12-15h-7l5-6Z"></path>',
    fog: '<path d="M17 34h31a9 9 0 0 0 0-18 13 13 0 0 0-24-3A10 10 0 0 0 17 34Z"></path><path d="M17 43h30M21 51h22"></path>',
  }

  return `
    <svg class="weather-icon" viewBox="0 0 64 64" role="img" aria-label="${escapeHtml(label)}">
      ${symbols[iconName]}
    </svg>
  `
}

function detailCard(label: string, value: string, icon: string): string {
  return `
    <article class="detail-card">
      <span class="detail-icon" aria-hidden="true">${icon}</span>
      <div>
        <h3>${escapeHtml(label)}</h3>
        <p>${escapeHtml(value)}</p>
      </div>
    </article>
  `
}

function renderResult(result: WeatherSearchResult): string {
  const { location, weather } = result
  const temperatureUnit = unitFor(weather, 'temperature_2m', '°C')
  const humidityUnit = unitFor(weather, 'relative_humidity_2m', '%')
  const apparentUnit = unitFor(weather, 'apparent_temperature', '°C')
  const precipitationUnit = unitFor(weather, 'precipitation_probability', '%')
  const windUnit = unitFor(weather, 'wind_speed_10m', 'km/h')
  const directionUnit = unitFor(weather, 'wind_direction_10m', '°')
  const localTime = formatLocalTime(weather.time)
  const description = getWeatherDescription(weather.weatherCode)
  const direction = getWindDirection(weather.windDirection)

  const precipitationCard =
    weather.precipitation !== undefined &&
    Number.isFinite(weather.precipitation) &&
    weather.precipitation >= 0
      ? detailCard(
          'Precipitação atual',
          formatWithUnit(
            weather.precipitation,
            unitFor(weather, 'precipitation', 'mm'),
          ),
          '☔',
        )
      : ''

  return `
    <div class="dashboard">
      <aside class="weather-sidebar" aria-label="Resumo do clima">
        ${weatherIcon(weather.weatherCode, weather.isDay)}
        <p class="temperature">${escapeHtml(formatWithUnit(weather.temperature, temperatureUnit))}</p>
        <h1 class="city-name">${escapeHtml(location.name)} <span>${escapeHtml(location.countryCode)}</span></h1>
        <p class="current-date">${escapeHtml(formatDate(weather.time))}</p>
        <p class="day-period">${weather.isDay ? 'Dia' : 'Noite'}</p>
        <p class="weather-description">${escapeHtml(description)}</p>
        ${localTime
          ? `<p class="local-time"><span>Horário local</span>${escapeHtml(localTime)}</p>`
          : ''}
        <p class="rain-chance">Chance de chuva <strong>${escapeHtml(formatWithUnit(weather.precipitationProbability, precipitationUnit))}</strong></p>
      </aside>

      <section class="details-panel" aria-labelledby="details-title">
        <h2 id="details-title">Detalhes do clima</h2>
        <div class="details-grid">
          ${detailCard(
            'Umidade relativa',
            formatWithUnit(weather.relativeHumidity, humidityUnit),
            '💧',
          )}
          ${detailCard(
            'Sensação térmica',
            formatWithUnit(weather.apparentTemperature, apparentUnit),
            '🌡',
          )}
          ${detailCard(
            'Probabilidade de precipitação',
            formatWithUnit(weather.precipitationProbability, precipitationUnit),
            '☔',
          )}
          ${detailCard(
            'Velocidade do vento',
            formatWithUnit(weather.windSpeed, windUnit),
            '↗',
          )}
          ${detailCard(
            'Direção do vento',
            `${new Intl.NumberFormat('pt-BR', {
              minimumFractionDigits: 0,
              maximumFractionDigits: 1,
            }).format(weather.windDirection)}${directionUnit} ${direction}`,
            '🧭',
          )}
          ${precipitationCard}
        </div>
      </section>
    </div>
  `
}

async function executeSearch(): Promise<void> {
  if (!form || !input || !button || !state) {
    return
  }

  const city = input.value.trim()
  if (!city) {
    ++latestSearch
    cancelActiveSearch()
    input.value = ''
    button.disabled = false
    input.removeAttribute('aria-busy')
    state.innerHTML = renderEmptyState(
      'Informe uma cidade',
      'Digite o nome de uma cidade antes de realizar a busca.',
    )
    if (searchMessage) {
      searchMessage.textContent = 'Digite o nome de uma cidade antes de realizar a busca.'
    }
    input.focus()
    return
  }

  input.value = city
  if (searchMessage) {
    searchMessage.textContent = ''
  }
  const searchId = ++latestSearch
  button.disabled = true
  input.setAttribute('aria-busy', 'true')
  state.innerHTML = renderLoadingState()

  const result = await searchWeather(city)
  if (searchId !== latestSearch) {
    return
  }

  button.disabled = false
  input.removeAttribute('aria-busy')

  if (!result) {
    state.innerHTML = renderEmptyState(
      'Nenhuma cidade encontrada',
      'Não foi possível encontrar dados para esta busca.',
    )
    return
  }

  state.innerHTML = renderResult(result)
}

form?.addEventListener('submit', (event) => {
  event.preventDefault()
  void executeSearch()
})
