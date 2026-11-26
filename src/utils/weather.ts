const WMO_DESCRIPTIONS: Readonly<Record<number, string>> = {
  0: 'Céu limpo',
  1: 'Predominantemente limpo',
  2: 'Parcialmente nublado',
  3: 'Nublado',
  45: 'Neblina',
  48: 'Nevoeiro com geada',
  51: 'Garoa leve',
  53: 'Garoa moderada',
  55: 'Garoa intensa',
  56: 'Garoa congelante leve',
  57: 'Garoa congelante intensa',
  61: 'Chuva leve',
  63: 'Chuva moderada',
  65: 'Chuva forte',
  66: 'Chuva congelante leve',
  67: 'Chuva congelante forte',
  71: 'Neve leve',
  73: 'Neve moderada',
  75: 'Neve forte',
  77: 'Grãos de neve',
  80: 'Pancadas de chuva leves',
  81: 'Pancadas de chuva moderadas',
  82: 'Pancadas de chuva fortes',
  85: 'Pancadas de neve leves',
  86: 'Pancadas de neve fortes',
  95: 'Trovoada',
  96: 'Trovoada com chuva de granizo leve',
  99: 'Trovoada com chuva de granizo forte',
}

export function getWeatherDescription(code: number): string {
  if (!Number.isFinite(code)) {
    return 'Condição não informada'
  }

  return WMO_DESCRIPTIONS[code] ?? 'Condição não informada'
}

export function getWindDirection(degrees: number): string {
  if (!Number.isFinite(degrees)) {
    return 'N'
  }

  const directions = [
    'N',
    'NNE',
    'NE',
    'ENE',
    'E',
    'ESE',
    'SE',
    'SSE',
    'S',
    'SSW',
    'SW',
    'WSW',
    'W',
    'WNW',
    'NW',
    'NNW',
  ] as const
  const normalized = ((degrees % 360) + 360) % 360
  const index = Math.round(normalized / 22.5) % directions.length

  return directions[index]
}

export function formatValueWithUnit(
  value: number,
  unit: string | undefined,
): string | null {
  if (!Number.isFinite(value)) {
    return null
  }

  const formatted = new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 1,
  }).format(value)
  const normalizedUnit = unit?.trim()
  return normalizedUnit ? `${formatted} ${normalizedUnit}` : formatted
}
