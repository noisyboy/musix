export const WEATHER_SCENES = [
    { name: 'clear',         codes: [0] },
    { name: 'partly_cloudy', codes: [1, 2] },
    { name: 'overcast',      codes: [3] },
    { name: 'fog',           codes: [45, 48] },
    { name: 'drizzle',       codes: [51, 53, 55] },
    { name: 'freezing_rain', codes: [56, 57, 66, 67] },
    { name: 'rain',          codes: [61] },
    { name: 'heavy_rain',    codes: [63, 65] },
    { name: 'showers',       codes: [80, 81, 82] },
    { name: 'snow',          codes: [71, 77, 85, 86] },
    { name: 'heavy_snow',    codes: [73, 75] },
    { name: 'thunderstorm',  codes: [95] },
    { name: 'hail',          codes: [96, 99] },
    { name: 'sunny',         codes: [] },
    { name: 'cloudy',        codes: [] },
    { name: 'mist',          codes: [] },
    { name: 'haze',          codes: [] },
    { name: 'smoke',         codes: [] },
    { name: 'dust',          codes: [] },
    { name: 'sand',          codes: [] },
    { name: 'sleet',         codes: [] },
    { name: 'blizzard',      codes: [] },
    { name: 'storm',         codes: [] },
    { name: 'squall',        codes: [] }
];

export const WEATHER_ACCENTS = {
    clear:         ['56, 152, 224', '255, 228, 128'],
    sunny:         ['56, 152, 224', '255, 228, 128'],
    partly_cloudy: ['118, 166, 198', '234, 240, 232'],
    cloudy:        ['142, 168, 180', '224, 234, 236'],
    overcast:      ['108, 126, 138', '198, 210, 214'],
    fog:           ['170, 184, 178', '226, 234, 226'],
    mist:          ['164, 182, 180', '222, 232, 228'],
    haze:          ['178, 176, 162', '230, 224, 206'],
    smoke:         ['124, 120, 118', '198, 194, 188'],
    dust:          ['186, 146, 98',  '238, 210, 162'],
    sand:          ['196, 156, 102', '244, 218, 168'],
    drizzle:       ['104, 142, 162', '208, 228, 234'],
    freezing_rain: ['118, 180, 212', '222, 244, 255'],
    rain:          ['96, 132, 148',  '210, 224, 228'],
    heavy_rain:    ['76, 110, 128',  '192, 214, 224'],
    showers:       ['88, 136, 160',  '206, 228, 238'],
    sleet:         ['124, 168, 196', '220, 238, 248'],
    snow:          ['150, 204, 232', '236, 248, 255'],
    heavy_snow:    ['134, 186, 220', '232, 246, 255'],
    blizzard:      ['120, 164, 198', '228, 242, 255'],
    hail:          ['112, 162, 196', '216, 240, 255'],
    thunderstorm:  ['92, 138, 214',  '255, 224, 102'],
    storm:         ['86, 130, 206',  '255, 216, 96'],
    squall:        ['78, 118, 178',  '218, 234, 252']
};

export const WEATHER_BACKGROUNDS = {
    clear: [
        'https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=2200&q=88',
        'https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=2200&q=88'
    ],
    cloudy: [
        'https://images.unsplash.com/photo-1534088568595-a066f410bcda?auto=format&fit=crop&w=2200&q=88',
        'https://images.unsplash.com/photo-1534274988757-a28bf1a57c17?auto=format&fit=crop&w=2200&q=88'
    ],
    fog: [
        'https://images.unsplash.com/photo-1487621167305-5d248087c724?auto=format&fit=crop&w=2200&q=88',
        'https://images.unsplash.com/photo-1516912481808-3406841bd33c?auto=format&fit=crop&w=2200&q=88'
    ],
    rain: [
        'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=2200&q=88',
        'https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?auto=format&fit=crop&w=2200&q=88'
    ],
    snow: [
        'https://images.unsplash.com/photo-1517299321609-52687d1bc55a?auto=format&fit=crop&w=2200&q=88',
        'https://images.unsplash.com/photo-1483664852095-d6cc6870702d?auto=format&fit=crop&w=2200&q=88'
    ],
    storm: [
        'https://images.unsplash.com/photo-1461511669078-d46bf351cd6e?auto=format&fit=crop&w=2200&q=88',
        'https://images.unsplash.com/photo-1605727216801-e27ce1d0cc28?auto=format&fit=crop&w=2200&q=88'
    ]
};

export const WEATHER_BG_GROUPS = {
    sunny: 'clear',
    partly_cloudy: 'cloudy',
    overcast: 'cloudy',
    mist: 'fog',
    haze: 'fog',
    smoke: 'fog',
    dust: 'fog',
    sand: 'fog',
    drizzle: 'rain',
    freezing_rain: 'rain',
    heavy_rain: 'rain',
    showers: 'rain',
    sleet: 'snow',
    heavy_snow: 'snow',
    blizzard: 'snow',
    thunderstorm: 'storm',
    squall: 'storm',
    hail: 'storm'
};

export const WEATHER_SCRIMS = {
    clear:         'linear-gradient(180deg, rgba(24, 64, 96, 0.56), rgba(14, 28, 42, 0.78))',
    sunny:         'linear-gradient(180deg, rgba(24, 64, 96, 0.56), rgba(14, 28, 42, 0.78))',
    partly_cloudy: 'linear-gradient(180deg, rgba(32, 52, 68, 0.68), rgba(16, 24, 32, 0.84))',
    cloudy:        'linear-gradient(180deg, rgba(34, 45, 56, 0.74), rgba(16, 22, 28, 0.86))',
    overcast:      'linear-gradient(180deg, rgba(36, 42, 48, 0.80), rgba(16, 20, 24, 0.90))',
    fog:           'linear-gradient(180deg, rgba(42, 52, 56, 0.76), rgba(18, 24, 28, 0.88))',
    mist:          'linear-gradient(180deg, rgba(40, 50, 54, 0.74), rgba(18, 24, 28, 0.86))',
    haze:          'linear-gradient(180deg, rgba(54, 52, 46, 0.74), rgba(24, 22, 20, 0.86))',
    smoke:         'linear-gradient(180deg, rgba(38, 36, 36, 0.82), rgba(18, 16, 16, 0.92))',
    dust:          'linear-gradient(180deg, rgba(64, 48, 32, 0.74), rgba(28, 20, 14, 0.88))',
    sand:          'linear-gradient(180deg, rgba(70, 52, 34, 0.74), rgba(30, 22, 14, 0.88))',
    drizzle:       'linear-gradient(180deg, rgba(24, 36, 44, 0.74), rgba(12, 18, 22, 0.88))',
    freezing_rain: 'linear-gradient(180deg, rgba(22, 40, 56, 0.78), rgba(12, 20, 28, 0.90))',
    rain:          'linear-gradient(180deg, rgba(20, 30, 36, 0.78), rgba(10, 16, 20, 0.90))',
    heavy_rain:    'linear-gradient(180deg, rgba(16, 24, 32, 0.82), rgba(8, 12, 18, 0.92))',
    showers:       'linear-gradient(180deg, rgba(20, 32, 40, 0.78), rgba(10, 16, 22, 0.90))',
    sleet:         'linear-gradient(180deg, rgba(26, 40, 52, 0.78), rgba(12, 20, 26, 0.90))',
    snow:          'linear-gradient(180deg, rgba(32, 54, 72, 0.68), rgba(16, 26, 36, 0.84))',
    heavy_snow:    'linear-gradient(180deg, rgba(28, 48, 66, 0.72), rgba(14, 24, 34, 0.86))',
    blizzard:      'linear-gradient(180deg, rgba(26, 42, 58, 0.78), rgba(12, 20, 28, 0.90))',
    hail:          'linear-gradient(180deg, rgba(20, 32, 46, 0.82), rgba(10, 16, 24, 0.92))',
    thunderstorm:  'linear-gradient(180deg, rgba(14, 20, 28, 0.84), rgba(8, 12, 18, 0.94))',
    storm:         'linear-gradient(180deg, rgba(14, 20, 28, 0.82), rgba(8, 12, 18, 0.92))',
    squall:        'linear-gradient(180deg, rgba(14, 22, 32, 0.84), rgba(8, 12, 18, 0.94))'
};

export const WEATHER_SEA_STATE = {
    clear:         { severity: 0.20, ampScale: 0.55, speedScale: 0.45, step: 2 },
    sunny:         { severity: 0.20, ampScale: 0.55, speedScale: 0.45, step: 2 },
    partly_cloudy: { severity: 0.34, ampScale: 0.72, speedScale: 0.58, step: 2 },
    cloudy:        { severity: 0.42, ampScale: 0.85, speedScale: 0.70, step: 2 },
    overcast:      { severity: 0.48, ampScale: 0.92, speedScale: 0.76, step: 2 },
    fog:           { severity: 0.12, ampScale: 0.35, speedScale: 0.30, step: 2 },
    mist:          { severity: 0.15, ampScale: 0.40, speedScale: 0.35, step: 2 },
    haze:          { severity: 0.18, ampScale: 0.45, speedScale: 0.40, step: 2 },
    smoke:         { severity: 0.22, ampScale: 0.50, speedScale: 0.42, step: 2 },
    dust:          { severity: 0.58, ampScale: 1.05, speedScale: 0.95, step: 2 },
    sand:          { severity: 0.62, ampScale: 1.12, speedScale: 1.00, step: 2 },
    drizzle:       { severity: 0.46, ampScale: 0.78, speedScale: 0.72, step: 2 },
    freezing_rain: { severity: 0.72, ampScale: 1.15, speedScale: 1.05, step: 2 },
    rain:          { severity: 0.75, ampScale: 1.25, speedScale: 1.15, step: 2 },
    heavy_rain:    { severity: 0.90, ampScale: 1.50, speedScale: 1.38, step: 1 },
    showers:       { severity: 0.78, ampScale: 1.28, speedScale: 1.18, step: 2 },
    sleet:         { severity: 0.66, ampScale: 1.10, speedScale: 0.98, step: 2 },
    snow:          { severity: 0.50, ampScale: 0.90, speedScale: 0.75, step: 2 },
    heavy_snow:    { severity: 0.68, ampScale: 1.18, speedScale: 0.95, step: 2 },
    blizzard:      { severity: 0.96, ampScale: 1.65, speedScale: 1.55, step: 1 },
    hail:          { severity: 0.88, ampScale: 1.45, speedScale: 1.35, step: 1 },
    thunderstorm:  { severity: 0.98, ampScale: 1.70, speedScale: 1.60, step: 1 },
    storm:         { severity: 1.00, ampScale: 1.75, speedScale: 1.65, step: 1 },
    squall:        { severity: 1.00, ampScale: 1.85, speedScale: 1.75, step: 1 }
};

export function normalizeWeatherScene(rawScene = '') {
    const key = String(rawScene || 'rain').toLowerCase().trim().replace(/[\s-]+/g, '_');
    if (WEATHER_SEA_STATE[key]) return key;
    if (key.includes('thunder') || key.includes('lightning')) return 'thunderstorm';
    if (key.includes('squall') || key.includes('gale')) return 'squall';
    if (key.includes('storm')) return 'storm';
    if (key.includes('blizzard')) return 'blizzard';
    if (key.includes('hail') || key.includes('graupel')) return 'hail';
    if (key.includes('sleet') || key.includes('ice_pellet')) return 'sleet';
    if (key.includes('freezing') && key.includes('rain')) return 'freezing_rain';
    if (key.includes('heavy') && key.includes('snow')) return 'heavy_snow';
    if (key.includes('snow') || key.includes('flurr')) return 'snow';
    if (key.includes('drizzle')) return 'drizzle';
    if (key.includes('heavy') && key.includes('rain')) return 'heavy_rain';
    if (key.includes('shower')) return 'showers';
    if (key.includes('rain')) return 'rain';
    if (key.includes('sand')) return 'sand';
    if (key.includes('dust')) return 'dust';
    if (key.includes('smoke') || key.includes('ash')) return 'smoke';
    if (key.includes('haze')) return 'haze';
    if (key.includes('mist')) return 'mist';
    if (key.includes('fog')) return 'fog';
    if (key.includes('overcast')) return 'overcast';
    if (key.includes('partly') || key.includes('scattered')) return 'partly_cloudy';
    if (key.includes('cloud')) return 'cloudy';
    if (key.includes('sun') || key.includes('clear') || key.includes('fair')) return 'clear';
    return 'rain';
}

export function mapWmoCodeToScene(code) {
    if (code === 0) return 'clear';
    if (code === 1 || code === 2) return 'partly_cloudy';
    if (code === 3) return 'overcast';
    if (code === 45 || code === 48) return 'fog';
    if (code >= 51 && code <= 55) return 'drizzle';
    if (code === 56 || code === 57) return 'freezing_rain';
    if (code === 61) return 'rain';
    if (code === 63 || code === 65) return 'heavy_rain';
    if (code === 66 || code === 67) return 'freezing_rain';
    if (code === 71 || code === 77) return 'snow';
    if (code === 73 || code === 75) return 'heavy_snow';
    if (code >= 80 && code <= 82) return 'showers';
    if (code === 85 || code === 86) return 'snow';
    if (code === 95) return 'thunderstorm';
    if (code === 96 || code === 99) return 'hail';
    return 'cloudy';
}

export function deriveSceneFromTelemetry(current = {}) {
    const base = mapWmoCodeToScene(current.weather_code);
    const wind = current.wind_speed_10m ?? 0;

    if ((base === 'snow' || base === 'heavy_snow') && wind >= 45) return 'blizzard';
    if ((base === 'rain' || base === 'heavy_rain' || base === 'showers' || base === 'thunderstorm') && wind >= 50) return 'squall';

    if ((base === 'clear' || base === 'partly_cloudy') && typeof current.visibility === 'number') {
        if (current.visibility < 1000) return 'fog';
        if (current.visibility < 3000) return 'mist';
        if (current.visibility < 6000) return 'haze';
    }

    return base;
}

export function getWeatherScene(weatherCode) {
    return mapWmoCodeToScene(weatherCode);
}