import { updateWeatherBackground, setWeatherAccent } from '/js/weather-service.js';
import { drawPixelScene } from '/js/pixel-scene.js';
import { LANDSCAPES, getActiveLandscape, setActiveLandscape } from '/js/landscapes.js';
import {
    initPlayerUI,
    renderPlayheadSprite,
    togglePlayPause,
    switchPlaylist,
    addCustomPlaylist,
    toggleShuffle,
    toggleLoop
} from '/js/player-ui.js';

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(err => {
            console.warn('Service Worker registration failed:', err);
        });
    });
}

export const sceneEnv = {
    windSpeed: 8,
    windDir: 250,
    seaLevel: 0,
    waveHeight: 0.4,
    isDay: 1,
    hasMarineData: false,
    aqi: 0
};

let sceneTick = 0;

function renderScene() {
    drawPixelScene(sceneTick, sceneEnv);
}

function syncLandscapeButton(name) {
    const btn = document.getElementById('btn-landscape');
    if (!btn) return;
    btn.dataset.landscape = name;
    btn.title = `Switch landscape (${name})`;
    btn.setAttribute('aria-label', `Switch landscape, current: ${name}`);
}

window.cadmiumDebug = {
    hour: null,
    tide: null,
    landscape: null,
    setWeather(scene) {
        document.body.dataset.weather = scene;
        setWeatherAccent(scene, renderPlayheadSprite);
        sceneTick = 0;
        renderScene();
    },
    setHour(h) {
        this.hour = h;
        renderScene();
    },
    setWind(speed, dir = 250) {
        sceneEnv.windSpeed = speed;
        sceneEnv.windDir = dir;
    },
    setTide(seaLevel, waveHeight = 0.4) {
        sceneEnv.hasMarineData = true;
        sceneEnv.seaLevel = seaLevel;
        sceneEnv.waveHeight = waveHeight;
    },
    setLandscape(name) {
        this.landscape = setActiveLandscape(name);
        syncLandscapeButton(this.landscape);
        renderScene();
    },
    setAQI(value) {
        sceneEnv.aqi = Math.max(0, Math.min(500, Number(value) || 0));
        renderScene();
    },
    reset() {
        this.hour = null;
        this.tide = null;
        this.landscape = null;
        sceneEnv.hasMarineData = false;
        sceneEnv.aqi = 0;
        syncLandscapeButton(getActiveLandscape());
        updateWeatherBackground(sceneEnv, renderPlayheadSprite);
    }
};

window.addEventListener('DOMContentLoaded', () => {
    const landscapeBtn = document.getElementById('btn-landscape');
    const initialLandscape = getActiveLandscape();
    syncLandscapeButton(initialLandscape);

    landscapeBtn?.addEventListener('click', () => {
        const current = window.cadmiumDebug.landscape || getActiveLandscape();
        const next = LANDSCAPES[(LANDSCAPES.indexOf(current) + 1) % LANDSCAPES.length];
        window.cadmiumDebug.setLandscape(next);
    });

    initPlayerUI({
        onAfterInit() {
            updateWeatherBackground(sceneEnv, renderPlayheadSprite);
            renderScene();
            setInterval(() => {
                sceneTick += 1;
                renderScene();
            }, 220);
        }
    });
});