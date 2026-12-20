import { useCallback, useEffect, useState } from 'react'
import { Cloud, CloudDrizzle, CloudFog, CloudLightning, CloudRain, CloudSnow, CloudSun, Sun } from 'lucide-react'
import { strings } from '../../i18n/strings'

type WeatherResponse = {
  current?: {
    temperature_2m?: number
    weather_code?: number
  }
}

type CityResult = {
  name: string
  admin1?: string
  country?: string
  latitude: number
  longitude: number
}

type GeocodingResponse = {
  results?: CityResult[]
}

type WeatherState =
  | { status: 'idle' | 'loading' | 'error' }
  | { status: 'ready'; temperature: number; code: number; location: string }

function weatherIcon(code: number) {
  if (code === 0) return Sun
  if (code <= 2) return CloudSun
  if (code === 45 || code === 48) return CloudFog
  if (code >= 51 && code <= 57) return CloudDrizzle
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return CloudRain
  if ((code >= 71 && code <= 77) || (code >= 85 && code <= 86)) return CloudSnow
  if (code >= 95) return CloudLightning
  return Cloud
}

function weatherLabel(code: number) {
  if (code === 0) return strings.weatherClear
  if (code <= 2) return strings.weatherPartlyCloudy
  if (code === 3) return strings.weatherCloudy
  if (code === 45 || code === 48) return strings.weatherFog
  if (code >= 51 && code <= 57) return strings.weatherDrizzle
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return strings.weatherRain
  if ((code >= 71 && code <= 77) || (code >= 85 && code <= 86)) return strings.weatherSnow
  if (code >= 95) return strings.weatherThunderstorm
  return strings.weatherCurrent
}

export function WeatherWidget() {
  const [weather, setWeather] = useState<WeatherState>({ status: 'idle' })
  const [city, setCity] = useState('')
  const [showLocationPanel, setShowLocationPanel] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const loadForecast = useCallback(async (latitude: number, longitude: number, location: string) => {
    const query = new URLSearchParams({
      latitude: String(latitude),
      longitude: String(longitude),
      current: 'temperature_2m,weather_code',
      timezone: 'auto',
    })
    const response = await fetch(`https://api.open-meteo.com/v1/forecast?${query}`)
    if (!response.ok) throw new Error(strings.weatherRequestFailed)

    const data = await response.json() as WeatherResponse
    const temperature = data.current?.temperature_2m
    const code = data.current?.weather_code
    if (typeof temperature !== 'number' || typeof code !== 'number') {
      throw new Error(strings.weatherRequestFailed)
    }

    setWeather({ status: 'ready', temperature, code, location })
    setErrorMessage('')
  }, [])

  const loadCurrentLocation = useCallback(async () => {
    if (!navigator.geolocation) {
      setWeather({ status: 'error' })
      setErrorMessage(strings.weatherLocationUnavailable)
      return
    }

    setWeather({ status: 'loading' })
    setErrorMessage('')

    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: false,
          maximumAge: 15 * 60 * 1000,
          timeout: 10000,
        })
      })
      localStorage.removeItem('stockly-weather-city')
      await loadForecast(position.coords.latitude, position.coords.longitude, strings.weatherYourLocation)
      setShowLocationPanel(false)
    } catch (error) {
      setWeather({ status: 'error' })
      setErrorMessage(error instanceof Error ? error.message : strings.weatherLocationUnavailable)
    }
  }, [loadForecast])

  const loadCity = useCallback(async (cityName: string) => {
    const search = cityName.trim()
    if (!search) {
      setErrorMessage(strings.weatherEnterCity)
      return
    }

    setWeather({ status: 'loading' })
    setErrorMessage('')

    try {
      const query = new URLSearchParams({ name: search, count: '1', language: 'en', format: 'json' })
      const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?${query}`)
      if (!response.ok) throw new Error(strings.weatherCitySearchFailed)

      const data = await response.json() as GeocodingResponse
      const place = data.results?.[0]
      if (!place) throw new Error(strings.weatherNoCityMatch)

      const location = [place.name, place.admin1, place.country].filter(Boolean).join(', ')
      localStorage.setItem('stockly-weather-city', search)
      await loadForecast(place.latitude, place.longitude, location)
      setCity(search)
      setShowLocationPanel(false)
    } catch (error) {
      setWeather({ status: 'error' })
      setErrorMessage(error instanceof Error ? error.message : strings.weatherCitySearchFailed)
    }
  }, [loadForecast])

  useEffect(() => {
    const savedCity = localStorage.getItem('stockly-weather-city')
    if (savedCity) {
      setCity(savedCity)
      void loadCity(savedCity)
    } else {
      void loadCurrentLocation()
    }
  }, [loadCity, loadCurrentLocation])

  const ready = weather.status === 'ready'
  const Icon = ready ? weatherIcon(weather.code) : CloudSun
  const label = ready
    ? weatherLabel(weather.code)
    : weather.status === 'loading'
      ? strings.weatherLoading
      : weather.status === 'error'
        ? strings.weatherChooseCity
        : strings.weatherEnable

  return (
    <div className="topbar-weather-wrap">
    <button
      type="button"
      className="topbar-weather"
      onClick={() => setShowLocationPanel((open) => !open)}
      aria-label={ready ? `${Math.round(weather.temperature)}°C, ${label}, ${weather.location}` : label}
      aria-expanded={showLocationPanel}
      title={strings.weatherPrivacyNote}
    >
      <span className="topbar-weather-icon"><Icon size={18} /></span>
      <span className="topbar-weather-copy">
        <strong>{ready ? `${Math.round(weather.temperature)}°C` : strings.weatherTitle}</strong>
        <small>{ready ? `${label} · ${weather.location}` : label}</small>
      </span>
    </button>
    {showLocationPanel && (
      <form className="weather-location-panel" onSubmit={(event) => {
        event.preventDefault()
        void loadCity(city)
      }}>
        <label htmlFor="weather-city">{strings.weatherChooseCity}</label>
        <div className="weather-city-controls">
          <input
            id="weather-city"
            className="form-control"
            value={city}
            onChange={(event) => setCity(event.target.value)}
            placeholder={strings.weatherCityPlaceholder}
            autoComplete="address-level2"
          />
          <button type="submit" className="button button-primary" disabled={weather.status === 'loading'}>
            {strings.weatherSearchCity}
          </button>
        </div>
        <button type="button" className="weather-current-location" onClick={() => void loadCurrentLocation()}>
          {strings.weatherUseCurrentLocation}
        </button>
        {errorMessage && <p className="weather-location-error" role="alert">{errorMessage}</p>}
        <small className="weather-location-note">{strings.weatherPrivacyNote}</small>
      </form>
    )}
    </div>
  )
}
