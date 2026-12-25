import { WEATHER_SEA_STATE, normalizeWeatherScene } from './weather-config.js';
import { drawLandscape, getActiveLandscape, hasForegroundReeds } from './landscapes.js';

export const BAYER_4X4 = [
    [0,  8,  2,  10],
    [12, 4,  14, 6],
    [3,  11, 1,  9],
    [15, 7,  13, 5]
].map(row => row.map(v => (v / 16) - 0.5));

export const SCENE_PALETTES = {
    clear:  [[76, 62, 54], [158, 118, 86], [228, 194, 146], [255, 246, 214]],
    cloudy: [[32, 44, 56], [76, 98, 112], [148, 172, 178], [232, 238, 232]],
    fog:    [[38, 48, 54], [88, 106, 108], [162, 178, 172], [236, 240, 232]],
    rain:   [[24, 34, 40], [56, 74, 82], [116, 136, 140], [216, 226, 222]],
    storm:  [[16, 22, 28], [44, 56, 66], [104, 120, 128], [228, 236, 234]],
    snow:   [[32, 52, 70], [88, 126, 152], [176, 214, 232], [244, 250, 255]]
};

export function getTimePalette(scene, hour) {
    const base = SCENE_PALETTES[scene] || SCENE_PALETTES.rain;
    if (hour >= 6 && hour < 17) return base;
    if (hour >= 17 && hour < 19.5) return [[28, 22, 42], [96, 52, 68], [192, 118, 92], [248, 214, 158]];
    if (hour >= 4.5 && hour < 6) return [[26, 32, 54], [84, 88, 126], [176, 154, 178], [244, 222, 206]];
    return [[18, 26, 42], [34, 48, 72], [72, 94, 124], [196, 214, 232]];
}

let sceneBufferCanvas = null;

export function drawPixelScene(tick = 0, sceneEnv) {
    const canvas = document.getElementById('pixel-scene');
    if (!canvas || !sceneEnv) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const w = canvas.width;
    const h = canvas.height;
    const scene = normalizeWeatherScene(document.body.dataset.weather || 'rain');

    if (!sceneBufferCanvas) sceneBufferCanvas = document.createElement('canvas');
    if (sceneBufferCanvas.width !== w || sceneBufferCanvas.height !== h) {
        sceneBufferCanvas.width = w;
        sceneBufferCanvas.height = h;
    }
    const bctx = sceneBufferCanvas.getContext('2d', { willReadFrequently: true });

    const now = new Date();
    const dbg = window.cadmiumDebug || {};
    const hour = typeof dbg.hour === 'number' ? dbg.hour : (now.getHours() + now.getMinutes() / 60);
    const isNight = hour < 5.5 || hour >= 19.5;
    const isDuskOrDawn = (hour >= 4.5 && hour < 6.5) || (hour >= 17 && hour < 19.5);
    const isClearDay = (scene === 'clear' || scene === 'sunny') && !isNight && !isDuskOrDawn;

    const paletteLookupScene =
        scene === 'sunny' ? 'clear' :
        scene === 'partly_cloudy' || scene === 'overcast' ? 'cloudy' :
        scene === 'mist' || scene === 'haze' || scene === 'smoke' ? 'fog' :
        scene === 'drizzle' || scene === 'showers' || scene === 'heavy_rain' || scene === 'freezing_rain' ? 'rain' :
        scene === 'heavy_snow' || scene === 'sleet' || scene === 'blizzard' ? 'snow' :
        scene === 'thunderstorm' || scene === 'squall' || scene === 'hail' ? 'storm' :
        scene === 'dust' || scene === 'sand' ? 'cloudy' :
        scene;
    const palette = getTimePalette(paletteLookupScene, hour);

    const tidePhase = (now.getTime() / (12.42 * 3600 * 1000)) * Math.PI * 2;
    const tideNorm = typeof dbg.tide === 'number'
        ? Math.max(-1, Math.min(1, dbg.tide))
        : (sceneEnv.hasMarineData ? Math.max(-1, Math.min(1, sceneEnv.seaLevel / 1.5)) : Math.sin(tidePhase));
    const tideFlow = sceneEnv.hasMarineData ? Math.min(1, Math.abs(sceneEnv.waveHeight) * 0.6) : Math.abs(Math.cos(tidePhase));

    const baseShoreY = Math.round(h * 0.62);
    const horizonY = Math.max(24, Math.min(h - 24, Math.round(baseShoreY - tideNorm * 6)));

    const windRad = ((sceneEnv.windDir - 180) * Math.PI) / 180;
    const windSpeedNorm = sceneEnv.windSpeed < 3 ? 0 : Math.min(4, sceneEnv.windSpeed / 10);
    const windX = Math.sin(windRad) * windSpeedNorm;
    const sway = Math.round(Math.sin(tick * (0.25 + sceneEnv.windSpeed * 0.015)) * Math.min(3, 0.5 + sceneEnv.windSpeed / 15));

    const isObscured = ['fog', 'mist', 'haze', 'smoke', 'dust', 'sand', 'blizzard'].includes(scene);
    const isStormy = ['storm', 'thunderstorm', 'squall', 'hail'].includes(scene);
    const isWet = ['rain', 'heavy_rain', 'showers', 'drizzle', 'freezing_rain', 'sleet', 'storm', 'thunderstorm', 'squall'].includes(scene);
    const isFrozen = ['snow', 'heavy_snow', 'blizzard', 'sleet', 'freezing_rain', 'hail'].includes(scene);

    const skyBands = isDuskOrDawn
        ? ['#2b2638', '#593b4d', '#9c5b59', '#d48d6a', '#f0c48d']
        : isClearDay
            ? ['#1e6bb8', '#3388d6', '#56a8ea', '#82c5f5', '#bfe2fb']
            : (scene === 'dust' || scene === 'sand')
                ? ['#5c4734', '#856749', '#ad8860', '#c9a679', '#dec39a']
                : ['#242424', '#464646', '#727272', '#a8a8a8', '#d4d4d4'];
    skyBands.forEach((col, i) => {
        const y0 = Math.round((i / skyBands.length) * horizonY);
        const y1 = Math.round(((i + 1) / skyBands.length) * horizonY);
        bctx.fillStyle = col;
        bctx.fillRect(0, y0, w, y1 - y0);
    });

    if (isNight && !isObscured && !isStormy && scene !== 'overcast' && scene !== 'heavy_rain' && scene !== 'heavy_snow') {
        bctx.fillStyle = '#ffffff';
        for (let i = 0; i < 18; i++) {
            const sx = (i * 37 + 11) % w;
            const sy = (i * 19 + 5) % Math.max(10, horizonY - 12);
            if ((tick + i) % 9 !== 0) bctx.fillRect(sx, sy, 1, 1);
        }
    }

    const cycleProgress = isNight ? (((hour >= 19.5 ? hour - 19.5 : hour + 4.5)) / 10) : ((hour - 5.5) / 14);
    const clampedP = Math.max(0, Math.min(1, cycleProgress));
    const orbX = Math.round(w * (0.12 + clampedP * 0.76));
    const orbY = Math.round(horizonY - 8 - Math.sin(clampedP * Math.PI) * (h * 0.34));

    if (!isStormy && scene !== 'blizzard') {
        bctx.save();
        if (isObscured) bctx.globalAlpha = scene === 'fog' ? 0.45 : 0.25;
        else if (scene === 'overcast' || scene === 'heavy_rain' || scene === 'heavy_snow') bctx.globalAlpha = 0.2;
        else if (scene === 'cloudy' || scene === 'partly_cloudy') bctx.globalAlpha = 0.85;
        bctx.fillStyle = isClearDay ? '#ffe47a' : (scene === 'dust' || scene === 'sand' ? '#f2cf8d' : '#f6f2e8');
        bctx.beginPath();
        bctx.arc(orbX, orbY, isNight ? 9 : 11, 0, Math.PI * 2);
        bctx.fill();
        if (isNight) {
            bctx.fillStyle = skyBands[1];
            bctx.beginPath();
            bctx.arc(orbX + 4, orbY - 2, 8, 0, Math.PI * 2);
            bctx.fill();
        }
        bctx.restore();
    }

    const cloudCount = scene === 'clear' || scene === 'sunny' ? 2 : scene === 'partly_cloudy' ? 3 : scene === 'cloudy' ? 5 : 7;
    bctx.fillStyle = isClearDay ? '#f7fbff' : (isStormy || scene === 'overcast' ? '#7d858c' : '#d8d8d8');
    for (let c = 0; c < cloudCount; c++) {
        const cx = ((c * 38 + tick * windX * 0.9) % (w + 44) + (w + 44)) % (w + 44) - 22;
        const cy = 10 + (c % 3) * 11;
        bctx.fillRect(Math.round(cx), cy, 26, 6);
        bctx.fillRect(Math.round(cx) + 4, cy - 3, 16, 4);
    }

    const cabX = Math.round(w * 0.65);
    const cabY = baseShoreY - 14;
    const showWindows = isNight || isDuskOrDawn || isStormy || scene === 'overcast';
    const landscape = dbg.landscape || getActiveLandscape();

    drawLandscape(bctx, landscape, { w, h, horizonY, baseShoreY, isClearDay, showWindows, sway, tick });

    if (landscape !== 'ocean' && horizonY > baseShoreY) {
        bctx.fillStyle = '#252b30';
        bctx.fillRect(0, baseShoreY, w, horizonY - baseShoreY);
    }

    if (landscape !== 'ocean') {
        const seaState = WEATHER_SEA_STATE[scene] || WEATHER_SEA_STATE.rain;
        const windCalmFactor = Math.max(0, Math.min(1, sceneEnv.windSpeed / 30));
        const turbulence = Math.max(0.05, Math.min(1.5, seaState.severity * 0.65 + windCalmFactor * 0.55 + tideFlow * 0.25));

        const waterH = h - horizonY;
        const rippleSpeed = (0.14 + turbulence * 0.95) * seaState.speedScale;
        const rippleAmp = (0.35 + turbulence * 2.8 + Math.min(2.2, sceneEnv.waveHeight * 1.1)) * seaState.ampScale;
        const scanStep = seaState.step;

        bctx.fillStyle = isClearDay ? '#124678' : '#1b242d';
        bctx.fillRect(0, horizonY, w, waterH);

        for (let y = 0; y < waterH; y += scanStep) {
            const depthT = waterH > 1 ? y / waterH : 0;
            const srcY = Math.max(0, Math.min(horizonY - 1, horizonY - 1 - Math.floor(y * (0.78 - turbulence * 0.18))));
            const primaryWave = Math.sin(y * (0.28 + turbulence * 0.45) + tick * rippleSpeed);
            const crossChop = Math.cos(y * (0.65 + turbulence * 0.7) - tick * rippleSpeed * 1.35) * turbulence;
            const waveOffset = Math.round((primaryWave + crossChop * 0.55) * rippleAmp);

            bctx.save();
            bctx.globalAlpha = Math.max(0.10, (0.34 - depthT * 0.20) * (1 - turbulence * 0.35));
            bctx.drawImage(sceneBufferCanvas, 0, srcY, w, scanStep, waveOffset, horizonY + y, w, scanStep);
            bctx.restore();

            const troughAlpha = isObscured ? (0.04 + depthT * 0.14) : (0.10 + turbulence * 0.24) + depthT * (0.20 + turbulence * 0.22);
            bctx.fillStyle = y < 3 && turbulence < 0.65 ? 'rgba(215, 238, 250, 0.22)' : `rgba(8, 14, 22, ${Math.min(0.72, troughAlpha)})`;
            bctx.fillRect(0, horizonY + y, w, 1);
        }

        const waterGrad = bctx.createLinearGradient(0, horizonY, 0, h);
if (isClearDay) {
    waterGrad.addColorStop(0, 'rgba(18, 72, 122, 0.32)');
    waterGrad.addColorStop(1, 'rgba(9, 36, 68, 0.56)');
} else {
    waterGrad.addColorStop(0, 'rgba(36, 52, 74, 0.24)');
    waterGrad.addColorStop(1, 'rgba(18, 28, 42, 0.42)');
}
bctx.fillStyle = waterGrad;
bctx.fillRect(0, horizonY, w, waterH);
    }

    if (hasForegroundReeds(landscape)) {
        for (let x = 2; x < w; x += 5) {
            if ((x * 7) % 11 < 4) {
                const reedH = 6 + ((x * 3) % 9);
                bctx.fillStyle = isClearDay ? '#1d3b29' : '#1e1e1e';
                bctx.fillRect(x, h - reedH, 2, reedH);
                bctx.fillRect(x + sway, h - reedH - 2, 2, 3);
            }
        }
    }

    const img = bctx.getImageData(0, 0, w, h);
    const d = img.data;
    for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
            const i = (y * w + x) * 4;
            const bayer = BAYER_4X4[y & 3][x & 3];
            if (isClearDay) {
                const step = 48;
                const ditherAmt = y >= horizonY ? 12 : 22;
                d[i]     = Math.max(0, Math.min(255, Math.round((d[i]     + bayer * ditherAmt) / step) * step));
                d[i + 1] = Math.max(0, Math.min(255, Math.round((d[i + 1] + bayer * ditherAmt) / step) * step));
                d[i + 2] = Math.max(0, Math.min(255, Math.round((d[i + 2] + bayer * ditherAmt) / step) * step));
                d[i + 3] = 255;
            } else {
                const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
                const shifted = Math.max(0, Math.min(255, lum + bayer * 30));
                const idx = Math.min(palette.length - 1, Math.floor((shifted / 256) * palette.length));
                const [r, g, b] = palette[idx];
                d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = 255;
            }
        }
    }
    ctx.putImageData(img, 0, 0);

    if (isObscured && scene !== 'blizzard') {
        const tint = scene === 'smoke' ? '95, 92, 90' : (scene === 'dust' || scene === 'sand' ? '210, 175, 125' : '220, 232, 230');
        const layers = scene === 'fog' || scene === 'dust' || scene === 'sand' ? 5 : 3;
        for (let i = 0; i < layers; i++) {
            const bandY = Math.round(horizonY - 22 + i * 10);
            const driftX = Math.round(((tick * (0.6 + i * 0.25) + i * 47) % (w + 60)) - 30);
            const alpha = (scene === 'fog' ? 0.22 : 0.16) + (i % 2) * 0.08;
            ctx.fillStyle = `rgba(${tint}, ${alpha})`;
            ctx.fillRect(0, bandY, w, 7);
            ctx.fillStyle = `rgba(${tint}, ${alpha * 0.8})`;
            ctx.fillRect(driftX, bandY - 3, 54, 4);
        }
    }

    const aqi = Math.max(0, Math.min(500, Number(sceneEnv.aqi) || 0));
    const smokeNorm = aqi <= 50 ? 0 : Math.min(1, (aqi - 50) / 350); // 0 at Good, 1 at 400+

    if (smokeNorm > 0 && landscape !== 'ocean') {
        // Subtle overall atmospheric smog wash (warmer brownish-grey at high AQI)
        const tint = aqi >= 250 ? '118, 106, 92' : '155, 152, 146';
        ctx.fillStyle = `rgba(${tint}, ${(smokeNorm * 0.28).toFixed(3)})`;
        ctx.fillRect(0, 0, w, horizonY);

        // Drifting horizontal smoke plumes across the skyline & water
        const plumeCount = 2 + Math.round(smokeNorm * 7);
        const dir = Math.sign(windX) || 1;
        const speed = 0.35 + Math.abs(windX) * 0.35;

        for (let i = 0; i < plumeCount; i++) {
            const bandY = Math.round(horizonY - 26 + ((i * 9) % 34));
            const plumeW = 24 + Math.round(smokeNorm * 34) + ((i * 11) % 18);
            const plumeH = 3 + (i % 2) + (smokeNorm > 0.6 ? 1 : 0);
            const rawX = (i * 43 + tick * dir * (speed + (i % 3) * 0.12)) % (w + plumeW);
            const px = Math.round(((rawX + w + plumeW) % (w + plumeW)) - plumeW);
            const alpha = (0.08 + smokeNorm * 0.22) * (i % 2 === 0 ? 1 : 0.7);

            ctx.fillStyle = `rgba(${tint}, ${alpha.toFixed(3)})`;
            ctx.fillRect(px, bandY, plumeW, plumeH);
            // Tapered pixel wisp above the main band
            ctx.fillRect(px + Math.round(plumeW * 0.2), bandY - 1, Math.round(plumeW * 0.6), 1);
        }
    }

    if (showWindows && landscape !== 'ocean') {
        if (landscape === 'mountains') {
            ctx.fillStyle = '#ffd36b';
            ctx.fillRect(cabX + 5, cabY + 5, 4, 4);
            ctx.fillRect(cabX + 13, cabY + 5, 4, 4);
        } else if (landscape === 'forest') {
            const towerX = Math.round(w * 0.64);
            const deckY = (horizonY - 2) - 12;
            ctx.fillStyle = '#ffd36b';
            ctx.fillRect(towerX + 3, deckY - 7, 4, 4);
            ctx.fillRect(towerX + 11, deckY - 7, 4, 4);
        }

        ctx.fillStyle = 'rgba(255, 211, 107, 0.35)';
        for (let y = horizonY + 2; y < Math.min(h, horizonY + 26); y += 3) {
            if (landscape === 'mountains') {
                const gx = cabX + 4 + Math.round(Math.sin(y * 0.6 + tick * 0.8) * 3);
                ctx.fillRect(gx, y, Math.max(3, 14 - Math.floor((y - horizonY) * 0.35)), 1);
            } else if (landscape === 'forest') {
                const towerX = Math.round(w * 0.64) + 5;
                const gx = towerX + Math.round(Math.sin(y * 0.6 + tick * 0.8) * 2);
                ctx.fillRect(gx, y, Math.max(2, 10 - Math.floor((y - horizonY) * 0.3)), 1);
            } else if (landscape === 'city') {
               for (let lx = 8; lx < w - 4; lx += 18) {
        const fade = Math.max(0, 1 - (y - horizonY) / 22);
        if (fade <= 0) continue;
        const gx = lx + Math.round(Math.sin(y * 0.7 + tick * 0.6 + lx) * 1.5);
        ctx.fillStyle = `rgba(255, 211, 107, ${(0.32 * fade).toFixed(2)})`;
        ctx.fillRect(gx, y, 2, 1);
    }
            }
        }
    }

    if (isWet) {
        const isHeavy = scene === 'heavy_rain' || isStormy;
        const count = scene === 'drizzle' ? 18 : isHeavy ? 64 : 36;
        const dir = Math.sign(windX + (scene === 'squall' ? 2 : 0)) || 0;
        const windTilt = Math.min(2, Math.abs(Math.round((windX + (scene === 'squall' ? 2.5 : 0)) * 0.6)));

        for (let i = 0; i < count; i++) {
            const far = i % 3 === 0;
            const speed = far ? 6 : (scene === 'drizzle' ? 7 : isHeavy ? 11 : 9);
            const dropLen = far ? 3 : (scene === 'drizzle' ? 3 : isHeavy ? 6 : 5);
            const rx = Math.floor(((i * 37 + tick * (dir * (far ? 1 : 2) + 1)) % w + w) % w);
            const ry = Math.floor(((i * 23 + tick * speed) % h + h) % h);

            ctx.fillStyle = scene === 'freezing_rain'
                ? (far ? 'rgba(185, 228, 255, 0.28)' : 'rgba(205, 240, 255, 0.52)')
                : (far ? 'rgba(215, 232, 245, 0.24)' : 'rgba(225, 240, 250, 0.48)');

            for (let s = 0; s < dropLen; s++) {
                const dx = Math.round((s * dir * windTilt) / Math.max(1, dropLen - 1));
                ctx.fillRect(rx + dx, ry + s, 1, 1);
            }

            if (!far && ry >= horizonY && ry < h - 3 && (i + tick) % 5 === 0) {
                ctx.fillStyle = 'rgba(230, 242, 250, 0.32)';
                ctx.fillRect(rx - 1, ry + dropLen, 1, 1);
                ctx.fillRect(rx + 1, ry + dropLen, 1, 1);
            }
        }
    }

    if (isFrozen && scene !== 'freezing_rain') {
        const isHail = scene === 'hail' || scene === 'sleet';
        const count = scene === 'blizzard' ? 75 : scene === 'heavy_snow' ? 48 : 26;
        ctx.fillStyle = isHail ? 'rgba(215, 242, 255, 0.92)' : 'rgba(244, 250, 255, 0.85)';
        const drift = Math.max(1.5, windX * 2.4 + (scene === 'blizzard' ? 6 : 0));
        for (let i = 0; i < count; i++) {
            const rx = ((i * 29 + tick * drift) % w + w) % w;
            const ry = (i * 19 + tick * (isHail ? 11 : 4)) % h;
            ctx.fillRect(rx, ry, isHail ? 2 : 3, isHail ? 4 : 2);
        }
    }

    if (scene === 'dust' || scene === 'sand') {
        ctx.fillStyle = 'rgba(219, 178, 118, 0.45)';
        for (let i = 0; i < 36; i++) {
            const rx = ((i * 31 + tick * (7 + windX * 2)) % w + w) % w;
            const ry = (i * 13 + Math.round(Math.sin(tick * 0.4 + i) * 3)) % h;
            ctx.fillRect(rx, ry, 6, 2);
        }
    }

    if (isStormy && (tick % 47 === 0 || tick % 47 === 1)) {
        const strikeSeed = Math.floor(tick / 47);
        const boltX = Math.round(w * (0.20 + ((strikeSeed * 37) % 60) / 100));
        const boltTopY = 8 + ((strikeSeed * 7) % 10);
        const boltBottomY = Math.min(horizonY - 12, boltTopY + 18);

        const glow = ctx.createRadialGradient(boltX, boltTopY + 8, 2, boltX, boltTopY + 8, 24);
        glow.addColorStop(0, 'rgba(255, 235, 130, 0.36)');
        glow.addColorStop(0.5, 'rgba(255, 210, 80, 0.14)');
        glow.addColorStop(1, 'rgba(255, 210, 80, 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(Math.max(0, boltX - 24), Math.max(0, boltTopY - 12), 48, 44);

        const nodes = [
            [boltX, boltTopY],
            [boltX - 2, boltTopY + 4],
            [boltX + 1, boltTopY + 8],
            [boltX - 3, boltTopY + 13],
            [boltX - 1, boltBottomY]
        ];
        const drawBoltPath = (color, offsetX = 0) => {
            ctx.fillStyle = color;
            for (let n = 0; n < nodes.length - 1; n++) {
                const [x0, y0] = nodes[n];
                const [x1, y1] = nodes[n + 1];
                const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
                for (let k = 0; k <= steps; k++) {
                    const px = Math.round(x0 + ((x1 - x0) * k) / steps) + offsetX;
                    const py = Math.round(y0 + ((y1 - y0) * k) / steps);
                    ctx.fillRect(px, py, 1, 1);
                }
            }
            ctx.fillRect(nodes[2][0] + 1 + offsetX, nodes[2][1] + 1, 1, 1);
            ctx.fillRect(nodes[2][0] + 2 + offsetX, nodes[2][1] + 2, 1, 1);
            ctx.fillRect(nodes[2][0] + 3 + offsetX, nodes[2][1] + 4, 1, 1);
        };

        drawBoltPath('rgba(255, 200, 60, 0.55)', 1);
        drawBoltPath(tick % 47 === 0 ? '#fff08a' : 'rgba(255, 224, 92, 0.85)', 0);

        ctx.fillStyle = 'rgba(255, 224, 110, 0.20)';
        for (let y = horizonY + 2; y < Math.min(h, horizonY + 12); y += 3) {
            const gx = boltX + Math.round(Math.sin(y * 0.7 + tick) * 2);
            ctx.fillRect(gx - 2, y, 4, 1);
        }
    }
}