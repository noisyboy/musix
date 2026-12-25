import {
    WEATHER_ACCENTS,
    WEATHER_BACKGROUNDS,
    WEATHER_BG_GROUPS,
    WEATHER_SCRIMS,
    normalizeWeatherScene,
    deriveSceneFromTelemetry
} from './weather-config.js';
import { getActiveLandscape } from './landscapes.js';

let weatherBackgroundLayer;

export function applyWeatherBackground(scene, image) {
    if (!weatherBackgroundLayer) {
        weatherBackgroundLayer = document.createElement('div');
        weatherBackgroundLayer.className = 'weather-background-layer';
        weatherBackgroundLayer.setAttribute('aria-hidden', 'true');
        document.body.appendChild(weatherBackgroundLayer);
    }
    const scrim = WEATHER_SCRIMS[scene] || WEATHER_SCRIMS.rain;
    weatherBackgroundLayer.style.backgroundImage = `${scrim}, url("${image}")`;
    weatherBackgroundLayer.classList.remove('weather-background-reveal');
    void weatherBackgroundLayer.offsetWidth;
    weatherBackgroundLayer.classList.add('weather-background-reveal');
}

export function setWeatherAccent(scene, onSpriteRefresh) {
    const key = normalizeWeatherScene(scene);
    const mainCard = document.getElementById('main-card');
    const [accent, brightAccent] = WEATHER_ACCENTS[key] || WEATHER_ACCENTS.rain;
    const targets = [document.body, mainCard].filter(Boolean);

    targets.forEach(el => {
        el.style.setProperty('--background-accent', accent);
        el.style.setProperty('--background-accent-bright', brightAccent);
        el.style.setProperty('--ui-accent', `rgb(${accent})`);
        el.style.setProperty('--ui-accent-bright', `rgb(${brightAccent})`);
    });

    const weatherLabel = document.getElementById('scene-weather');
    if (weatherLabel) weatherLabel.textContent = key.toUpperCase();
    onSpriteRefresh?.();
}

export function getDeviceLocation() {
    return new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
            reject(new Error('Geolocation is unavailable'));
            return;
        }
        navigator.geolocation.getCurrentPosition(
            position => resolve({ latitude: position.coords.latitude, longitude: position.coords.longitude }),
            reject,
            { enableHighAccuracy: false, timeout: 7000, maximumAge: 900000 }
        );
    });
}

export async function getIpLocation() {
    for (const url of ['https://ipapi.co/json/', 'https://ipwho.is/']) {
        try {
            const response = await fetch(url);
            if (!response.ok) continue;
            const location = await response.json();
            if (Number.isFinite(location.latitude) && Number.isFinite(location.longitude)) {
                return { latitude: location.latitude, longitude: location.longitude, city: location.city };
            }
        } catch {
            // Try next fallback
        }
    }
    throw new Error('IP location lookup failed');
}

export async function fetchAirQuality(lat, lon, sceneEnv) {
    try {
        const res = await fetch(
            `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=us_aqi,pm2_5`
        );
        if (!res.ok) return;
        const data = await res.json();
        const aqi = Number(data?.current?.us_aqi);
        if (Number.isFinite(aqi)) sceneEnv.aqi = Math.max(0, Math.min(500, aqi));
    } catch {
        // Silent fallback to existing sceneEnv.aqi
    }
}

export async function updateWeatherBackground(sceneEnv, onSpriteRefresh) {
    try {
        let location;
        try {
            location = await getDeviceLocation();
        } catch {
            location = await getIpLocation();
        }

        const weatherUrl =
            `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}` +
            `&current=temperature_2m,weather_code,is_day,wind_speed_10m,wind_direction_10m&timezone=auto`;
        const weatherResponse = await fetch(weatherUrl);
        if (!weatherResponse.ok) throw new Error('Weather lookup failed');
        const weather = await weatherResponse.json();
        const cur = weather.current || {};

        const scene = deriveSceneFromTelemetry(cur);
        document.body.dataset.weather = scene;
        setWeatherAccent(scene, onSpriteRefresh);

        sceneEnv.isDay = typeof cur.is_day === 'number' ? cur.is_day : 1;
        sceneEnv.windSpeed = Number.isFinite(cur.wind_speed_10m) ? cur.wind_speed_10m : 8;
        sceneEnv.windDir = Number.isFinite(cur.wind_direction_10m) ? cur.wind_direction_10m : 250;

        const tempEl = document.getElementById('scene-temp');
        if (tempEl && Number.isFinite(cur.temperature_2m)) {
            tempEl.textContent = `${Math.round(cur.temperature_2m)}°`;
        }

        await fetchAirQuality(location.latitude, location.longitude, sceneEnv);

        const activeLandscape = window.cadmiumDebug?.landscape || getActiveLandscape();
        if (activeLandscape === 'ocean' || activeLandscape === 'mountains') {
            try {
                const marineUrl =
                    `https://marine-api.open-meteo.com/v1/marine?latitude=${location.latitude}&longitude=${location.longitude}` +
                    `&current=sea_level_height_msl,wave_height&timezone=auto`;
                const marineRes = await fetch(marineUrl);
                if (marineRes.ok) {
                    const marine = await marineRes.json();
                    const mCur = marine.current || {};
                    if (Number.isFinite(mCur.sea_level_height_msl)) {
                        sceneEnv.seaLevel = mCur.sea_level_height_msl;
                        sceneEnv.hasMarineData = true;
                    }
                    if (Number.isFinite(mCur.wave_height)) {
                        sceneEnv.waveHeight = mCur.wave_height;
                    }
                }
            } catch {
                sceneEnv.hasMarineData = false;
            }
        } else {
            sceneEnv.hasMarineData = false;
        }

        const bgKey = WEATHER_BACKGROUNDS[scene] ? scene : (WEATHER_BG_GROUPS[scene] || 'rain');
        const pool = WEATHER_BACKGROUNDS[bgKey] || WEATHER_BACKGROUNDS.rain;
        applyWeatherBackground(scene, pool[Math.floor(Math.random() * pool.length)]);

        if (!location.city) {
            try {
                const placeResponse = await fetch(
                    `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${location.latitude}&lon=${location.longitude}`
                );
                if (placeResponse.ok) {
                    const place = await placeResponse.json();
                    location.city = place.address?.city || place.address?.town || place.address?.village;
                }
            } catch {
                // Keep coordinates-only fallback
            }
        }

        if (location.city) {
            document.body.dataset.city = location.city;
            document.title = `${location.city} - Cadmium Music Player`;
            const cityEl = document.getElementById('scene-city');
            if (cityEl) cityEl.textContent = location.city.toUpperCase();
        }
    } catch (error) {
        document.body.dataset.weather = 'rain';
        setWeatherAccent('rain', onSpriteRefresh);
        console.warn('Dynamic weather background unavailable:', error);
    }
}