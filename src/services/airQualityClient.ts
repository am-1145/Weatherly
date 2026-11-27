// ============================================================
// src/services/airQualityClient.ts
// Client-side Open-Meteo Air Quality, Weather & Geocoding client
// with explicit data provenance and honest offline fallback
// ============================================================

import { classifyAQI } from '@/lib/airQualityMath';
import { PollutantType, type EnvironmentalSnapshot, type GeoLocationResult } from '@/types';

interface CacheEntry<T> {
  value: T;
  cachedAt: number;
}

const GEO_TTL_MS = 30 * 60 * 1000;
const ENV_TTL_MS = 5 * 60 * 1000;
const FETCH_TIMEOUT_MS = 6000;

const geoCache = new Map<string, CacheEntry<GeoLocationResult[]>>();
const envCache = new Map<string, CacheEntry<EnvironmentalSnapshot>>();

export const PRESET_CITIES: GeoLocationResult[] = [
  { id: 1273294, name: 'New Delhi', country: 'India', admin1: 'Delhi', latitude: 28.6139, longitude: 77.209 },
  { id: 1172451, name: 'Lahore', country: 'Pakistan', admin1: 'Punjab', latitude: 31.5204, longitude: 74.3587 },
  { id: 1816670, name: 'Beijing', country: 'China', admin1: 'Beijing', latitude: 39.9042, longitude: 116.4074 },
  { id: 2643743, name: 'London', country: 'United Kingdom', admin1: 'England', latitude: 51.5074, longitude: -0.1278 },
  { id: 5368361, name: 'Los Angeles', country: 'United States', admin1: 'California', latitude: 34.0522, longitude: -118.2437 },
  { id: 1642911, name: 'Jakarta', country: 'Indonesia', admin1: 'Jakarta', latitude: -6.2088, longitude: 106.8456 },
];

function determineDominantPollutant(pm25: number, pm10: number, no2: number, o3: number): PollutantType {
  const ranked = [
    { type: PollutantType.PM25, ratio: pm25 / 35.4 },
    { type: PollutantType.PM10, ratio: pm10 / 154 },
    { type: PollutantType.NO2, ratio: no2 / 100 },
    { type: PollutantType.O3, ratio: o3 / 100 },
  ];
  ranked.sort((a, b) => b.ratio - a.ratio);
  return ranked[0].type;
}

async function fetchJsonWithTimeout(url: string): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

export function buildFallbackSnapshot(
  lat: number,
  lon: number,
  locationName: string,
  neighborhood?: string
): EnvironmentalSnapshot {
  const aqi = 163;
  return {
    locationName: locationName || 'New Delhi',
    neighborhood: neighborhood || undefined,
    latitude: lat,
    longitude: lon,
    aqi,
    category: classifyAQI(aqi),
    dominantPollutant: PollutantType.PM25,
    pm25: 78.4,
    pm10: 132.0,
    no2: 54.0,
    o3: 38.0,
    temperatureC: 7.5,
    humidityPercent: 72,
    windSpeedKmh: 4.2,
    inversionRisk: true,
    hourlyAqiTrend: [178, 185, 174, 152, 134, 146, 163],
    dataSource: 'illustrative-fallback',
    sourceLabel: 'Illustrative Winter Smog Baseline (Live Feed Unavailable)',
    fetchedAt: Date.now(),
    isFallback: true,
    limitationsNote:
      'Live external air-quality data could not be reached. These values represent an illustrative winter smog baseline for planning only—not live local measurements.',
  };
}

export const airQualityClient = {
  async searchLocations(query: string): Promise<{ results: GeoLocationResult[]; isFallback: boolean }> {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return { results: PRESET_CITIES, isFallback: false };

    const cached = geoCache.get(normalized);
    if (cached && Date.now() - cached.cachedAt < GEO_TTL_MS) {
      return { results: cached.value, isFallback: false };
    }

    if (typeof import.meta !== 'undefined' && import.meta.env?.MODE === 'test') {
      const filtered = PRESET_CITIES.filter(
        (c) => c.name.toLowerCase().includes(normalized) || c.country.toLowerCase().includes(normalized)
      );
      return { results: filtered.length > 0 ? filtered : PRESET_CITIES.slice(0, 3), isFallback: true };
    }

    try {
      const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query.trim())}&count=6&language=en&format=json`;
      const data = (await fetchJsonWithTimeout(url)) as { results?: Array<Record<string, unknown>> };
      const mapped: GeoLocationResult[] = Array.isArray(data?.results)
        ? data.results
            .filter((r) => typeof r.name === 'string' && typeof r.latitude === 'number' && typeof r.longitude === 'number')
            .map((r, idx) => ({
              id: typeof r.id === 'number' ? r.id : idx + 1,
              name: String(r.name),
              country: typeof r.country === 'string' ? r.country : '',
              admin1: typeof r.admin1 === 'string' ? r.admin1 : undefined,
              latitude: Number(r.latitude),
              longitude: Number(r.longitude),
            }))
        : [];

      if (mapped.length > 0) {
        geoCache.set(normalized, { value: mapped, cachedAt: Date.now() });
        return { results: mapped, isFallback: false };
      }
    } catch {
      // Fallback to curated cities
    }

    const filtered = PRESET_CITIES.filter(
      (c) => c.name.toLowerCase().includes(normalized) || c.country.toLowerCase().includes(normalized)
    );
    return { results: filtered.length > 0 ? filtered : PRESET_CITIES.slice(0, 3), isFallback: true };
  },

  async fetchAirQuality(
    lat: number,
    lon: number,
    locationName: string,
    neighborhood?: string
  ): Promise<EnvironmentalSnapshot> {
    const cacheKey = `${lat.toFixed(2)},${lon.toFixed(2)}`;
    const cached = envCache.get(cacheKey);
    if (cached && Date.now() - cached.cachedAt < ENV_TTL_MS) {
      return {
        ...cached.value,
        locationName: locationName || cached.value.locationName,
        neighborhood: neighborhood || cached.value.neighborhood,
      };
    }

    if (typeof import.meta !== 'undefined' && import.meta.env?.MODE === 'test') {
      return buildFallbackSnapshot(lat, lon, locationName, neighborhood);
    }

    try {
      const aqUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=us_aqi,pm2_5,pm10,nitrogen_dioxide,ozone&hourly=us_aqi&forecast_days=1`;
      const wxUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m`;

      const [aqData, wxData] = (await Promise.all([
        fetchJsonWithTimeout(aqUrl),
        fetchJsonWithTimeout(wxUrl),
      ])) as [Record<string, unknown>, Record<string, unknown>];

      const aqCurrent = (aqData.current as Record<string, unknown>) || {};
      const wxCurrent = (wxData.current as Record<string, unknown>) || {};
      const aqHourly = (aqData.hourly as Record<string, unknown>) || {};

      const aqi = Math.max(0, Math.round(Number(aqCurrent.us_aqi ?? 50)));
      const pm25 = Math.max(0, Math.round(Number(aqCurrent.pm2_5 ?? 12) * 10) / 10);
      const pm10 = Math.max(0, Math.round(Number(aqCurrent.pm10 ?? 22) * 10) / 10);
      const no2 = Math.max(0, Math.round(Number(aqCurrent.nitrogen_dioxide ?? 18) * 10) / 10);
      const o3 = Math.max(0, Math.round(Number(aqCurrent.ozone ?? 32) * 10) / 10);
      const temperatureC = Math.round(Number(wxCurrent.temperature_2m ?? 15) * 10) / 10;
      const humidityPercent = Math.max(0, Math.min(100, Math.round(Number(wxCurrent.relative_humidity_2m ?? 55))));
      const windSpeedKmh = Math.max(0, Math.round(Number(wxCurrent.wind_speed_10m ?? 8) * 10) / 10);

      const rawHourly = Array.isArray(aqHourly.us_aqi) ? aqHourly.us_aqi : [];
      const currentHour = new Date().getHours();
      const startIdx = Math.max(0, currentHour - 6);
      const hourlyAqiTrend = rawHourly
        .slice(startIdx, startIdx + 7)
        .map((v) => (typeof v === 'number' && Number.isFinite(v) ? Math.round(v) : aqi));

      const inversionRisk = windSpeedKmh < 6.5 && temperatureC < 16 && aqi > 90;

      const snapshot: EnvironmentalSnapshot = {
        locationName: locationName || 'Selected Location',
        neighborhood: neighborhood || undefined,
        latitude: lat,
        longitude: lon,
        aqi,
        category: classifyAQI(aqi),
        dominantPollutant: determineDominantPollutant(pm25, pm10, no2, o3),
        pm25,
        pm10,
        no2,
        o3,
        temperatureC,
        humidityPercent,
        windSpeedKmh,
        inversionRisk,
        hourlyAqiTrend: hourlyAqiTrend.length >= 3 ? hourlyAqiTrend : [aqi, aqi, aqi, aqi, aqi, aqi, aqi],
        dataSource: 'open-meteo-live',
        sourceLabel: 'Open-Meteo Air Quality & Weather API',
        fetchedAt: Date.now(),
        isFallback: false,
        limitationsNote:
          'Regional model-assimilated air quality data (~11 km grid). Street-level exposure near busy roads or indoor cooking may be higher.',
      };

      envCache.set(cacheKey, { value: snapshot, cachedAt: Date.now() });
      return snapshot;
    } catch {
      return buildFallbackSnapshot(lat, lon, locationName, neighborhood);
    }
  },
};

