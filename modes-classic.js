function pickNextTargetChord() {
    const maxTier = puzzleChordsCleared >= 6 ? 3 : (puzzleChordsCleared >= 2 ? 2 : 1);
    const borrow = puzzleChordsCleared >= 6 && Math.random() < 0.25;
    const pool = [];
    const catalogMatches = chordCatalog.filter(c => {
        if (chordSize === 4) {
            return c.intervals.length === 4 && (puzzleChordsCleared >= 4 ? c.tier <= 3 : c.tier <= 2);
        }
        return c.intervals.length === 3 && c.tier <= maxTier;
    });
    for (const c of catalogMatches) {
        for (let r = 0; r < 12; r++) {
            const notes = c.intervals.map(iv => (r + iv) % 12);
            const diatonic = notes.every(n => inScale(n));
            const borrowed = !diatonic && Object.keys(scaleSteps).some(m => notes.every(n => inScale(n, m)));
            const name = `${noteNames[r]} ${c.suffix}`;
            if ((borrow ? borrowed : diatonic) && (!targetChord || !targetChord.name.startsWith(name))) {
                pool.push({ root: r, notes, name: borrow ? `${name}(借用)` : name });
            }
        }
    }
    targetChord = pool[Math.floor(Math.random() * pool.length)];
    updateMissionUI();
    highlightPaletteTargets();
}

function checkPuzzleCompletion() {
    if (gameMode !== 'puzzle' || !targetChord || isGameOver) return;
    const orbitingSet = new Set(activeNotes.map(o => o.noteIndex));
    const allPresent = targetChord.notes.every(n => orbitingSet.has(n));
    if (allPresent) {
        puzzleChordsCleared += 1;
        combo += 1;
        maxCombo = Math.max(maxCombo, combo);
        const pts = (200 + targetChord.notes.length * 50) * combo;
        score += pts;
        puzzleTimeLeft = Math.min(45, puzzleTimeLeft + (puzzleChordsCleared <= 5 ? 2.5 : 1));

        playSuccessChord(targetChord.notes);
        activeNotes.forEach(o => burstOrb(o.x, o.y, o.hue, 16));
        activeNotes = [];

        if (modulationEnabled && puzzleChordsCleared % 3 === 0) {
            triggerModulationShift();
        } else {
            showToast(`RESONANCE! +${pts}`, '#5eead4');
        }

        pickNextTargetChord();
        updateHUD();
    }
}

function handleTimingHit() {
    if (gameMode !== 'timing' || isGameOver || isPaused || !hasStarted) return;
    initAudio();
    const t = timingClock + Math.min(0.05, (performance.now() - lastFrameTime) / 1000);
    if (t < timingLockUntil) return;
    let best = null, diff = Infinity;
    for (const orb of activeNotes) {
        const d = Math.abs(orb.hitTime - t);
        if (d < diff) { diff = d; best = orb; }
    }
    if (best && diff <= 0.13) {
        const isPerfect = diff <= 0.06;
        combo += 1;
        maxCombo = Math.max(maxCombo, combo);
        timingResolved += 1;
        if (isPerfect) timingPerfects += 1;
        const pts = (isPerfect ? 300 : 120) * Math.min(8, combo);
        score += pts;
        burstOrb(best.x, best.y, best.hue, isPerfect ? 32 : 18);
        if (isPerfect) playSuccessChord([0, 2, 4].map(i => (currentRoot + scaleSteps[currentModeName][i]) % 12));
        else playCollisionTone(currentRoot, best.noteIndex, 6);
        tonicPulse = isPerfect ? 10 : 5;
        activeNotes = activeNotes.filter(o => o !== best);
        if (modulationEnabled && timingResolved % 8 === 0) triggerModulationShift();
        else showToast(isPerfect ? `PERFECT! +${pts}` : `GOOD +${pts}`, isPerfect ? '#5eead4' : '#fbbf24');
        noteInfoDisplay.textContent = `${isPerfect ? 'PERFECT' : 'GOOD'}: ${noteNames[best.noteIndex]}`;
    } else {
        combo = 0;
        timingLockUntil = t + 0.4;
        playErrorBuzz();
        showToast(currentLang === 'ja' ? '空振り（0.4秒硬直）' : 'MISS (0.4s lock)', '#fb7185');
    }
    updateHUD();
}

function checkSurvivalHarmony() {
    if (gameMode !== 'survival' || isGameOver) return;
    const shot = activeNotes[activeNotes.length - 1];
    if (!shot || shot.isEnemy) return; // 敵だけでは浄化しない
    const present = new Set(activeNotes.map(o => o.noteIndex));
    const enemyNotes = new Set(activeNotes.filter(o => o.isEnemy).map(o => o.noteIndex));
    const shapes = chordSize === 4
        ? [[0, 4, 7, 11], [0, 3, 7, 10], [0, 4, 7, 10], [0, 3, 6, 10]]
        : [[0, 4, 7], [0, 3, 7]];
    for (let r = 0; r < 12; r++) {
        for (const shape of shapes) {
            const chordNotes = shape.map(iv => (r + iv) % 12);
            if (chordNotes.includes(shot.noteIndex) && chordNotes.some(n => enemyNotes.has(n)) && chordNotes.every(n => present.has(n))) {
                survivalPurified += 1;
                combo += 1;
                maxCombo = Math.max(maxCombo, combo);
                const pts = (chordSize === 4 ? 550 : 400) * combo;
                const drop = chordSize === 4 ? 34 : 28;
                score += pts;
                tension = Math.max(0, tension - drop);
                playSuccessChord(chordNotes);
                showToast(`${chordSize === 4 ? '7TH' : 'TRIAD'} PURIFY! -${drop}%`, '#5eead4');
                activeNotes.forEach(o => burstOrb(o.x, o.y, o.hue, 18));
                activeNotes = [];
                updateHUD();
                return;
            }
        }
    }
    const interval = (shot.noteIndex - currentRoot + 12) % 12;
    const enemy = activeNotes.find(o => o.isEnemy);
    if ((interval === 0 || interval === 7) && enemy && performance.now() >= purgeReadyAt) {
        purgeReadyAt = performance.now() + 2500;
        burstOrb(enemy.x, enemy.y, 350, 22);
        burstOrb(shot.x, shot.y, shot.hue, 16);
        activeNotes = activeNotes.filter(o => o !== enemy && o !== shot);
        tension = Math.max(0, tension - 12);
        score += 120;
        showToast('STABILIZED -12%', '#38bdf8');
        updateHUD();
    }
}

function computeSurvivalTensionDelta(dt) {
    let dissonance = 0;
    for (let i = 0; i < activeNotes.length; i++) {
        for (let j = i + 1; j < activeNotes.length; j++) {
            const diff = Math.abs(activeNotes[i].noteIndex - activeNotes[j].noteIndex);
            const semi = diff > 6 ? 12 - diff : diff;
            if (semi === 1) dissonance += 5.5;
            else if (semi === 6) dissonance += 4.2;
            else if (semi === 2) dissonance += 1.6;
            else if (semi === 5 || semi === 4 || semi === 3) dissonance -= 0.7;
        }
    }
    const enemyPressure = activeNotes.filter(o => o.isEnemy).length * 1.1;
    tension = Math.max(0, Math.min(100, tension + (dissonance + enemyPressure) * dt));
    if (tension >= 100 && !isGameOver) {
        const msg = currentLang === 'ja'
            ? `生存時間: ${Math.floor(survivalTime)}秒<br>スコア: ${score.toLocaleString()} pts / 浄化回数: ${survivalPurified}`
            : `Survived: ${Math.floor(survivalTime)}s<br>Score: ${score.toLocaleString()} pts / Purified: ${survivalPurified}`;
        endGame('TENSION OVERLOAD', msg);
    }
}

function spawnOrb(noteIndex, options = {}) {
    if (isGameOver || isPaused || !hasStarted) return;
    initAudio();
    const minR = Math.min(width, height) * 0.24;
    const maxR = Math.min(width, height) * 0.42;
    const dist = options.fixedDistance || (minR + Math.random() * (maxR - minR));
    const angle = options.angle !== undefined ? options.angle : Math.random() * Math.PI * 2;
    const x = tonicPos.x + Math.cos(angle) * dist;
    const y = tonicPos.y + Math.sin(angle) * dist;

    const orb = new FloatingNote(x, y, noteIndex, options);
    activeNotes.push(orb);
    playTone(noteFrequencies[noteIndex] * 2, 'sine', 0.22, 0.06);

    if (!options.isEnemy) {
        noteInfoDisplay.textContent = `LAUNCHED: ${noteNames[noteIndex]}`;
        noteInfoDisplay.style.color = orb.color;
    }

    if (gameMode === 'puzzle') {
        if (targetChord && !targetChord.notes.includes(noteIndex)) {
            combo = 0;
            puzzleTimeLeft = Math.max(0, puzzleTimeLeft - 3);
            playErrorBuzz();
            showToast(currentLang === 'ja' ? '不正解！ -3秒' : 'WRONG NOTE! -3s', '#fb7185');
        } else {
            checkPuzzleCompletion();
        }
        updateMissionUI();
    } else if (gameMode === 'survival') {
        checkSurvivalHarmony();
        updateMissionUI();
    }
}

// --- Expansion Modes 4-10 (Pivot Bridge, Modulation, Key Hunter, Detective, Scale Shield, Domino, Reflector) ---
