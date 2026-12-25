// --- MUSIC & PLAYER UI MODULE ---
const MUSIC_DB = {
    default: 'PLJkOl8HwYL9E',
    hiphop_classics: 'PLxA687tYuMWgEVasBziZoZ1Bk7JLnu-Rf',
    violin_classics: 'PLTu5Y9SG5tGys9gUErycyqW9sD77qkfkv',
    lofi_chill: 'PLOzDu-MXXLliO9fBNZOQTBDddoA3FzZUo'
};

const LYRICS_OFFSET = 0.2;
const TIMELINE_BAR_COUNT = 20;
const FALLBACK_BAR_PEAKS = [25, 32, 28, 35, 22, 45, 72, 60, 78, 92, 95, 84, 62, 54, 58, 48, 44, 38, 34, 30];

const PLAYHEAD_SPRITES = {
    sun: `<svg viewBox="0 0 11 11" aria-hidden="true">
        <rect x="4" y="0" width="3" height="2" fill="currentColor"/>
        <rect x="4" y="9" width="3" height="2" fill="currentColor"/>
        <rect x="0" y="4" width="2" height="3" fill="currentColor"/>
        <rect x="9" y="4" width="2" height="3" fill="currentColor"/>
        <rect x="3" y="3" width="5" height="5" fill="currentColor"/>
    </svg>`,
    drop: `<svg viewBox="0 0 11 11" aria-hidden="true">
        <rect x="5" y="1" width="1" height="2" fill="currentColor"/>
        <rect x="4" y="3" width="3" height="2" fill="currentColor"/>
        <rect x="3" y="5" width="5" height="3" fill="currentColor"/>
        <rect x="4" y="8" width="3" height="2" fill="currentColor"/>
    </svg>`,
    note: `<svg viewBox="0 0 11 11" aria-hidden="true">
        <rect x="4" y="1" width="5" height="2" fill="currentColor"/>
        <rect x="4" y="3" width="2" height="5" fill="currentColor"/>
        <rect x="7" y="3" width="2" height="4" fill="currentColor"/>
        <rect x="2" y="7" width="3" height="3" fill="currentColor"/>
        <rect x="6" y="6" width="3" height="3" fill="currentColor"/>
    </svg>`
};

let player;
let isShuffleOn = false;
let loopMode = 0; // 0 = Off, 1 = Loop Playlist, 2 = Loop Single
let progressInterval;
let currentSource = MUSIC_DB.default;
let lastFetchedTitle = '';
let clockTimer;

let syncedLyrics = [];
let activeLyricIndex = -1;
let lyricsRequestId = 0;
let isSeeking = false;

let activeTimelineSeed = '';
let isTrackPlaying = false;

function updateMediaSession(title, artist, artworkUrl) {
    if (!('mediaSession' in navigator)) return;

    navigator.mediaSession.metadata = new MediaMetadata({
        title: title || 'Cadmium Track',
        artist: artist || 'YouTube Audio',
        album: 'Cadmium Player',
        artwork: [{ src: artworkUrl || 'icon-512.png', sizes: '512x512', type: 'image/png' }]
    });
    navigator.mediaSession.setActionHandler('play', () => togglePlayPause());
    navigator.mediaSession.setActionHandler('pause', () => togglePlayPause());
    navigator.mediaSession.setActionHandler('previoustrack', () => player?.previousVideo?.());
    navigator.mediaSession.setActionHandler('nexttrack', () => player?.nextVideo?.());
}

function getSongName(rawTitle) {
    const title = String(rawTitle || 'Playing Track')
        .replace(/\s+/g, ' ')
        .replace(/^\s*[\[(].*?[\])]\s*/g, '')
        .trim();

    return title
        .replace(/\s*(?:\||-|–|—|•|:)\s*(?:official|music|audio|video|lyrics?|lyric|visualizer|remix|4k|8k|hd|full song|feat\.?|ft\.?).*$/i, '')
        .replace(/\s*\((?:official|music|audio|video|lyrics?|visualizer|remix|4k|8k|hd).*?\)\s*$/i, '')
        .trim() || title;
}

function setArtworkAccent(image) {
    const mainCard = document.getElementById('main-card');
    if (!mainCard) return;

    try {
        const canvas = document.createElement('canvas');
        canvas.width = 1;
        canvas.height = 1;
        const context = canvas.getContext('2d', { willReadFrequently: true });
        context.drawImage(image, 0, 0, 1, 1);
        const [red, green, blue] = context.getImageData(0, 0, 1, 1).data;
        const brightRed = Math.round(red + (255 - red) * 0.42);
        const brightGreen = Math.round(green + (255 - green) * 0.42);
        const brightBlue = Math.round(blue + (255 - blue) * 0.42);
        mainCard.style.setProperty('--art-accent', `${red}, ${green}, ${blue}`);
        mainCard.style.setProperty('--art-accent-bright', `${brightRed}, ${brightGreen}, ${brightBlue}`);
    } catch {
        mainCard.style.setProperty('--art-accent', '145, 173, 205');
        mainCard.style.setProperty('--art-accent-bright', '191, 207, 226');
    }
}

function extractPlaylistId(value) {
    const input = value.trim();
    if (!input) return null;

    try {
        const url = new URL(input);
        const playlistId = url.searchParams.get('list');
        if (playlistId) return playlistId;
    } catch {
        // Raw playlist ID fallback
    }

    return /^[A-Za-z0-9_-]{10,}$/.test(input) ? input : null;
}

function readStorageArray(key) {
    try { return JSON.parse(localStorage.getItem(key) || '[]'); }
    catch { return []; }
}

function saveHiddenPlaylists(playlists) {
    localStorage.setItem('cadmium-hidden-playlists', JSON.stringify(playlists));
}

function renderCustomPlaylists() {
    const container = document.getElementById('custom-playlists');
    if (!container) return;

    container.replaceChildren(...readStorageArray('cadmium-playlists').map(playlist => {
        const row = document.createElement('div');
        row.className = 'playlist-row';

        const button = document.createElement('button');
        button.className = 'playlist-chip playlist-select custom-playlist-chip';
        button.type = 'button';
        button.textContent = playlist.name;
        button.title = `Play ${playlist.name}`;
        button.addEventListener('click', () => switchPlaylist(playlist.id, button));

        const removeButton = document.createElement('button');
        removeButton.className = 'playlist-remove';
        removeButton.type = 'button';
        removeButton.setAttribute('aria-label', `Remove ${playlist.name}`);
        removeButton.title = 'Remove playlist';
        removeButton.textContent = 'x';
        removeButton.addEventListener('click', () => removePlaylist(playlist.id, false));

        row.append(button, removeButton);
        return row;
    }));
}

function removePlaylist(playlistId, isDefault) {
    if (isDefault) {
        const hidden = new Set([...readStorageArray('cadmium-hidden-playlists'), playlistId]);
        saveHiddenPlaylists([...hidden]);
        document.querySelector(`.playlist-row[data-playlist-id="${playlistId}"]`)?.remove();
    } else {
        const saved = readStorageArray('cadmium-playlists').filter(playlist => playlist.id !== playlistId);
        localStorage.setItem('cadmium-playlists', JSON.stringify(saved));
        renderCustomPlaylists();
    }
}

function restoreHiddenDefaults() {
    const hidden = readStorageArray('cadmium-hidden-playlists');
    document.querySelectorAll('#default-playlists .playlist-row').forEach(row => {
        if (hidden.includes(row.dataset.playlistId)) row.remove();
    });
}

export function addCustomPlaylist(event) {
    event.preventDefault();
    const input = document.getElementById('custom-playlist-input');
    const feedback = document.getElementById('playlist-feedback');
    const playlistId = extractPlaylistId(input?.value || '');

    if (!playlistId) {
        if (feedback) feedback.textContent = 'Enter a valid YouTube playlist URL or ID.';
        return false;
    }

    const saved = readStorageArray('cadmium-playlists').filter(playlist => playlist.id !== playlistId);
    const name = `My playlist ${saved.length + 1}`;
    saved.unshift({ id: playlistId, name });
    localStorage.setItem('cadmium-playlists', JSON.stringify(saved.slice(0, 8)));

    renderCustomPlaylists();
    input.value = '';
    if (feedback) feedback.textContent = `${name} added.`;
    return false;
}

function resetCarouselToCenter(smooth = false) {
    const carousel = document.getElementById('carousel');
    if (carousel) {
        carousel.scrollTo({ left: carousel.clientWidth, behavior: smooth ? 'smooth' : 'auto' });
    }
}

function setPlayerVolume(value) {
    const volume = Math.max(0, Math.min(100, Number(value) || 0));
    const slider = document.getElementById('volume-slider');
    const output = document.getElementById('volume-value');
    const fader = document.getElementById('volume-fader');

    if (slider) {
        slider.value = String(volume);
        slider.setAttribute('aria-valuenow', String(volume));
    }
    if (output) output.textContent = `${volume}%`;
    if (fader) fader.style.setProperty('--vol', `${volume}%`);

    localStorage.setItem('cadmium-volume', String(volume));
    player?.setVolume?.(volume);
}

function updateClock() {
    const now = new Date();
    const clock = document.getElementById('live-clock');
    const date = document.getElementById('live-date');

    if (clock) {
        clock.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
        clock.dateTime = now.toISOString();
    }
    if (date) {
        date.textContent = now.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
    }
}

function peaksFromSeed(seed = '') {
    if (!seed) return FALLBACK_BAR_PEAKS;

    let hash = 2166136261;
    for (let i = 0; i < seed.length; i++) {
        hash ^= seed.charCodeAt(i);
        hash = Math.imul(hash, 16777619);
    }

    const peaks = [];
    for (let i = 0; i < TIMELINE_BAR_COUNT; i++) {
        hash ^= i * 374761393;
        hash = Math.imul(hash, 668265263);
        const norm = (hash >>> 0) / 4294967295;
        const envelope = 0.55 + 0.45 * Math.sin((i / (TIMELINE_BAR_COUNT - 1)) * Math.PI);
        peaks.push(Math.round((22 + norm * 74) * envelope));
    }
    return peaks;
}

function initTimelineBars(seed = activeTimelineSeed) {
    const container = document.getElementById('timeline-bars');
    if (!container) return;
    if (container.children.length === TIMELINE_BAR_COUNT && seed === activeTimelineSeed) return;

    activeTimelineSeed = seed;
    const frag = document.createDocumentFragment();
    peaksFromSeed(seed).forEach((peak, i) => {
        const bar = document.createElement('div');
        bar.className = 'timeline-bar';
        bar.dataset.index = String(i);
        bar.style.setProperty('--h', `${peak}%`);
        frag.appendChild(bar);
    });
    container.replaceChildren(frag);
}

export function renderPlayheadSprite() {
    const playhead = document.getElementById('playhead-icon');
    if (!playhead) return;

    const weather = document.body.dataset.weather || 'rain';
    const spriteKey = isTrackPlaying
        ? 'note'
        : ((weather === 'rain' || weather === 'storm') ? 'drop' : 'sun');

    if (playhead.dataset.sprite !== spriteKey) {
        playhead.innerHTML = PLAYHEAD_SPRITES[spriteKey] || PLAYHEAD_SPRITES.note;
        playhead.dataset.sprite = spriteKey;
        playhead.style.color = 'var(--ui-accent-bright)';
    }
}

function syncPixelTimeline(percentage) {
    const clamped = Math.max(0, Math.min(100, percentage));
    const activeCount = Math.round((clamped / 100) * TIMELINE_BAR_COUNT);

    document.querySelectorAll('#timeline-bars .timeline-bar').forEach((bar, i) => {
        bar.classList.toggle('played', i < activeCount);
    });
    renderPlayheadSprite();

    const playhead = document.getElementById('playhead-icon');
    if (playhead) playhead.style.left = `${clamped}%`;
}

function createPlayer(source, autoPlay = false) {
    player?.destroy?.();

    const container = document.getElementById('player-container');
    if (container) container.innerHTML = '<div id="yt-player"></div>';

    const playerVars = {
        autoplay: autoPlay ? 1 : 0,
        controls: 0,
        disablekb: 1,
        enablejsapi: 1,
        origin: window.location.origin
    };

    if (Array.isArray(source)) {
        playerVars.playlist = source.join(',');
    } else if (typeof source === 'string' && source.startsWith('PL')) {
        playerVars.listType = 'playlist';
        playerVars.list = source;
    } else if (typeof source === 'string') {
        playerVars.playlist = source;
    }

    player = new YT.Player('yt-player', {
        height: '10',
        width: '10',
        playerVars,
        events: {
            onReady: onPlayerReady,
            onStateChange: onPlayerStateChange,
            onError: onPlayerError
        }
    });
}

function onPlayerReady() {
    resetCarouselToCenter(false);
    setPlayerVolume(Number(localStorage.getItem('cadmium-volume') || 70));
    if (isShuffleOn) player?.setShuffle?.(true);
    if (loopMode === 1) player?.setLoop?.(true);
}

function onPlayerStateChange(event) {
    const playIcon = document.getElementById('icon-play');
    const pauseIcon = document.getElementById('icon-pause');

    if (event.data === YT.PlayerState.PLAYING) {
        isTrackPlaying = true;
        if (playIcon) playIcon.style.display = 'none';
        if (pauseIcon) pauseIcon.style.display = 'block';

        const videoData = player.getVideoData();
        const title = getSongName(videoData.title);
        const videoId = videoData.video_id;

        initTimelineBars(videoId || title);
        renderPlayheadSprite();

        const titleEl = document.getElementById('track-title');
        if (titleEl) titleEl.innerText = title;

        if (videoId) {
            const artUrl = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
            const miniSlot = document.getElementById('mini-art-slot');
            if (miniSlot) {
                const artwork = document.createElement('img');
                artwork.src = artUrl;
                artwork.alt = 'Album Art';
                artwork.crossOrigin = 'anonymous';
                artwork.addEventListener('load', () => setArtworkAccent(artwork), { once: true });
                miniSlot.replaceChildren(artwork);
            }
            updateMediaSession(title, 'YouTube Stream', artUrl);
        } else {
            updateMediaSession(title, 'YouTube Stream', 'icon-512.png');
        }

        if (title !== lastFetchedTitle) {
            lastFetchedTitle = title;
            fetchLyrics(title);
        }

        clearInterval(progressInterval);
        progressInterval = setInterval(updateProgressBar, 100);
    } else if (event.data === YT.PlayerState.PAUSED || event.data === YT.PlayerState.ENDED) {
        isTrackPlaying = false;
        if (playIcon) playIcon.style.display = 'block';
        if (pauseIcon) pauseIcon.style.display = 'none';
        renderPlayheadSprite();
        clearInterval(progressInterval);
    }
}

function onPlayerError(event) {
    console.warn(`Track skipped or restricted (Error: ${event.data})`);
    player?.nextVideo?.();
}

export function switchPlaylist(source, buttonElement) {
    document.querySelectorAll('.playlist-select').forEach(btn => btn.classList.remove('active'));
    buttonElement?.classList.add('active');

    currentSource = source;
    initTimelineBars(Array.isArray(source) ? source.join(',') : source);
    createPlayer(source, true);
    resetCarouselToCenter(true);
}

function parseLRC(lrcText) {
    const timeReg = /\[(\d{2}):(\d{2})(?:\.(\d{2,3}))?\]/;
    const result = [];

    for (const line of lrcText.split('\n')) {
        const match = timeReg.exec(line);
        if (!match) continue;

        const mins = parseInt(match[1], 10);
        const secs = parseInt(match[2], 10);
        const ms = match[3] ? parseInt(match[3].padEnd(3, '0').slice(0, 3), 10) / 1000 : 0;
        const text = line.replace(timeReg, '').trim();
        if (text) result.push({ time: mins * 60 + secs + ms, text });
    }

    return result.sort((a, b) => a.time - b.time);
}

async function fetchLyrics(rawTitle) {
    const container = document.getElementById('lyrics-container');
    if (!container) return;

    const requestId = ++lyricsRequestId;
    container.innerHTML = '<div id="lyrics-content" style="opacity: 0.6;">Searching lyrics...</div>';
    syncedLyrics = [];
    activeLyricIndex = -1;

    const cleanedTitle = rawTitle
        .replace(/(\[.*?\]|\(.*?\))/g, '')
        .replace(/(official video|official audio|music video|8k|4k|hd|lyrics|audio)/gi, '')
        .trim();

    try {
        const res = await fetch(`https://lrclib.net/api/search?q=${encodeURIComponent(cleanedTitle)}`);
        if (!res.ok) throw new Error(`Lyrics request failed: ${res.status}`);
        const data = await res.json();
        if (requestId !== lyricsRequestId) return;

        const hit = data?.[0];
        if (hit?.syncedLyrics) {
            syncedLyrics = parseLRC(hit.syncedLyrics);
            container.replaceChildren(...syncedLyrics.map((lyric, index) => {
                const line = document.createElement('div');
                line.className = 'lyric-line';
                line.id = `lyric-${index}`;
                line.textContent = lyric.text;
                return line;
            }));
        } else if (hit?.plainLyrics) {
            const plainLyrics = document.createElement('div');
            plainLyrics.style.whiteSpace = 'pre-wrap';
            plainLyrics.style.opacity = '0.8';
            plainLyrics.textContent = hit.plainLyrics;
            container.replaceChildren(plainLyrics);
        } else {
            container.innerHTML = '<div style="opacity: 0.6;">No lyrics found for this track.</div>';
        }
    } catch {
        container.innerHTML = '<div style="opacity: 0.6;">Could not load lyrics.</div>';
    }
}

function syncLyricsScroll(currentTime) {
    if (!syncedLyrics.length) return;

    const adjustedTime = currentTime + LYRICS_OFFSET;
    let currentIndex = -1;
    for (let i = 0; i < syncedLyrics.length; i++) {
        if (adjustedTime >= syncedLyrics[i].time) currentIndex = i;
        else break;
    }

    if (currentIndex === -1 || currentIndex === activeLyricIndex) return;

    document.getElementById(`lyric-${activeLyricIndex}`)?.classList.remove('active');
    activeLyricIndex = currentIndex;

    const activeEl = document.getElementById(`lyric-${activeLyricIndex}`);
    if (!activeEl) return;

    activeEl.classList.add('active');
    const container = document.getElementById('lyrics-container');
    if (container) {
        const targetScroll = (activeEl.offsetTop - container.offsetTop) - (container.clientHeight / 2) + (activeEl.clientHeight / 2);
        container.scrollTo({ top: Math.max(0, targetScroll), behavior: 'smooth' });
    }
}

export function togglePlayPause() {
    if (!player?.getPlayerState) return;
    if (player.getPlayerState() === YT.PlayerState.PLAYING) player.pauseVideo();
    else player.playVideo();
}

export function toggleShuffle() {
    if (!player?.setShuffle) return;
    isShuffleOn = !isShuffleOn;
    player.setShuffle(isShuffleOn);

    const btn = document.getElementById('btn-shuffle');
    if (btn) {
        btn.classList.toggle('active', isShuffleOn);
        btn.setAttribute('aria-pressed', String(isShuffleOn));
    }
}

export function toggleLoop() {
    if (!player?.setLoop) return;
    loopMode = (loopMode + 1) % 3;

    const btn = document.getElementById('btn-loop');
    const iconLoop = document.getElementById('icon-loop');
    const iconLoopOne = document.getElementById('icon-loop-one');
    const active = loopMode > 0;

    player.setLoop(active);
    if (btn) {
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-pressed', String(active));
    }
    if (iconLoop) iconLoop.style.display = loopMode === 2 ? 'none' : 'block';
    if (iconLoopOne) iconLoopOne.style.display = loopMode === 2 ? 'block' : 'none';
}

function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

function updateProgressBar() {
    if (!player?.getCurrentTime || !player?.getDuration || isSeeking) return;

    const current = player.getCurrentTime();
    const duration = player.getDuration();
    syncLyricsScroll(current);

    if (loopMode === 2 && duration > 0 && (duration - current) < 0.4) {
        player.seekTo(0, true);
        return;
    }

    const curTimeEl = document.getElementById('current-time');
    const totTimeEl = document.getElementById('total-time');
    if (curTimeEl) curTimeEl.innerText = formatTime(current);
    if (totTimeEl) totTimeEl.innerText = formatTime(duration);

    const percentage = duration > 0 ? Math.max(0, Math.min(100, (current / duration) * 100)) : 0;
    const progFill = document.getElementById('progress-fill');
    if (progFill) progFill.style.width = `${percentage}%`;

    const progressBg = document.getElementById('progress-bg');
    if (progressBg) {
        progressBg.setAttribute('aria-valuemax', String(Math.round(duration)));
        progressBg.setAttribute('aria-valuenow', String(Math.round(current)));
        progressBg.setAttribute('aria-valuetext', formatTime(current));
    }

    syncPixelTimeline(percentage);
}

export function initPlayerUI({ onAfterInit } = {}) {
    if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        document.head.appendChild(tag);
    }
    window.onYouTubeIframeAPIReady = () => createPlayer(currentSource, false);

    resetCarouselToCenter(false);
    renderCustomPlaylists();
    restoreHiddenDefaults();
    setPlayerVolume(Number(localStorage.getItem('cadmium-volume') || 70));
    updateClock();
    clearInterval(clockTimer);
    clockTimer = setInterval(updateClock, 1000);
    initTimelineBars(currentSource);
    renderPlayheadSprite();

    document.getElementById('custom-playlist-form')?.addEventListener('submit', addCustomPlaylist);
    document.querySelectorAll('[data-playlist-key]').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = MUSIC_DB[btn.dataset.playlistKey];
            if (id) switchPlaylist(id, btn);
        });
    });
    document.querySelectorAll('[data-remove-playlist]').forEach(btn => {
        btn.addEventListener('click', () => {
            removePlaylist(btn.dataset.removePlaylist, btn.dataset.default === 'true');
        });
    });

    document.getElementById('btn-shuffle')?.addEventListener('click', toggleShuffle);
    document.getElementById('btn-loop')?.addEventListener('click', toggleLoop);
    document.getElementById('play-pause-btn')?.addEventListener('click', togglePlayPause);
    document.getElementById('btn-prev')?.addEventListener('click', () => player?.previousVideo?.());
    document.getElementById('btn-next')?.addEventListener('click', () => player?.nextVideo?.());

    document.getElementById('volume-slider')?.addEventListener('input', e => setPlayerVolume(e.target.value));

    const fader = document.getElementById('volume-fader');
    if (fader) {
        const updateFromPointer = clientY => {
            const rect = fader.getBoundingClientRect();
            if (!rect.height) return;
            const pct = Math.max(0, Math.min(1, (rect.bottom - clientY) / rect.height));
            setPlayerVolume(Math.round(pct * 100));
        };
        fader.addEventListener('pointerdown', e => {
            fader.setPointerCapture(e.pointerId);
            updateFromPointer(e.clientY);
        });
        fader.addEventListener('pointermove', e => {
            if (fader.hasPointerCapture(e.pointerId)) updateFromPointer(e.clientY);
        });
        fader.addEventListener('pointerup', e => {
            if (fader.hasPointerCapture(e.pointerId)) fader.releasePointerCapture(e.pointerId);
        });
    }

    const carousel = document.getElementById('carousel');
    carousel?.addEventListener('scroll', () => {
        const slideWidth = carousel.clientWidth || 240;
        const index = Math.round(carousel.scrollLeft / slideWidth);
        document.getElementById('dot-0')?.classList.toggle('active', index === 0);
        document.getElementById('dot-1')?.classList.toggle('active', index === 1);
        document.getElementById('dot-2')?.classList.toggle('active', index === 2);
    });

    const progressBg = document.getElementById('progress-bg');
    if (progressBg) {
        const seekToClientPosition = clientX => {
            if (!player?.getDuration) return;
            const duration = player.getDuration();
            if (!Number.isFinite(duration) || duration <= 0) return;

            const rect = progressBg.getBoundingClientRect();
            const percentage = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
            const seekTime = percentage * duration;
            player.seekTo(seekTime, true);

            const percentageValue = percentage * 100;
            const progFill = document.getElementById('progress-fill');
            if (progFill) progFill.style.width = `${percentageValue}%`;
            progressBg.setAttribute('aria-valuemax', String(Math.round(duration)));
            progressBg.setAttribute('aria-valuenow', String(Math.round(seekTime)));
            progressBg.setAttribute('aria-valuetext', formatTime(seekTime));

            const curTimeEl = document.getElementById('current-time');
            if (curTimeEl) curTimeEl.innerText = formatTime(seekTime);
            syncLyricsScroll(seekTime);
            syncPixelTimeline(percentageValue);
        };

        progressBg.addEventListener('pointerdown', e => {
            isSeeking = true;
            progressBg.setPointerCapture(e.pointerId);
            seekToClientPosition(e.clientX);
        });
        progressBg.addEventListener('pointermove', e => {
            if (isSeeking) seekToClientPosition(e.clientX);
        });
        progressBg.addEventListener('pointerup', e => {
            seekToClientPosition(e.clientX);
            isSeeking = false;
            progressBg.releasePointerCapture(e.pointerId);
        });
        progressBg.addEventListener('pointercancel', () => { isSeeking = false; });
        progressBg.addEventListener('keydown', e => {
            if (!player?.getDuration || !player?.getCurrentTime) return;
            const duration = player.getDuration();
            const current = player.getCurrentTime();
            let seekTime;
            if (e.key === 'ArrowLeft') seekTime = current - 5;
            else if (e.key === 'ArrowRight') seekTime = current + 5;
            else if (e.key === 'Home') seekTime = 0;
            else if (e.key === 'End') seekTime = duration;
            else return;

            e.preventDefault();
            const rect = progressBg.getBoundingClientRect();
            seekToClientPosition(rect.left + (Math.max(0, Math.min(duration, seekTime)) / duration) * rect.width);
        });
    }

    onAfterInit?.();
}