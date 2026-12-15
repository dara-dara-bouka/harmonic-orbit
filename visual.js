class FarFieldStar {
    constructor() {
        this.nx = Math.random();
        this.ny = Math.random();
        this.size = Math.random() * 1.15 + 0.2;
        this.alpha = Math.random() * 0.5 + 0.12;
        this.twinkleOffset = Math.random() * Math.PI * 2;
    }
    draw(ctx) {
        const a = this.alpha * (0.75 + 0.25 * Math.sin(time * 0.03 + this.twinkleOffset));
        ctx.beginPath();
        ctx.arc(this.nx * width, this.ny * height, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(215, 222, 240, ${a})`;
        ctx.fill();
    }
}

class FarSpaceNebula {
    constructor() {
        this.nx = Math.random();
        this.ny = Math.random();
        this.radius = Math.random() * 220 + 140;
        const n1 = circleOfFifthsOrder[Math.floor(Math.random() * 12)];
        this.color1 = getCircleColor(n1, 0.03);
        this.vx = (Math.random() - 0.5) * 0.0001;
        this.vy = (Math.random() - 0.5) * 0.0001;
    }
    update() {
        this.nx = (this.nx + this.vx + 1) % 1;
        this.ny = (this.ny + this.vy + 1) % 1;
    }
    draw(ctx) {
        const x = this.nx * width, y = this.ny * height;
        const grad = ctx.createRadialGradient(x, y, 0, x, y, this.radius);
        grad.addColorStop(0, this.color1);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.beginPath();
        ctx.arc(x, y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
    }
}

class GravityRipple {
    constructor(offset) { this.progress = offset; }
    update(dt) {
        this.progress -= dt * (0.16 + globalGravityMult * 0.35);
        if (this.progress <= 0) this.progress = 1;
    }
    draw(ctx) {
        const maxD = Math.min(width, height) * 0.48;
        const r = 24 + this.progress * maxD;
        const alpha = (1 - this.progress) * 0.07;
        ctx.beginPath();
        ctx.arc(tonicPos.x, tonicPos.y, r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255,255,255,${alpha})`;
        ctx.lineWidth = 1;
        ctx.stroke();
    }
}

class ResolutionParticle {
    constructor(x, y, angle, speed, hue) {
        this.x = x; this.y = y;
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;
        this.radius = Math.random() * 2.4 + 1.0;
        this.hue = hue;
        this.alpha = 1.0;
        this.decay = Math.random() * 0.025 + 0.018;
    }
    update(k) {
        this.x += this.vx * k; this.y += this.vy * k;
        this.vx *= Math.pow(0.94, k); this.vy *= Math.pow(0.94, k);
        this.alpha -= this.decay * k;
    }
    draw(ctx) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = Math.max(0, this.alpha);
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = getHsla(this.hue, 95, 72, 1);
        ctx.fill();
        ctx.restore();
    }
}

class ResolutionWave {
    constructor(x, y, maxRadius, hue) {
        this.x = x; this.y = y;
        this.radius = 6;
        this.maxRadius = maxRadius;
        this.hue = hue;
        this.alpha = 0.85;
    }
    update(k) {
        this.radius += this.maxRadius * 0.045 * k;
        this.alpha -= 0.028 * k;
    }
    draw(ctx) {
        if (this.alpha <= 0) return;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = this.alpha;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.strokeStyle = getHsla(this.hue, 95, 68, 1);
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
    }
}

class FloatingNote {
    constructor(x, y, noteIndex, options = {}) {
        this.x = x;
        this.y = y;
        this.noteIndex = noteIndex;
        this.hue = getNoteHue(noteIndex);
        this.color = getCircleColor(noteIndex);
        this.baseRadius = getUnifiedOrbRadius();
        this.radius = this.baseRadius;
        this.life = 1.0;
        this.tendency = 3;
        this.isEnemy = Boolean(options.isEnemy);
        this.hitTime = options.hitTime;
        this.startDist = options.fixedDistance;
        this.history = [];
        this.maxHistory = 24;
        this.pulsePhase = Math.random() * Math.PI * 2;
        this.wispPhase = Math.random() * Math.PI * 2;

        const dx = x - tonicPos.x;
        const dy = y - tonicPos.y;
        this.currentDistance = Math.max(40, Math.sqrt(dx * dx + dy * dy));
        this.orbitAngle = Math.atan2(dy, dx);
    }

    update(dtScale) {
        const interval = (this.noteIndex - currentRoot + 12) % 12;
        const tArr = modesData[currentModeName].tendencies12;
        this.tendency = tArr ? tArr[interval] : 5;

        let gravMult = globalGravityMult;
        if (gameMode === 'puzzle') gravMult *= 1.25;
        if (gameMode === 'timing') gravMult *= (1.05 + Math.min(0.18, timingResolved * 0.005));
        if (gameMode === 'survival') gravMult *= (0.72 + Math.min(0.16, survivalTime * 0.002));

        this.history.push({ x: this.x, y: this.y });
        if (this.history.length > this.maxHistory) this.history.shift();

        const rotSpeed = ((this.tendency * 0.0055 * (gravMult * 6.0)) + 0.008) * dtScale;
        this.orbitAngle += rotSpeed;
        this.wispPhase += 0.045 * dtScale;

        let shrinkFactor = ((this.tendency * this.tendency * 0.00012 * (gravMult * 6.0)) + 0.00045) * dtScale;
        if (gameMode === 'timing') {
            shrinkFactor = (0.0018 + (this.tendency * 0.00025)) * (gravMult * 7.0) * dtScale;
        }
        if (this.hitTime !== undefined) {
            const ring = getTimingRingRadius();
            const travel = BEAT * Math.max(2, Math.min(8, Math.round(0.56 / globalGravityMult)));
            this.currentDistance = ring + (this.hitTime - timingClock) / travel * (this.startDist - ring);
        } else {
            this.currentDistance *= Math.max(0.95, 1 - shrinkFactor);
        }
        this.x = tonicPos.x + Math.cos(this.orbitAngle) * this.currentDistance;
        this.y = tonicPos.y + Math.sin(this.orbitAngle) * this.currentDistance;
        this.pulsePhase += 0.08 * dtScale;

        const coreRadius = getTonicRadius();
        if (this.currentDistance <= coreRadius + this.radius * 0.85) {
            this.onCoreCollision();
        }
    }

    onCoreCollision() {
        this.life = 0;
        burstOrb(this.x, this.y, this.hue, 22);
        playCollisionTone(currentRoot, this.noteIndex, this.tendency);
        tonicPulse = Math.max(4, this.tendency * 1.3);

        if (gameMode === 'timing' && !isGameOver) {
            combo = 0;
            timingLives -= 1;
            playErrorBuzz();
            showToast('MISS!', '#fb7185');
            if (timingLives <= 0) {
                const msg = currentLang === 'ja'
                    ? `最終スコア: ${score.toLocaleString()} pts<br>最大コンボ: ${maxCombo} / 解決数: ${timingResolved}`
                    : `Final Score: ${score.toLocaleString()} pts<br>Max Combo: ${maxCombo} / Resolved: ${timingResolved}`;
                endGame('GAME OVER', msg);
            }
            updateHUD();
        } else if (gameMode === 'survival' && !isGameOver) {
            if (this.isEnemy) {
                tension = Math.min(100, tension + 12);
                showToast('+12% TENSION', '#fb7185');
            }
            updateHUD();
        } else if (gameMode === 'puzzle' && !isGameOver) {
            noteInfoDisplay.textContent = `RESOLVED: ${noteNames[this.noteIndex]}`;
            updateMissionUI();
        }
    }

    draw(ctx) {
        const hue = this.hue;
        const r = this.radius * (1.0 + Math.sin(this.pulsePhase) * 0.06);

        // 1. Soft comet trail of pure light (additive)
        if (this.history.length > 1) {
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            for (let i = 0; i < this.history.length - 1; i++) {
                const p1 = this.history[i], p2 = this.history[i + 1];
                const ratio = i / this.history.length;
                ctx.beginPath();
                ctx.moveTo(p1.x, p1.y);
                ctx.lineTo(p2.x, p2.y);
                ctx.strokeStyle = getHsla(hue, 95, 64, ratio * 0.24);
                ctx.lineWidth = r * 0.75 * ratio;
                ctx.lineCap = 'round';
                ctx.stroke();
            }
            ctx.restore();
        }

        // 2. Soft outer ethereal aura (restrained brightness so text stays legible)
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const outerR = r * 2.25;
        const outerBloom = ctx.createRadialGradient(this.x, this.y, r * 0.25, this.x, this.y, outerR);
        outerBloom.addColorStop(0, getHsla(hue, 95, 56, 0.28));
        outerBloom.addColorStop(0.48, getHsla(hue, 92, 48, 0.12));
        outerBloom.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.beginPath();
        ctx.arc(this.x, this.y, outerR, 0, Math.PI * 2);
        ctx.fillStyle = outerBloom;
        ctx.fill();
        ctx.restore();

        // 3. Deep-core luminous orb body (dark saturated center -> glowing hue ring -> soft fade)
        ctx.save();
        const bodyR = r * 1.08;
        const bodyGrad = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, bodyR);
        bodyGrad.addColorStop(0, getHsla(hue, 75, 16, 0.92));
        bodyGrad.addColorStop(0.52, getHsla(hue, 88, 34, 0.86));
        bodyGrad.addColorStop(0.78, getHsla(hue, 96, 56, 0.65));
        bodyGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.beginPath();
        ctx.arc(this.x, this.y, bodyR, 0, Math.PI * 2);
        ctx.fillStyle = bodyGrad;
        ctx.fill();

        // Delicate pulsing harmonic wave ring
        const waveR = r * (0.94 + Math.sin(this.wispPhase) * 0.12);
        ctx.beginPath();
        ctx.arc(this.x, this.y, waveR, 0, Math.PI * 2);
        ctx.strokeStyle = this.isEnemy
            ? 'rgba(251, 113, 133, 0.65)'
            : getHsla(hue, 98, 72, 0.42);
        ctx.lineWidth = this.isEnemy ? 1.6 : 1.1;
        ctx.stroke();

        // Tiny orbiting light motes around the aura
        for (let m = 0; m < 2; m++) {
            const ma = this.wispPhase * (m === 0 ? 1.4 : -1.1) + m * Math.PI;
            const mx = this.x + Math.cos(ma) * r * 0.86;
            const my = this.y + Math.sin(ma) * r * 0.86;
            ctx.beginPath();
            ctx.arc(mx, my, 1.5, 0, Math.PI * 2);
            ctx.fillStyle = getHsla(hue, 100, 82, 0.8);
            ctx.fill();
        }

        // 4. Crisp note glyph (clean fill without black outline)
        const label = noteNames[this.noteIndex];
        ctx.font = `700 ${label.length > 3 ? r * 0.38 : (label.length > 1 ? r * 0.56 : r * 0.74)}px "Outfit", "JetBrains Mono", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
        ctx.shadowBlur = 4;
        ctx.fillStyle = '#ffffff';
        ctx.fillText(label, this.x, this.y + 0.5);
        ctx.restore();
    }
}

function getUnifiedOrbRadius() {
    return Math.min(width, height) * 0.025 + 13;
}

function getTonicRadius() {
    return Math.min(width, height) * 0.036 + 16;
}

function getTimingRingRadius() {
    return getTonicRadius() + Math.min(width, height) * 0.075 + 24;
}

function burstOrb(x, y, hue, count = 24) {
    const h = hue === 'silver' ? 210 : hue;
    for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
        const spd = 2.0 + Math.random() * 5.2;
        particles.push(new ResolutionParticle(x, y, a, spd, h));
    }
    resolutionWaves.push(new ResolutionWave(x, y, Math.min(width, height) * 0.22, h));
}

let toastTimer = null;
function showToast(text, color = '#5eead4') {
    feedbackToast.textContent = text;
    feedbackToast.style.color = color;
    feedbackToast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => feedbackToast.classList.remove('show'), 850);
}

// --- Modulation Gimmick ---
function triggerModulationShift() {
    if (!modulationEnabled || isGameOver || !hasStarted) return;
    // Shift root by +7 (Fifth), +5 (Fourth), or +2 (Whole step)
    const shifts = [7, 5, 2, 9, 4];
    const shift = shifts[Math.floor(Math.random() * shifts.length)];
    currentRoot = (currentRoot + shift) % 12;

    const modeKeys = Object.keys(modesData);
    currentModeName = modeKeys[Math.floor(Math.random() * modeKeys.length)];

    document.getElementById('root-select').value = String(currentRoot);
    document.getElementById('mode-select').value = currentModeName;
    syncCustomSelect(document.getElementById('root-select'));
    syncCustomSelect(document.getElementById('mode-select'));
    syncCenterIndicator();
    updateKeyBadge();

    const hue = getNoteHue(currentRoot);
    resolutionWaves.push(new ResolutionWave(tonicPos.x, tonicPos.y, Math.min(width, height) * 0.48, hue));
    tonicPulse = 12;
    playSuccessChord([currentRoot, (currentRoot + 4) % 12, (currentRoot + 7) % 12]);

    const shortMode = currentModeName.split(' ')[0];
    showToast(`MODULATION → ${noteNames[currentRoot]} ${shortMode}`, '#38bdf8');
}

function updateKeyBadge() {
    hudKeyPill.textContent = `${noteNames[currentRoot]} — ${currentModeName}`;
    hudKeyPill.style.borderColor = getCircleColor(currentRoot, 0.45);
}

// --- Game Logic per Mode ---


function drawOrbitalGuides(ctx) {
    const baseR = getTonicRadius();
    ctx.save();
    for (let i = 1; i <= 4; i++) {
        const r = baseR + i * Math.min(width, height) * 0.085;
        ctx.beginPath();
        ctx.arc(tonicPos.x, tonicPos.y, r, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.035)';
        ctx.lineWidth = 1;
        ctx.stroke();
    }
    ctx.restore();
}

function drawTonicStar(ctx) {
    const hue = getNoteHue(currentRoot);
    const baseR = getTonicRadius();
    const animR = baseR * (1 + Math.sin(time * 0.05) * 0.04) + tonicPulse;
    if (tonicPulse > 0 && !isPaused) tonicPulse *= Math.pow(0.88, lastDtScale);

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // Wide stellar corona
    const corona = ctx.createRadialGradient(tonicPos.x, tonicPos.y, animR * 0.2, tonicPos.x, tonicPos.y, animR * 3.0);
    corona.addColorStop(0, getHsla(hue, 95, 72, 0.56));
    corona.addColorStop(0.45, getHsla(hue, 92, 52, 0.18));
    corona.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.beginPath();
    ctx.arc(tonicPos.x, tonicPos.y, animR * 3.0, 0, Math.PI * 2);
    ctx.fillStyle = corona;
    ctx.fill();

    // Deep-center luminous star core (keeps Tonic letter crisp)
    const starCore = ctx.createRadialGradient(tonicPos.x, tonicPos.y, 0, tonicPos.x, tonicPos.y, animR * 1.12);
    starCore.addColorStop(0, getHsla(hue, 80, 18, 0.92));
    starCore.addColorStop(0.48, getHsla(hue, 92, 42, 0.85));
    starCore.addColorStop(0.8, getHsla(hue, 96, 62, 0.55));
    starCore.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.beginPath();
    ctx.arc(tonicPos.x, tonicPos.y, animR * 1.12, 0, Math.PI * 2);
    ctx.fillStyle = starCore;
    ctx.fill();

    // Rotating astrolabe rings
    ctx.translate(tonicPos.x, tonicPos.y);
    ctx.rotate(time * 0.008);
    ctx.beginPath();
    ctx.arc(0, 0, animR * 1.42, 0, Math.PI * 1.35);
    ctx.strokeStyle = getHsla(hue, 90, 78, 0.35);
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.rotate(-time * 0.015);
    ctx.beginPath();
    ctx.arc(0, 0, animR * 1.65, Math.PI * 0.2, Math.PI * 1.2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();

    // Center label
    ctx.save();
    ctx.fillStyle = '#fff';
    const rootName = noteNames[currentRoot];
    ctx.font = `700 ${rootName.length > 3 ? animR * 0.38 : (rootName.length > 1 ? animR * 0.58 : animR * 0.76)}px "Outfit", "JetBrains Mono", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0,0,0,0.85)';
    ctx.shadowBlur = 8;
    ctx.fillText(rootName, tonicPos.x, tonicPos.y + 1);
    ctx.restore();
}

// --- Main Loop ---
