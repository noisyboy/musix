export const LANDSCAPES = ['mountains', 'city', 'forest', 'desert', 'ocean'];
const STORAGE_KEY = 'cadmium-landscape';

export function getActiveLandscape() {
    const saved = localStorage.getItem(STORAGE_KEY);
    return LANDSCAPES.includes(saved) ? saved : 'mountains';
}

export function setActiveLandscape(name) {
    const next = LANDSCAPES.includes(name) ? name : 'mountains';
    localStorage.setItem(STORAGE_KEY, next);
    return next;
}

export function hasForegroundReeds(landscape) {
    return landscape !== 'city' && landscape !== 'desert';
}

export function drawLandscape(bctx, landscape, { w, h, horizonY, baseShoreY, isClearDay, showWindows, sway, tick = 0 }) {
    const cabX = Math.round(w * 0.65);
    const cabY = baseShoreY - 14;
    const pilingBottom = Math.min(h, Math.max(horizonY + 2, cabY + 18));

   if (landscape === 'city') {
        const hash2 = (a, b) => {
            let h = (a * 374761393 + b * 668265263) | 0;
            h = Math.imul(h ^ (h >>> 13), 1274126177);
            return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
        };

        // 1. Far skyline (low-contrast depth layer)
        const farTowers = [
            [0, 22, 18], [16, 30, 15], [30, 18, 20], [48, 34, 17], [66, 26, 16],
            [82, 38, 19], [102, 24, 17], [120, 32, 18], [138, 28, 22]
        ];
        farTowers.forEach(([tx, th, tw]) => {
            if (tx > w) return;
            bctx.fillStyle = isClearDay ? '#5e829c' : '#434950';
            bctx.fillRect(tx, horizonY - 4 - th, tw, th);
        });

        // 2. Mid-ground modern towers with setbacks, ledges & antennas
        const towers = [
            { x: 4,   h: 28, w: 14, tier: 0, spire: false },
            { x: 19,  h: 44, w: 17, tier: 1, spire: true  },
            { x: 37,  h: 25, w: 13, tier: 0, spire: false },
            { x: 52,  h: 54, w: 19, tier: 2, spire: true  },
            { x: 73,  h: 36, w: 16, tier: 1, spire: false },
            { x: 91,  h: 60, w: 21, tier: 2, spire: true  },
            { x: 114, h: 33, w: 15, tier: 0, spire: false },
            { x: 131, h: 48, w: 17, tier: 1, spire: true  },
            { x: 150, h: 29, w: 15, tier: 0, spire: false }
        ];

        towers.forEach((t, idx) => {
            if (t.x > w) return;
            const baseY = horizonY - 4;
            const topY = baseY - t.h;

            // Main facade + right-edge shadow band for 2.5D volume
            bctx.fillStyle = isClearDay ? '#395b75' : '#32383f';
            bctx.fillRect(t.x, topY, t.w, t.h);
            bctx.fillStyle = isClearDay ? '#274157' : '#22272c';
            bctx.fillRect(t.x + t.w - 3, topY, 3, t.h);

            // Stepped crown / setback
            if (t.tier >= 1) {
                const crownW = Math.max(6, t.w - 6);
                const crownX = t.x + Math.floor((t.w - crownW) / 2);
                bctx.fillStyle = isClearDay ? '#4c7391' : '#444c54';
                bctx.fillRect(crownX, topY - 5, crownW, 5);
                if (t.tier === 2) {
                    bctx.fillRect(crownX + 3, topY - 9, Math.max(3, crownW - 6), 4);
                }
            }

            // Roof ledge highlight
            bctx.fillStyle = isClearDay ? '#8cb6d4' : '#7b858f';
            bctx.fillRect(t.x, topY, t.w, 1);

            // Antenna + aviation beacon
            if (t.spire) {
                const ax = t.x + Math.floor(t.w / 2);
                const tipY = topY - (t.tier === 2 ? 17 : 12);
                bctx.fillStyle = isClearDay ? '#6d8fa8' : '#687078';
                bctx.fillRect(ax, tipY, 1, (topY - (t.tier >= 1 ? 5 : 0)) - tipY);
                if (showWindows) {
                    bctx.fillStyle = '#ff6b6b';
                    bctx.fillRect(ax, tipY - 1, 1, 1);
                }
            }

            // Windows (deterministic lit blocks at night/dusk/storm, sky reflection by day)
            for (let wy = topY + 3; wy < baseY - 3; wy += 4) {
                for (let wx = t.x + 2; wx < t.x + t.w - 4; wx += 3) {
                    const r = hash2(wx + idx * 17, wy);
                    if (showWindows) {
                        if (r > 0.62) {
                            bctx.fillStyle = r > 0.9 ? '#ffe89e' : '#ffd36b';
                            bctx.fillRect(wx, wy, 2, 2);
                        }
                    } else if (isClearDay && r > 0.55) {
                        bctx.fillStyle = '#9fd0f0';
                        bctx.fillRect(wx, wy, 2, 2);
                    }
                }
            }
        });

        // 3. Waterfront seawall, promenade & light bollards
        bctx.fillStyle = isClearDay ? '#2d3f4e' : '#1f252a';
        bctx.fillRect(0, horizonY - 4, w, 4);
        bctx.fillStyle = isClearDay ? '#6e889c' : '#58626b';
        bctx.fillRect(0, horizonY - 4, w, 1);

        if (showWindows) {
            bctx.fillStyle = '#ffd36b';
            for (let lx = 8; lx < w - 4; lx += 18) {
                bctx.fillRect(lx, horizonY - 6, 1, 2);
            }
        }
        return;
    }

  if (landscape === 'forest') {
        const hash1 = n => {
            const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
            return x - Math.floor(x);
        };

        // 1. Soft distant ridge (low-contrast atmospheric depth)
        bctx.fillStyle = isClearDay ? '#356b52' : '#4a5054';
        bctx.beginPath();
        bctx.moveTo(0, horizonY);
        bctx.lineTo(w * 0.18, horizonY - h * 0.16);
        bctx.lineTo(w * 0.42, horizonY - h * 0.10);
        bctx.lineTo(w * 0.68, horizonY - h * 0.18);
        bctx.lineTo(w * 0.90, horizonY - h * 0.09);
        bctx.lineTo(w, horizonY - h * 0.13);
        bctx.lineTo(w, horizonY);
        bctx.closePath();
        bctx.fill();

        // 2. Helper for stepped pixel pine trees
        const drawPine = (x, baseY, treeH, color, tipColor, swayAmt) => {
            const trunkW = treeH > 20 ? 2 : 1;
            const tx = Math.round(x);
            // Trunk
            bctx.fillStyle = isClearDay ? '#473326' : '#252627';
            bctx.fillRect(tx, baseY - 4, trunkW, 4);

            // Layered triangular boughs (widest at bottom, swaying near tip)
            const tiers = treeH > 22 ? 4 : 3;
            for (let t = 0; t < tiers; t++) {
                const progress = t / tiers;
                const tierY = Math.round(baseY - 3 - progress * (treeH - 4));
                const halfW = Math.max(1, Math.round((1 - progress * 0.72) * (treeH * 0.28)));
                const shift = Math.round(swayAmt * progress);
                const tierH = Math.max(3, Math.ceil((treeH - 2) / tiers) + 1);

                bctx.fillStyle = t === tiers - 1 ? tipColor : color;
                bctx.fillRect(tx - halfW + shift, tierY - tierH, halfW * 2 + trunkW, tierH);
            }
            // Single pixel apex
            bctx.fillStyle = tipColor;
            bctx.fillRect(tx + Math.round(swayAmt), baseY - treeH - 1, 1, 2);
        };

        // 3. Mid-ground treeline (slightly lighter, denser)
        for (let x = -2; x < w + 4; x += 7) {
            const r = hash1(x * 3 + 1);
            const treeH = 12 + Math.floor(r * 10);
            drawPine(
                x,
                horizonY - 2,
                treeH,
                isClearDay ? '#26593d' : '#33383c',
                isClearDay ? '#357350' : '#40464b',
                sway * 0.5
            );
        }

        // 4. Raised wooden fire-lookout / ranger watchtower
        const towerX = Math.round(w * 0.64);
        const towerBaseY = horizonY - 2;
        const deckY = towerBaseY - 12;

        // Stilts & cross-brace
        bctx.fillStyle = isClearDay ? '#3d2a1e' : '#1f2022';
        bctx.fillRect(towerX + 1, deckY, 2, 12);
        bctx.fillRect(towerX + 15, deckY, 2, 12);
        bctx.fillRect(towerX + 3, deckY + 6, 12, 1); // horizontal tie

        // Lookout deck + railing
        bctx.fillStyle = isClearDay ? '#5e402c' : '#2d2f33';
        bctx.fillRect(towerX - 2, deckY, 22, 2);
        bctx.fillStyle = isClearDay ? '#7a543a' : '#3a3d42';
        bctx.fillRect(towerX - 2, deckY - 3, 1, 3);
        bctx.fillRect(towerX + 19, deckY - 3, 1, 3);
        bctx.fillRect(towerX - 2, deckY - 3, 22, 1);

        // Cabin body
        bctx.fillStyle = isClearDay ? '#785139' : '#323539';
        bctx.fillRect(towerX + 1, deckY - 10, 16, 10);

        // Pitched roof
        bctx.fillStyle = isClearDay ? '#3b2920' : '#222428';
        bctx.fillRect(towerX - 1, deckY - 12, 20, 2);
        bctx.fillRect(towerX + 2, deckY - 14, 14, 2);
        bctx.fillRect(towerX + 5, deckY - 15, 8, 1);

        // Warm lookout windows
        if (showWindows) {
            bctx.fillStyle = '#ffd36b';
            bctx.fillRect(towerX + 3, deckY - 7, 4, 4);
            bctx.fillRect(towerX + 11, deckY - 7, 4, 4);
        } else {
            bctx.fillStyle = isClearDay ? '#9fd0f0' : '#58626b';
            bctx.fillRect(towerX + 3, deckY - 7, 4, 4);
            bctx.fillRect(towerX + 11, deckY - 7, 4, 4);
        }

        // 5. Foreground pines framing left & right (leave clearing around watchtower)
        for (let x = 2; x < w - 2; x += 10) {
            if (x > towerX - 10 && x < towerX + 26) continue;
            const r = hash1(x * 7 + 19);
            const treeH = 16 + Math.floor(r * 14);
            drawPine(
                x,
                horizonY - 1,
                treeH,
                isClearDay ? '#1b422d' : '#26292c',
                isClearDay ? '#2d6343' : '#35393d',
                sway
            );
        }

        // 6. Mossy shoreline bank
        bctx.fillStyle = isClearDay ? '#1d3828' : '#1e2124';
        bctx.fillRect(0, horizonY - 2, w, 2);
        bctx.fillStyle = isClearDay ? '#2f5e40' : '#2c3135';
        bctx.fillRect(0, horizonY - 2, w, 1);
        return;
    }

if (landscape === 'desert') {
        const drawPyramid = (cx, baseY, halfW, height, lightCol, shadowCol, capCol) => {
            // Left sunlit face
            bctx.fillStyle = lightCol;
            bctx.beginPath();
            bctx.moveTo(cx, baseY - height);
            bctx.lineTo(cx - halfW, baseY);
            bctx.lineTo(cx + Math.round(halfW * 0.12), baseY);
            bctx.closePath();
            bctx.fill();

            // Right shaded face (gives crisp 3D volume)
            bctx.fillStyle = shadowCol;
            bctx.beginPath();
            bctx.moveTo(cx, baseY - height);
            bctx.lineTo(cx + Math.round(halfW * 0.12), baseY);
            bctx.lineTo(cx + halfW, baseY);
            bctx.closePath();
            bctx.fill();

            // Subtle stepped limestone courses
            bctx.fillStyle = isClearDay ? 'rgba(90, 56, 32, 0.22)' : 'rgba(20, 20, 22, 0.24)';
            for (let y = baseY - 4; y > baseY - height + 4; y -= 4) {
                const t = (baseY - y) / height;
                const rowHalf = Math.round(halfW * (1 - t));
                bctx.fillRect(cx - rowHalf, y, rowHalf * 2, 1);
            }

            // Bright capstone / tip highlight
            if (capCol) {
                bctx.fillStyle = capCol;
                bctx.beginPath();
                bctx.moveTo(cx, baseY - height);
                bctx.lineTo(cx - Math.max(2, Math.round(halfW * 0.14)), baseY - height + Math.max(3, Math.round(height * 0.14)));
                bctx.lineTo(cx + Math.max(2, Math.round(halfW * 0.14)), baseY - height + Math.max(3, Math.round(height * 0.14)));
                bctx.closePath();
                bctx.fill();
            }
        };

        const groundY = horizonY - 2;
        const lightMain = isClearDay ? '#e0b072' : '#857d74';
        const darkMain  = isClearDay ? '#9e6c40' : '#4a4540';
        const lightFar  = isClearDay ? '#c9945d' : '#6c6660';
        const darkFar   = isClearDay ? '#8c5e38' : '#3d3935';
        const capCol    = isClearDay ? '#f7dfa8' : '#b8b0a6';

        // 1. Far distant small pyramid (left-center)
        drawPyramid(Math.round(w * 0.22), groundY, 16, 20, lightFar, darkFar, null);

        // 2. Main Great Pyramid (center-right)
        drawPyramid(Math.round(w * 0.54), groundY, 34, 44, lightMain, darkMain, capCol);

        // 3. Secondary pyramid (right)
        drawPyramid(Math.round(w * 0.80), groundY, 24, 30, lightMain, darkMain, capCol);

        // 4. Tiny queen's pyramid near the base of the Great Pyramid
        drawPyramid(Math.round(w * 0.36), groundY, 9, 11, lightFar, darkFar, null);

        // 5. Minimal desert silhouettes (sparse cacti on left edge only, no houses)
        [10, 22].forEach(cx => {
            if (cx > w) return;
            bctx.fillStyle = isClearDay ? '#356642' : '#353835';
            bctx.fillRect(cx, groundY - 10, 2, 10);
            bctx.fillRect(cx - 2, groundY - 7, 2, 1);
            bctx.fillRect(cx - 2, groundY - 9, 1, 3);
            bctx.fillRect(cx + 2, groundY - 5, 2, 1);
            bctx.fillRect(cx + 3, groundY - 8, 1, 4);
        });

        // 6. Flat sandy desert plateau along the horizon
        bctx.fillStyle = isClearDay ? '#c48f54' : '#57524c';
        bctx.fillRect(0, horizonY - 2, w, 2);
        bctx.fillStyle = isClearDay ? '#e6be82' : '#7a726a';
        bctx.fillRect(0, horizonY - 2, w, 1);
        return;
    }
//-------------------------------------------------------------------------------------------------------------------------------

if (landscape === 'ocean') {
        const hash1 = n => {
            const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
            return x - Math.floor(x);
        };

        // 1. Distant low island / rock outcrop on the left horizon
        bctx.fillStyle = isClearDay ? '#356078' : '#3a4046';
        bctx.beginPath();
        bctx.moveTo(0, horizonY);
        bctx.lineTo(w * 0.10, horizonY - 6);
        bctx.lineTo(w * 0.22, horizonY - 8);
        bctx.lineTo(w * 0.34, horizonY);
        bctx.closePath();
        bctx.fill();

        // 2. Crisp sea-horizon foam line
        bctx.fillStyle = isClearDay ? '#9fd4ed' : '#6f7c85';
        bctx.fillRect(0, horizonY - 1, w, 1);

        // 3. Underwater tint layer beneath horizon so fish read clearly
        bctx.fillStyle = isClearDay ? '#124e70' : '#18242e';
        bctx.fillRect(0, horizonY, w, h - horizonY);

        // Subtle sunlit caustic streaks near the surface
        bctx.fillStyle = isClearDay ? 'rgba(130, 210, 240, 0.22)' : 'rgba(140, 165, 185, 0.14)';
        for (let sx = 12; sx < w; sx += 28) {
            const swayX = Math.round(Math.sin(tick * 0.3 + sx) * 3);
            bctx.fillRect(sx + swayX, horizonY + 2, 10, 1);
            bctx.fillRect(sx + swayX + 2, horizonY + 5, 6, 1);
        }

        // 4. Pixel fish swimming at different depths & speeds
        const drawFish = (fx, fy, dir, bodyCol, finCol) => {
            const x = Math.round(fx);
            const y = Math.round(fy);
            // Body (4x3 pixel silhouette)
            bctx.fillStyle = bodyCol;
            bctx.fillRect(x, y, 4, 3);
            // Tapered nose & tail
            if (dir > 0) {
                bctx.fillRect(x + 4, y + 1, 1, 1); // nose
                bctx.fillStyle = finCol;
                bctx.fillRect(x - 2, y, 2, 1);     // tail top
                bctx.fillRect(x - 1, y + 1, 1, 1); // tail mid
                bctx.fillRect(x - 2, y + 2, 2, 1); // tail bottom
            } else {
                bctx.fillRect(x - 1, y + 1, 1, 1); // nose
                bctx.fillStyle = finCol;
                bctx.fillRect(x + 4, y, 2, 1);     // tail top
                bctx.fillRect(x + 4, y + 1, 1, 1); // tail mid
                bctx.fillRect(x + 4, y + 2, 2, 1); // tail bottom
            }
            // Tiny eye
            bctx.fillStyle = '#11161c';
            bctx.fillRect(dir > 0 ? x + 3 : x, y + 1, 1, 1);
        };

        const fishSpecs = [
            { yOff: 12, speed: 0.9,  dir:  1, phase: 0,  body: isClearDay ? '#ff9f43' : '#c9884c', fin: '#ffd36b' },
            { yOff: 22, speed: 0.65, dir: -1, phase: 42, body: isClearDay ? '#ff6b6b' : '#b86262', fin: '#ff9e9e' },
            { yOff: 30, speed: 1.15, dir:  1, phase: 88, body: isClearDay ? '#54a0ff' : '#6f92bf', fin: '#9fd0ff' },
            { yOff: 38, speed: 0.55, dir: -1, phase: 19, body: isClearDay ? '#1dd1a1' : '#5aa692', fin: '#7bedcc' },
            { yOff: 18, speed: 0.8,  dir:  1, phase: 120, body: isClearDay ? '#feca57' : '#bfa358', fin: '#ffe89e' }
        ];

        fishSpecs.forEach((f, idx) => {
            const fy = horizonY + f.yOff + Math.round(Math.sin(tick * 0.25 + idx) * 1.5);
            if (fy > h - 6) return;

            const span = w + 16;
            const raw = (f.phase + tick * f.speed) % span;
            const fx = f.dir > 0 ? raw - 8 : w + 8 - raw;

            drawFish(fx, fy, f.dir, f.body, f.fin);

            // Occasional tiny rising bubble behind each fish
            if (hash1(tick + idx * 17) > 0.55) {
                bctx.fillStyle = isClearDay ? '#d8f3ff' : '#9fb4c4';
                bctx.fillRect(Math.round(fx + (f.dir > 0 ? -3 : 6)), Math.round(fy - 2), 1, 1);
            }
        });

        // 5. One small jumping fish arching briefly above the horizon
        const jumpCycle = (tick % 28);
        if (jumpCycle < 10) {
            const t = jumpCycle / 10; // 0 -> 1
            const jx = Math.round(w * 0.72 + t * 14);
            const jy = Math.round(horizonY - Math.sin(t * Math.PI) * 12);
            bctx.fillStyle = isClearDay ? '#feca57' : '#c9b372';
            bctx.fillRect(jx, jy, 3, 2);
            // Splash ticks at entry/exit
            if (jumpCycle === 0 || jumpCycle === 9) {
                bctx.fillStyle = '#d8f3ff';
                bctx.fillRect(jx - 2, horizonY - 1, 1, 1);
                bctx.fillRect(jx + 4, horizonY - 1, 1, 1);
            }
        }
        return;
    }

    //--------------------------------------------------------------------------------------------------------




    // Default: mountains
    bctx.fillStyle = isClearDay ? '#3c6e7d' : '#6c6c6c';
    bctx.beginPath();
    bctx.moveTo(0, horizonY);
    bctx.lineTo(w * 0.16, horizonY - h * 0.15);
    bctx.lineTo(w * 0.35, horizonY - h * 0.3);
    bctx.lineTo(w * 0.56, horizonY - h * 0.11);
    bctx.lineTo(w * 0.78, horizonY - h * 0.19);
    bctx.lineTo(w, horizonY);
    bctx.closePath();
    bctx.fill();

    for (let x = 0; x < w; x += 6) {
        const treeH = 8 + ((x * 13) % 12);
        bctx.fillStyle = isClearDay ? '#2d5e3e' : '#383838';
        bctx.fillRect(x, horizonY - treeH, 4, treeH);
        bctx.fillRect(x + (sway > 0 ? 1 : sway < 0 ? -1 : 0), horizonY - treeH - 2, 2, 3);
    }

    bctx.fillStyle = isClearDay ? '#efe4d0' : '#ececec';
    bctx.fillRect(cabX, cabY, 22, 13);
    bctx.fillStyle = isClearDay ? '#3b2d26' : '#2b2b2b';
    bctx.fillRect(cabX - 2, cabY - 4, 26, 5);
    bctx.fillRect(cabX - 10, cabY + 12, 46, 3);
    bctx.fillRect(cabX - 6, cabY + 15, 2, Math.max(0, pilingBottom - (cabY + 15)));
    bctx.fillRect(cabX + 28, cabY + 15, 2, Math.max(0, pilingBottom - (cabY + 15)));

    if (showWindows) {
        bctx.fillStyle = '#ffd36b';
        bctx.fillRect(cabX + 5, cabY + 5, 4, 4);
        bctx.fillRect(cabX + 13, cabY + 5, 4, 4);
    }
}