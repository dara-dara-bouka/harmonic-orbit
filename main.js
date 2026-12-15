function updateStartOverlayContent() {
    const t = i18n[currentLang];
    document.getElementById('start-heading').textContent = t.startHeading;
    document.getElementById('btn-start-guide').textContent = t.startGuideBtn;
    document.getElementById('lbl-start-root').textContent = t.lblStartRoot;
    document.getElementById('lbl-start-scale').textContent = t.lblStartScale;
    document.getElementById('lbl-start-mod').textContent = t.lblStartMod;
    document.getElementById('lbl-start-chord').textContent = t.lblStartChord;

    const startRootSelect = document.getElementById('start-root-select');
    if (startRootSelect.options.length > 0) {
        startRootSelect.options[0].textContent = t.randomTonic;
        syncCustomSelect(startRootSelect);
    }

    ['puzzle', 'timing', 'survival', 'bridge', 'mod', 'hunter', 'detective', 'window', 'domino', 'reflector'].forEach(m => {
        const titleEl = document.getElementById(`card-title-${m}`);
        const descEl = document.getElementById(`card-desc-${m}`);
        const cardEl = document.getElementById(`card-${m}`);
        if (titleEl && t.startModes[m]) titleEl.textContent = t.startModes[m].title;
        if (descEl && t.startModes[m]) descEl.textContent = t.startModes[m].desc + (getBest(m) ? `（BEST ${getBest(m).toLocaleString()}）` : '');
        if (cardEl) cardEl.classList.toggle('selected', gameMode === m);
    });
    document.querySelectorAll('.setup-classic-only').forEach(el => {
        el.style.display = isExpMode() ? 'none' : 'flex';
    });
    syncChordSizeUI();
}

function applyLanguage(lang) {
    currentLang = lang;
    const t = i18n[lang];

    document.getElementById('tab-puzzle').textContent = t.tabs.puzzle;
    document.getElementById('tab-timing').textContent = t.tabs.timing;
    document.getElementById('tab-survival').textContent = t.tabs.survival;
    document.getElementById('tab-bridge').textContent = t.tabs.bridge;
    document.getElementById('tab-mod').textContent = t.tabs.mod;
    document.getElementById('tab-hunter').textContent = t.tabs.hunter;
    document.getElementById('tab-detective').textContent = t.tabs.detective;
    document.getElementById('tab-window').textContent = t.tabs.window;
    document.getElementById('tab-domino').textContent = t.tabs.domino;
    document.getElementById('tab-reflector').textContent = t.tabs.reflector;
    document.getElementById('btn-det-play').textContent = lang === 'ja' ? '🔊 進行を聴く' : '🔊 Replay Clues';
    document.getElementById('btn-det-hint').textContent = lang === 'ja' ? '次のコードを見る' : 'Reveal Next Chord';
    document.getElementById('help-btn-label').textContent = t.helpBtn;
    document.getElementById('ranking-btn-label').textContent = lang === 'ja' ? 'ランキング' : 'Ranking';
    syncAccountUI();
    document.getElementById('btn-start-ranking').textContent = lang === 'ja' ? 'ランキングを見る' : 'Leaderboard';
    const privLabel = lang === 'ja' ? 'プライバシーポリシー / お問い合わせ' : 'Privacy Policy & Contact';
    const tpBtn = document.getElementById('btn-title-privacy');
    const spBtn = document.getElementById('btn-start-privacy');
    if (tpBtn) tpBtn.textContent = privLabel;
    if (spBtn) spBtn.textContent = privLabel;
    document.getElementById('btn-lang').textContent = lang === 'ja' ? 'JP / EN' : 'EN / JP';

    document.getElementById('settings-title').textContent = t.settingsTitle;
    document.getElementById('lbl-root').textContent = t.lblRoot;
    document.getElementById('lbl-mode').textContent = t.lblMode;
    document.getElementById('lbl-gravity').firstElementChild.textContent = t.lblGravity;
    document.getElementById('lbl-panel-chord').textContent = t.lblPanelChord;
    syncChordSizeUI();
    document.getElementById('btn-restart-mode').textContent = t.restartBtn;
    document.getElementById('btn-pause').textContent = isPaused ? t.resume : t.pause;
    document.getElementById('top-pause-label').textContent = isPaused ? (lang === 'ja' ? '再開' : 'Resume') : (lang === 'ja' ? '一時停止' : 'Pause');
    document.getElementById('pause-title').textContent = lang === 'ja' ? '一時停止中' : 'PAUSED';
    document.getElementById('btn-pause-resume').textContent = lang === 'ja' ? '再開 (P / Esc)' : 'Resume (P / Esc)';
    document.getElementById('btn-pause-restart').textContent = lang === 'ja' ? 'このモードをやり直す' : 'Restart Mode';
    document.getElementById('btn-pause-menu').textContent = t.restartBtn;
    syncPauseUI();

    document.getElementById('title-sub').textContent = lang === 'ja'
        ? '宇宙と五度圏を舞台に、直感と音感で挑む10の音楽理論ゲーム。'
        : '10 Circle-of-Fifths music theory arcade games in deep space.';
    document.getElementById('title-hint').textContent = lang === 'ja'
        ? 'タップ または ENTER キーでモード選択へ'
        : 'TAP OR PRESS ENTER TO SELECT MODE';
    document.getElementById('btn-back-title').textContent = lang === 'ja' ? '◀ タイトル' : '◀ Title';
    document.getElementById('title-mobile-notice').textContent = lang === 'ja'
        ? '※ PC・大画面（または横画面）でのプレイを推奨しています。スマホ縦画面では一部モードが操作しづらくなります。'
        : 'Best played on PC / large screen (or landscape). Some modes may feel cramped on mobile portrait.';
    document.getElementById('start-mobile-notice').textContent = lang === 'ja'
        ? '※ PC・大画面推奨（スマホでは「2. ジャスト解決」「7. 和声推理」「8. スケール・キャッチャー」「9. ドミナント・ドミノ」などが遊びやすいです）'
        : 'PC / large screen recommended. On mobile, modes 2, 7, 8, and 9 are the easiest to play.';
    [modalLangToggle, startLangToggle, document.getElementById('title-lang-toggle')].forEach(group => {
        group.querySelectorAll('.lang-pill').forEach(p => {
            p.classList.toggle('active', p.dataset.lang === lang);
        });
    });

    if (modalOverlay.classList.contains('open')) {
        if (modalKind === 'help') renderHelpModalContent();
        else if (modalKind === 'ranking') { modalPrimaryBtn.textContent = t.closeBtn; void renderRankingModal(); }
        else if (modalKind === 'account') { modalPrimaryBtn.textContent = t.closeBtn; void renderAccountModal(); }
        else if (modalKind === 'privacy') { modalPrimaryBtn.textContent = t.closeBtn; renderPrivacyModal(); }
        else modalPrimaryBtn.textContent = t.playAgainBtn;
    }

    updateStartOverlayContent();
    updateMissionUI();
    updateHUD();
}

function syncChordSizeUI() {
    document.querySelectorAll('.chord-seg-btn').forEach(btn => {
        const sz = parseInt(btn.dataset.chordSize, 10);
        btn.classList.toggle('active', sz === chordSize);
        if (btn.closest('#start-chord-seg')) {
            btn.textContent = sz === 3
                ? (currentLang === 'ja' ? '3和音' : 'Triad (3)')
                : (currentLang === 'ja' ? '4和音 (7th)' : '7th (4)');
        } else {
            btn.textContent = sz === 3
                ? (currentLang === 'ja' ? '3和音 (Triad)' : 'Triad (3-Note)')
                : (currentLang === 'ja' ? '4和音 (7th)' : '7th (4-Note)');
        }
    });
}
function setChordSize(nextSize) {
    const normalized = nextSize === 4 ? 4 : 3;
    if (chordSize === normalized) { syncChordSizeUI(); return; }
    chordSize = normalized;
    syncChordSizeUI();
    if (!hasStarted) {
        resetCurrentMode(true);
    } else {
        if (gameMode === 'puzzle') { activeNotes = []; pickNextTargetChord(); }
        else if (gameMode === 'bridge') { initBridgeStage(false); syncExpBottomBar(); }
        else if (gameMode === 'detective') { nextExpDetCase(); syncExpBottomBar(); }
        else if (gameMode === 'mod') { expMod.asteroids = []; spawnExpModAsteroid(); }
        updateMissionUI();
        updateHUD();
        showToast(chordSize === 4
            ? (currentLang === 'ja' ? '4和音 (7th) モード' : '7TH CHORD MODE')
            : (currentLang === 'ja' ? '3和音 (Triad) モード' : 'TRIAD MODE'), '#5eead4');
    }
}
function switchGameMode(mode, showStandby = true) {
    gameMode = mode;
    document.querySelectorAll('.mode-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.mode === mode);
    });
    resetCurrentMode(showStandby);
}

const pauseOverlay = document.getElementById('pause-overlay');
const btnTopPause = document.getElementById('btn-top-pause');

function syncPauseUI() {
    const t = i18n[currentLang];
    const canPause = hasStarted && !isGameOver && !isCountingDown;
    btnTopPause.disabled = !canPause;
    btnTopPause.classList.toggle('paused', isPaused && canPause);
    document.getElementById('icon-pause').style.display = isPaused ? 'none' : 'block';
    document.getElementById('icon-play').style.display = isPaused ? 'block' : 'none';
    document.getElementById('top-pause-label').textContent = isPaused
        ? (currentLang === 'ja' ? '再開' : 'Resume')
        : (currentLang === 'ja' ? '一時停止' : 'Pause');
    document.getElementById('btn-pause').textContent = isPaused ? t.resume : t.pause;

    const showOverlay = isPaused && canPause && !modalOverlay.classList.contains('open');
    pauseOverlay.classList.toggle('open', showOverlay);
    if (showOverlay) {
        const modeTitle = (t.startModes[gameMode] && t.startModes[gameMode].title) || gameMode.toUpperCase();
        document.getElementById('pause-sub').textContent = `${modeTitle}  •  SCORE ${score.toLocaleString()}`;
    }
}

function setPaused(paused) {
    if (paused && (!hasStarted || isGameOver || isCountingDown)) return;
    isPaused = !!paused;
    syncPauseUI();
}

function clearCountdown() {
    countdownTimerIds.forEach(id => clearTimeout(id));
    countdownTimerIds = [];
    isCountingDown = false;
    countdownOverlay.classList.remove('active');
}

function triggerCountStep(label, isGo, freqMult) {
    countdownText.className = '';
    countdownText.style.animation = 'none';
    void countdownText.offsetWidth;
    countdownText.textContent = label;
    countdownText.style.animation = '';
    countdownText.className = isGo ? 'countdown-num go' : 'countdown-num';
    const hue = getNoteHue(currentRoot);
    resolutionWaves.push(new ResolutionWave(tonicPos.x, tonicPos.y, Math.min(width, height) * (isGo ? 0.45 : 0.28), hue));
    tonicPulse = isGo ? 12 : 6;
    playTone(noteFrequencies[currentRoot] * freqMult, 'sine', isGo ? 0.9 : 0.45, isGo ? 0.16 : 0.11);
}

function beginPlay() {
    initAudio();
    clearCountdown();

    // Apply start screen Tonic & Scale choice
    if (startRootChoice === 'random') {
        currentRoot = Math.floor(Math.random() * 12);
    } else {
        currentRoot = parseInt(startRootChoice, 10);
    }
    currentModeName = startScaleChoice;
    document.getElementById('root-select').value = String(currentRoot);
    document.getElementById('mode-select').value = currentModeName;
    syncCustomSelect(document.getElementById('root-select'));
    syncCustomSelect(document.getElementById('mode-select'));
    syncCenterIndicator();
    updateKeyBadge();
    if (gameMode === 'puzzle') pickNextTargetChord();
    timingClock = timingBeat = timingLockUntil = nextShotAt = purgeReadyAt = 0;

    hasStarted = false;
    isPaused = false;
    isCountingDown = true;
    syncPauseUI();
    startOverlay.classList.add('hidden');
    noteInfoDisplay.textContent = 'GET READY...';
    noteInfoDisplay.style.color = getCircleColor(currentRoot);

    countdownOverlay.classList.add('active');
    triggerCountStep('3', false, 1.0);

    countdownTimerIds.push(setTimeout(() => triggerCountStep('2', false, 1.25), 950));
    countdownTimerIds.push(setTimeout(() => triggerCountStep('1', false, 1.5), 1900));
    countdownTimerIds.push(setTimeout(() => {
        triggerCountStep('START!', true, 2.0);
        hasStarted = true;
        isCountingDown = false;
        syncPauseUI();
        noteInfoDisplay.textContent = `${noteNames[currentRoot]} ${currentModeName.split(' ')[0]}`;
        syncExpBottomBar();
        if (gameMode === 'detective') replayExpDetClues();
    }, 2850));
    countdownTimerIds.push(setTimeout(() => {
        countdownOverlay.classList.remove('active');
    }, 3400));
}

function resetCurrentMode(showStandby = false) {
    clearCountdown();
    clearGameOverBanner();
    clearDetPlayTimers();
    const t = i18n[currentLang];
    isGameOver = false;
    isPaused = false;
    hasStarted = !showStandby;
    syncPauseUI();
    activeNotes = [];
    timingClock = timingBeat = timingLockUntil = nextShotAt = purgeReadyAt = 0;
    particles = [];
    resolutionWaves = [];
    score = 0;
    combo = 0;
    maxCombo = 0;

    padWrapper.classList.remove('disabled');
    document.getElementById('left-console').style.display = isExpMode() ? 'none' : 'flex';
    timingWrap.style.display = 'none';

    if (gameMode === 'puzzle') {
        puzzleTimeLeft = 45;
        puzzleChordsCleared = 0;
        pickNextTargetChord();
    } else if (gameMode === 'timing') {
        timingLives = 3;
        timingResolved = 0;
        timingPerfects = 0;
        timingSpawnTimer = 0.6;
        padWrapper.classList.add('disabled');
        timingWrap.style.display = 'block';
        highlightPaletteTargets(true);
    } else if (gameMode === 'survival') {
        tension = 15;
        survivalTime = 0;
        nextSurvivalModTime = 25;
        survivalModWarnSec = 0;
        survivalSpawnTimer = 0.8;
        survivalPurified = 0;
        highlightPaletteTargets(true);
    } else if (gameMode === 'bridge') {
        initBridgeStage(true);
    } else if (gameMode === 'window') {
        initWindowGame();
    } else if (gameMode === 'domino') {
        initDominoGame();
    } else if (gameMode === 'reflector') {
        initReflectorGame();
    } else if (gameMode === 'mod') {
        initExpMod();
    } else if (gameMode === 'hunter') {
        initExpHunter();
    } else if (gameMode === 'detective') {
        initExpDet();
    }
    syncExpBottomBar();

    if (showStandby) {
        updateStartOverlayContent();
        startOverlay.classList.remove('hidden');
        noteInfoDisplay.textContent = 'STANDBY';
        noteInfoDisplay.style.color = '#7c849b';
    } else {
        startOverlay.classList.add('hidden');
    }

    updateKeyBadge();
    updateMissionUI();
    updateHUD();
}

function updateHUD() {
    hudScore.textContent = score.toLocaleString();
    hudCombo.textContent = combo;
    hudBanner.classList.toggle('combo-hot', combo >= 3);

    if (gameMode === 'puzzle') {
        const sec = Math.max(0, Math.ceil(puzzleTimeLeft));
        const cls = sec <= 10 ? 'stat-val stat-danger' : 'stat-val';
        hudThirdWrap.innerHTML = `TIME <span class="${cls}">${sec}s</span>`;
    } else if (gameMode === 'timing') {
        const hearts = '♥'.repeat(Math.max(0, timingLives)) + '♡'.repeat(Math.max(0, 3 - timingLives));
        hudThirdWrap.innerHTML = `LIFE <span class="stat-val stat-danger">${hearts}</span>`;
    } else if (gameMode === 'survival') {
        hudThirdWrap.innerHTML = `SURVIVED <span class="stat-val">${Math.floor(survivalTime)}s</span>`;
        const fill = document.getElementById('tension-fill');
        if (fill) {
            fill.style.width = `${Math.round(tension)}%`;
            fill.style.background = tension >= 75 ? '#fb7185' : (tension >= 45 ? '#fbbf24' : '#5eead4');
        }
    } else if (gameMode === 'bridge') {
        hudThirdWrap.innerHTML = `MOVES <span class="stat-val ${stBridge.movesLeft <= 1 ? 'stat-danger' : ''}">${stBridge.movesLeft}</span>`;
    } else if (gameMode === 'window') {
        const hearts = '♥'.repeat(Math.max(0, stWindow.lives)) + '♡'.repeat(Math.max(0, 3 - stWindow.lives));
        hudThirdWrap.innerHTML = `LIFE <span class="stat-val stat-danger">${hearts}</span>`;
    } else if (gameMode === 'domino') {
        const sec = Math.max(0, Math.ceil(stDomino.timeLeft));
        hudThirdWrap.innerHTML = `TIME <span class="stat-val ${sec <= 10 ? 'stat-danger' : ''}">${sec}s</span>`;
    } else if (gameMode === 'reflector') {
        const hearts = '♥'.repeat(Math.max(0, stReflector.lives)) + '♡'.repeat(Math.max(0, 3 - stReflector.lives));
        hudThirdWrap.innerHTML = `LIFE <span class="stat-val stat-danger">${hearts}</span>`;
    } else if (gameMode === 'mod') {
        const hearts = '♥'.repeat(Math.max(0, expMod.lives)) + '♡'.repeat(Math.max(0, 5 - expMod.lives));
        hudThirdWrap.innerHTML = `LIFE <span class="stat-val stat-danger">${hearts}</span>`;
    } else if (gameMode === 'hunter') {
        const hearts = '♥'.repeat(Math.max(0, expHunter.lives)) + '♡'.repeat(Math.max(0, 5 - expHunter.lives));
        hudThirdWrap.innerHTML = `SHIELD <span class="stat-val stat-danger">${hearts}</span>`;
    } else if (gameMode === 'detective') {
        const hearts = '♥'.repeat(Math.max(0, expDet.lives)) + '♡'.repeat(Math.max(0, 3 - expDet.lives));
        hudThirdWrap.innerHTML = `LIFE <span class="stat-val stat-danger">${hearts}</span>`;
    }
}

function updateMissionUI() {
    const t = i18n[currentLang];
    if (gameMode === 'puzzle' && targetChord) {
        const orbitingSet = new Set(activeNotes.map(o => o.noteIndex));
        const slotsHtml = targetChord.notes.map(n => {
            const filled = orbitingSet.has(n);
            const c = getCircleColor(n);
            const style = filled ? `background:${c}; color:#04070d;` : '';
            return `<div class="note-slot ${filled ? 'filled' : ''}" style="${style}">${filled ? noteNames[n] : '?'}</div>`;
        }).join('');

        missionArea.innerHTML = `
            <div class="mission-title">${t.puzzleMission}</div>
            <div class="target-chord-name">${targetChord.name}</div>
            <div class="note-slots">${slotsHtml}</div>
            ${modulationEnabled ? `<div class="mission-hint" style="${puzzleChordsCleared % 3 === 2 ? 'color:#fbbf24;font-weight:700;' : ''}">${puzzleChordsCleared % 3 === 2 ? (currentLang === 'ja' ? '⚡ 次のコードクリアで転調！' : '⚡ Modulation on next clear!') : (currentLang === 'ja' ? `転調まであと ${3 - (puzzleChordsCleared % 3)} コード` : `Modulation in ${3 - (puzzleChordsCleared % 3)} chords`)}</div>` : ''}
        `;
    } else if (gameMode === 'timing') {
        missionArea.innerHTML = `
            <div class="mission-title">${t.timingMission}</div>
            <div class="mission-hint" style="${(modulationEnabled && timingResolved % 8 === 7) ? 'color:#fbbf24;font-weight:700;' : ''}">${(modulationEnabled && timingResolved % 8 === 7) ? (currentLang === 'ja' ? '⚡ 次の解決で転調します！' : '⚡ Modulation on next resolve!') : t.timingHint}</div>
        `;
    } else if (gameMode === 'survival') {
        const orbitingNames = activeNotes.length
            ? activeNotes.slice(-4).map(o => noteNames[o.noteIndex]).join(' ・ ')
            : t.survivalNone;
        missionArea.innerHTML = `
            <div class="tension-wrap">
                <div class="hud-stats-row">
                    <span class="mission-title">${t.survivalTitle}</span>
                    <span class="stat-val">${Math.round(tension)}%</span>
                </div>
                <div class="tension-bar-bg"><div id="tension-fill" style="width:${Math.round(tension)}%"></div></div>
            </div>
            <div class="mission-hint" style="${(modulationEnabled && (nextSurvivalModTime - survivalTime) <= 3.2) ? 'color:#fbbf24;font-weight:700;' : ''}">${(modulationEnabled && (nextSurvivalModTime - survivalTime) <= 3.2) ? (currentLang === 'ja' ? `⚡ まもなく転調！ ${Math.max(1, Math.ceil(nextSurvivalModTime - survivalTime))}...` : `⚡ MODULATING IN ${Math.max(1, Math.ceil(nextSurvivalModTime - survivalTime))}...`) : `${t.survivalHintPrefix}: <strong>${orbitingNames}</strong> — ${chordSize === 4 ? (currentLang === 'ja' ? '4和音(maj7/m7/7/m7♭5)か主音/5度で浄化' : 'Form a 7th chord or shoot Tonic/5th to purify') : t.survivalHintSuffix}`}</div>
        `;
    } else if (gameMode === 'bridge') {
        const cur = noteNames[circleOfFifthsOrder[stBridge.currentKey]];
        const tgt = noteNames[circleOfFifthsOrder[stBridge.targetKey]];
        const dist = circleDist(stBridge.currentKey, stBridge.targetKey);
        missionArea.innerHTML = `
            <div class="target-chord-name" style="font-size:1.05rem;">STAGE ${stBridge.stage}: ${cur} → <span style="color:#fbbf24">${tgt}</span></div>
            <div class="mission-hint">${chordSize === 4
                ? (currentLang === 'ja' ? `目標までの最短距離: ${dist} ｜ 距離1=共通3個中1つ / 距離2=唯一の共通4和音` : `Distance to goal: ${dist} | Dist 1=1 of 3 / Dist 2=exact 1 shared 7th`)
                : (currentLang === 'ja' ? `目標までの最短距離: ${dist} ｜ 距離1=共通4個中1つ / 距離2=共通2つ両方` : `Distance to goal: ${dist} | Dist 1=1 of 4 / Dist 2=BOTH 2`)}</div>
        `;
    } else if (gameMode === 'window') {
        const kName = noteNames[circleOfFifthsOrder[stWindow.winK]];
        missionArea.innerHTML = `
            <div class="target-chord-name" style="font-size:1.05rem;">${currentLang === 'ja' ? `キャッチャー中心: ${kName} (7音カバー)` : `CATCHER CENTER: ${kName} (7 notes)`}</div>
            <div class="mission-hint">${currentLang === 'ja' ? `解決数: ${stWindow.resolved}（5音ごとに隠れた調が大きく転調！）` : `Caught: ${stWindow.resolved} (hidden key shifts every 5 notes!)`}</div>
        `;
    } else if (gameMode === 'domino') {
        const chainStr = stDomino.chain.length
            ? stDomino.chain.map(c => noteNames[circleOfFifthsOrder[c.fifthIdx]] + (c.isTonic ? '' : '7')).join(' → ')
            : (currentLang === 'ja' ? '隣り合うマスを反時計回りになぞり、主和音でフィニッシュ！' : 'Trace adjacent tiles counter-clockwise and end on Tonic!');
        missionArea.innerHTML = `
            <div class="target-chord-name" style="font-size:1.0rem;color:${stDomino.chain.length >= 2 && stDomino.chain[stDomino.chain.length - 1].isTonic ? '#5eead4' : '#fff'};">${chainStr}</div>
            <div class="mission-hint">${currentLang === 'ja' ? '例: E7→A7→D7→G7→C（主和音フィニッシュ） / 同音3つ以上でも消去！' : 'Ex: E7→A7→D7→G7→C (end on Tonic) or link 3+ same-root tiles!'}</div>
        `;
    } else if (gameMode === 'reflector') {
        const multText = `×${stReflector.altMult.toFixed(1)}`;
        const lastTag = stReflector.lastType === 'normal' ? (currentLang === 'ja' ? '前回: 通常' : 'Last: Normal')
            : (stReflector.lastType === 'tritone' ? (currentLang === 'ja' ? '前回: 裏' : 'Last: Tritone') : (currentLang === 'ja' ? '交互解決で倍率UP' : 'Alternate for bonus'));
        missionArea.innerHTML = `
            <div class="target-chord-name" style="font-size:1.05rem;">MULTIPLIER <span style="color:#fbbf24">${multText}</span></div>
            <div class="mission-hint">${currentLang === 'ja' ? `${lastTag} ｜ 通常(-1)と裏(+5)を交互に選ぼう` : `${lastTag} | Alternate Normal (-1) & Tritone (+5)`}</div>
        `;
    } else if (gameMode === 'mod') {
        const kName = noteNames[circleOfFifthsOrder[expMod.keyFifthIdx]];
        const nextName = noteNames[circleOfFifthsOrder[expMod.nextKeyFifthIdx]];
        const warn = expMod.modTimer <= 3.0;
        const secLeft = Math.max(1, Math.ceil(expMod.modTimer));
        missionArea.innerHTML = `
            <div class="target-chord-name" style="font-size:1.1rem;${warn ? 'color:#fbbf24;' : ''}">${warn ? `⚡ ${kName} → ${nextName} (${secLeft}...)` : `ACTIVE KEY: ${kName} Major (${secLeft}s)`}</div>
            <div class="mission-hint">${warn ? (currentLang === 'ja' ? `まもなく ${nextName} Major に転調します！` : `Modulating to ${nextName} Major!`) : (currentLang === 'ja' ? '現在の調にない不協和コードだけをタップで除外！（調内の音は通す）' : 'Tap NON-DIATONIC chords to purge! Let diatonic chords pass')}</div>
        `;
    } else if (gameMode === 'hunter') {
        missionArea.innerHTML = `
            <div class="target-chord-name" style="font-size:1.05rem;">${currentLang === 'ja' ? '指令彗星を迎撃せよ！' : 'INTERCEPT SIGNAL COMETS!'}</div>
            <div class="mission-hint">${currentLang === 'ja' ? 'C(0♯/♭)を基準に、♯は時計回り・♭は反時計回りに数えて迎撃' : 'Count from C(0♯/♭): ♯ clockwise, ♭ counter-clockwise'}</div>
        `;
    } else if (gameMode === 'detective') {
        missionArea.innerHTML = `
            <div class="target-chord-name" style="font-size:1.05rem;">CASE #${expDet.caseNum} (${expDet.revealed}/${expDet.prog.length})</div>
            <div class="mission-hint">${expDet.memoMode ? (currentLang === 'ja' ? 'メモモードON: タップで候補を除外/復帰' : 'Memo ON: Tap planets to cross out') : (currentLang === 'ja' ? '別ウィンドウの進行を頼りに真の主星をタップ！' : 'Use the Evidence window to tap the true Major Key!')}</div>
        `;
        syncExpBottomBar();
    }
}

function highlightPaletteTargets(clearOnly = false) {
    const btns = document.querySelectorAll('.palette-note-btn');
    btns.forEach(btn => {
        const idx = parseInt(btn.dataset.note, 10);
        const isTarget = false;
        btn.classList.toggle('target-glow', isTarget);
    });
}

function getBest(mode) {
    try { return Number(localStorage.getItem(`ho_best_${mode}`)) || 0; } catch (e) { return 0; }
}

let gameOverTimerId = null;
function clearGameOverBanner() {
    if (gameOverTimerId) {
        clearTimeout(gameOverTimerId);
        gameOverTimerId = null;
    }
    const go = document.getElementById('gameover-overlay');
    if (go) go.classList.remove('active');
}


function loop(now) {
    animFrameId = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
    lastFrameTime = now;
    const dtScale = dt * 60;
    lastDtScale = dtScale;

    if (!isPaused) time += dtScale;

    if (hasStarted && !isPaused && !isGameOver) {
        if (gameMode === 'puzzle') {
            puzzleTimeLeft -= dt;
            if (puzzleTimeLeft <= 0) {
                puzzleTimeLeft = 0;
                const msg = currentLang === 'ja'
                    ? `クリアしたコード数: ${puzzleChordsCleared}<br>最終スコア: ${score.toLocaleString()} pts (最大コンボ: ${maxCombo})`
                    : `Chords Cleared: ${puzzleChordsCleared}<br>Final Score: ${score.toLocaleString()} pts (Max Combo: ${maxCombo})`;
                endGame('TIME UP!', msg);
            }
        } else if (gameMode === 'timing') {
            timingClock += dt;
            if (timingClock >= timingBeat * BEAT) {
                const accent = timingBeat % 4 === 0;
                playTone(accent ? noteFrequencies[currentRoot] * 0.5 : 98, 'sine', 0.12, accent ? 0.14 : 0.08);
                if (timingBeat % 2 === 0 || (timingResolved >= 16 && Math.random() < 0.4)) {
                    const steps = scaleSteps[currentModeName];
                    const note = (currentRoot + steps[Math.floor(Math.random() * steps.length)]) % 12;
                    const travel = BEAT * Math.max(2, Math.min(8, Math.round(0.56 / globalGravityMult)));
                    spawnOrb(note, { fixedDistance: Math.min(width, height) * 0.44, hitTime: timingBeat * BEAT + travel });
                }
                timingBeat += 1;
            }
        } else if (gameMode === 'survival') {
            survivalTime += dt;
            if (modulationEnabled) {
                const remMod = nextSurvivalModTime - survivalTime;
                if (remMod <= 3.0 && remMod > 0) {
                    const sec = Math.ceil(remMod);
                    if (sec !== survivalModWarnSec) {
                        survivalModWarnSec = sec;
                        playTone(660, 'sine', 0.09, 0.06);
                        updateMissionUI();
                    }
                }
                if (survivalTime >= nextSurvivalModTime) {
                    nextSurvivalModTime += 25;
                    survivalModWarnSec = 0;
                    triggerModulationShift();
                    updateMissionUI();
                }
            }
            survivalSpawnTimer -= dt;
            if (survivalSpawnTimer <= 0) {
                survivalSpawnTimer = Math.max(1.1, 2.5 - survivalTime * 0.015);
                const dissonantChoices = [1, 6, 2, 10, 11, 3, 8];
                const offset = dissonantChoices[Math.floor(Math.random() * dissonantChoices.length)];
                const noteIdx = (currentRoot + offset) % 12;
                spawnOrb(noteIdx, { fixedDistance: Math.min(width, height) * 0.44, isEnemy: true });
                updateMissionUI();
            }
            computeSurvivalTensionDelta(dt);
        } else if (gameMode === 'mod') {
            expMod.modTimer -= dt;
            if (expMod.modTimer <= 3.0 && expMod.modTimer > 0) {
                const wSec = Math.ceil(expMod.modTimer);
                if (wSec !== expMod.lastWarnSec) {
                    expMod.lastWarnSec = wSec;
                    playTone(587.33, 'sine', 0.08, 0.06);
                }
            }
            if (expMod.modTimer <= 0) {
                expMod.keyFifthIdx = expMod.nextKeyFifthIdx;
                const delta = score > 600 ? (Math.random() < 0.5 ? 1 : 3) : (Math.random() < 0.5 ? 1 : 11);
                expMod.nextKeyFifthIdx = (expMod.keyFifthIdx + delta) % 12;
                expMod.modInterval = Math.max(6.5, expMod.modInterval - 0.35);
                expMod.modTimer = expMod.modInterval;
                expMod.lastWarnSec = 0;
                const { cx, cy } = expRingGeom();
                const newNote = circleOfFifthsOrder[expMod.keyFifthIdx];
                resolutionWaves.push(new ResolutionWave(cx, cy, Math.min(width, height) * 0.44, getNoteHue(newNote)));
                playExpTriad(newNote);
                showToast(`MODULATE → ${noteNames[newNote]}`, '#fbbf24');
            }
            expMod.spawnTimer -= dt;
            if (expMod.spawnTimer <= 0) { spawnExpModAsteroid(); expMod.spawnTimer = 1.6; }
            const modCoreHitR = getTonicRadius() + getUnifiedOrbRadius() * 0.85;
            for (let i = expMod.asteroids.length - 1; i >= 0; i--) {
                const a = expMod.asteroids[i];
                a.dist -= a.speed * dt;
                if (a.dist <= modCoreHitR) {
                    const { cx, cy } = expRingGeom();
                    burstOrb(cx + Math.cos(a.ang) * a.dist, cy + Math.sin(a.ang) * a.dist, getNoteHue(a.noteIdx), 22);
                    expMod.asteroids.splice(i, 1);
                    if (!chordMatchesFifthKey(a.name, expMod.keyFifthIdx)) {
                        combo = 0; expMod.lives--;
                        playErrorBuzz(); showToast('INTRUSION HIT!', '#fb7185');
                        if (expMod.lives <= 0) endGame('GAME OVER', `Score: ${score.toLocaleString()} pts`);
                    } else {
                        score += 30;
                        playExpTriad(a.noteIdx, a.isMinor);
                    }
                }
            }
            updateMissionUI();
        } else if (gameMode === 'hunter') {
            expHunter.rot += dt * 0.22;
            expHunter.spawnTimer -= dt;
            if (expHunter.spawnTimer <= 0) {
                if (expHunter.comets.length < 3) spawnExpHunterComet();
                expHunter.spawnTimer = Math.max(1.5, 2.7 - score * 0.0004);
            }
            const { orbR } = expRingGeom();
            const hunterCoreHitR = getTonicRadius() + orbR * 0.85;
            for (let i = expHunter.comets.length - 1; i >= 0; i--) {
                const c = expHunter.comets[i];
                c.dist -= c.speed * dt;
                if (c.dist <= hunterCoreHitR) {
                    const { cx, cy } = expRingGeom();
                    burstOrb(cx + Math.cos(c.ang) * c.dist, cy + Math.sin(c.ang) * c.dist, 42, 24);
                    expHunter.comets.splice(i, 1);
                    combo = 0; expHunter.lives--;
                    playErrorBuzz(); showToast('BREACH!', '#fb7185');
                    if (expHunter.lives <= 0) endGame('GAME OVER', `Score: ${score.toLocaleString()} pts`);
                }
            }
            expHunter.lasers = expHunter.lasers.filter(l => { l.life -= dt * 3; return l.life > 0; });
        } else if (gameMode === 'window') {
            stWindow.spawnTimer -= dt;
            if (stWindow.spawnTimer <= 0) {
                spawnWindowNote(0);
                if (stWindow.resolved >= 8 && Math.random() < 0.38) {
                    spawnWindowNote(0.22);
                }
                stWindow.spawnTimer = Math.max(0.42, 0.92 - stWindow.resolved * 0.015);
            }
            for (let i = stWindow.notes.length - 1; i >= 0; i--) {
                const n = stWindow.notes[i];
                n.elapsed += dt;
                if (n.elapsed < 0) continue;
                if (n.elapsed >= n.travel) {
                    const { cx, cy, ringR } = expRingGeom();
                    const ang = (n.fifthIdx / 12) * Math.PI * 2 - Math.PI / 2;
                    const nx = cx + Math.cos(ang) * ringR, ny = cy + Math.sin(ang) * ringR;
                    burstOrb(nx, ny, getNoteHue(n.noteIdx), 22);
                    stWindow.notes.splice(i, 1);

                    if (isInsideKeyWindow(n.fifthIdx, stWindow.winK)) {
                        combo++; maxCombo = Math.max(maxCombo, combo);
                        const pts = 100 * combo;
                        score += pts;
                        stWindow.resolved++;
                        const degOff = (n.fifthIdx - stWindow.hiddenK + 12) % 12;
                        let q;
                        if (chordSize === 4) {
                            q = (degOff === 0 || degOff === 1) ? 'maj7' : (degOff === 11 ? '7' : (degOff === 5 ? 'm7b5' : 'm7'));
                        } else {
                            q = (degOff === 0 || degOff === 1 || degOff === 11) ? 'maj' : (degOff === 5 ? 'dim' : 'min');
                        }
                        playTriad(n.noteIdx, q);
                        showToast(`CATCH! +${pts}`, '#5eead4');
                        if (stWindow.resolved % 5 === 0) {
                            stWindow.prevHiddenK = stWindow.hiddenK;
                            const maxStep = stWindow.resolved >= 15 ? 5 : (stWindow.resolved >= 10 ? 3 : 2);
                            const minStep = stWindow.resolved >= 10 ? 2 : 1;
                            const mag = minStep + Math.floor(Math.random() * (maxStep - minStep + 1));
                            const steps = mag * (Math.random() < 0.5 ? 1 : -1);
                            stWindow.hiddenK = (stWindow.hiddenK + steps + 12) % 12;
                            stWindow.forceNewNotes = 2;
                            resolutionWaves.push(new ResolutionWave(cx, cy, Math.min(width, height) * 0.45, 42));
                            showToast(currentLang === 'ja' ? '⚡ 隠れた調が転調！' : '⚡ HIDDEN KEY SHIFTED!', '#fbbf24');
                        }
                    } else {
                        combo = 0; stWindow.lives--;
                        playErrorBuzz();
                        showToast('OUTSIDE WINDOW!', '#fb7185');
                        if (stWindow.lives <= 0) {
                            const msg = currentLang === 'ja'
                                ? `解決数: ${stWindow.resolved}<br>最終スコア: ${score.toLocaleString()} pts (最大コンボ: ${maxCombo})`
                                : `Notes Caught: ${stWindow.resolved}<br>Final Score: ${score.toLocaleString()} pts (Max Combo: ${maxCombo})`;
                            endGame('GAME OVER', msg);
                        }
                    }
                    updateMissionUI();
                    updateHUD();
                }
            }
        } else if (gameMode === 'domino') {
            stDomino.timeLeft -= dt;
            if (stDomino.timeLeft <= 0) {
                stDomino.timeLeft = 0;
                stDomino.dragging = false;
                stDomino.chain = [];
                const msg = currentLang === 'ja'
                    ? `消去チェーン数: ${stDomino.clearedChains}<br>最終スコア: ${score.toLocaleString()} pts`
                    : `Chains Cleared: ${stDomino.clearedChains}<br>Final Score: ${score.toLocaleString()} pts`;
                endGame('TIME UP!', msg);
            }
            updateHUD();
        } else if (gameMode === 'reflector') {
            stReflector.spawnTimer -= dt;
            if (stReflector.spawnTimer <= 0) {
                if (stReflector.orbs.length < 3) spawnReflectorOrb();
                stReflector.spawnTimer = Math.max(1.35, 2.5 - stReflector.resolved * 0.03);
            }
            const hitCoreR = getTonicRadius() + getUnifiedOrbRadius() * 0.85;
            const refStartDist = Math.min(width * 0.45, height * 0.39);
            for (let i = stReflector.orbs.length - 1; i >= 0; i--) {
                const o = stReflector.orbs[i];
                o.elapsed += dt;
                const prog = Math.min(1, o.elapsed / o.travel);
                o.dist = refStartDist - prog * (refStartDist - hitCoreR);
                if (o.elapsed >= o.travel) {
                    const { cx, cy } = expRingGeom();
                    burstOrb(cx + Math.cos(o.ang) * o.dist, cy + Math.sin(o.ang) * o.dist, getNoteHue(o.noteIdx), 24);
                    stReflector.orbs.splice(i, 1);
                    combo = 0; stReflector.altMult = 1.0; stReflector.lastType = null;
                    stReflector.lives--;
                    playErrorBuzz();
                    showToast('CORE HIT!', '#fb7185');
                    if (stReflector.lives <= 0) {
                        const msg = currentLang === 'ja'
                            ? `撃墜数: ${stReflector.resolved}<br>最終スコア: ${score.toLocaleString()} pts (最大コンボ: ${maxCombo})`
                            : `Deflected: ${stReflector.resolved}<br>Final Score: ${score.toLocaleString()} pts (Max Combo: ${maxCombo})`;
                        endGame('GAME OVER', msg);
                    }
                    updateMissionUI();
                    updateHUD();
                }
            }
            stReflector.lasers = stReflector.lasers.filter(l => { l.life -= dt * 3.2; return l.life > 0; });
        }
        updateHUD();
    }

    if (glBg.ready) {
        const bgDpr = Math.min(window.devicePixelRatio || 1, 2);
        glBg.render(now * 0.001, getNoteHue(currentRoot), tonicPulse, tonicPos.x, tonicPos.y, bgDpr);
        ctx.save();
        ctx.globalCompositeOperation = 'destination-out';
        ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
    } else {
        ctx.fillStyle = 'rgba(2, 3, 8, 0.36)';
        ctx.fillRect(0, 0, width, height);
    }

    for (const s of farFieldStars) s.draw(ctx);
    for (const n of farSpaceNebulas) {
        if (!isPaused) n.update();
        n.draw(ctx);
    }
    drawOrbitalGuides(ctx);
    for (const rip of gravityRipples) {
        if (!isPaused) rip.update(dt);
        rip.draw(ctx);
    }

    if (gameMode === 'timing') {
        const ringR = getTimingRingRadius();
        ctx.save();
        ctx.beginPath();
        ctx.arc(tonicPos.x, tonicPos.y, ringR, 0, Math.PI * 2);
        ctx.setLineDash([7, 7]);
        ctx.strokeStyle = 'rgba(94, 234, 212, 0.55)';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
    }

    if (gameMode === 'survival' && activeNotes.length >= 2) {
        ctx.save();
        for (let i = 0; i < activeNotes.length; i++) {
            for (let j = i + 1; j < activeNotes.length; j++) {
                const o1 = activeNotes[i], o2 = activeNotes[j];
                const diff = Math.abs(o1.noteIndex - o2.noteIndex);
                const semi = diff > 6 ? 12 - diff : diff;
                if (semi === 1 || semi === 6) {
                    ctx.beginPath();
                    ctx.moveTo(o1.x, o1.y);
                    ctx.lineTo(o2.x, o2.y);
                    ctx.strokeStyle = 'rgba(251, 113, 133, 0.42)';
                    ctx.lineWidth = 1.4;
                    ctx.stroke();
                }
            }
        }
        ctx.restore();
    }

    for (let i = resolutionWaves.length - 1; i >= 0; i--) {
        if (!isPaused) resolutionWaves[i].update(dtScale);
        if (resolutionWaves[i].alpha <= 0) resolutionWaves.splice(i, 1);
        else resolutionWaves[i].draw(ctx);
    }

    for (let i = activeNotes.length - 1; i >= 0; i--) {
        if (hasStarted && !isPaused && !isGameOver) activeNotes[i].update(dtScale);
        if (activeNotes[i].life <= 0) activeNotes.splice(i, 1);
        else activeNotes[i].draw(ctx);
    }

    for (let i = particles.length - 1; i >= 0; i--) {
        if (!isPaused) particles[i].update(dtScale);
        if (particles[i].alpha <= 0) particles.splice(i, 1);
        else particles[i].draw(ctx);
    }

    if (isExpMode()) {
        const { cx, cy, ringR, orbR } = expRingGeom();
        ctx.save();
        ctx.beginPath(); ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)'; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.restore();

        if (gameMode === 'window') {
        const { cx, cy, ringR, orbR } = expRingGeom();
        // Sector arc covering k-1 .. k+5 — open-mouthed harmonic receiver cradle (absorbs incoming notes)
        const startAng = ((stWindow.winK - 1 - 0.45) / 12) * Math.PI * 2 - Math.PI / 2;
        const endAng = ((stWindow.winK + 5 + 0.45) / 12) * Math.PI * 2 - Math.PI / 2;
        const cradleR = Math.max(24, ringR - orbR * 1.18);
        const zoneOuterR = ringR + orbR * 1.15;
        const pulse = 0.88 + 0.12 * Math.sin(time * 0.08);
        ctx.save();

        // Soft welcoming absorption aura open to the outside
        const recvGrad = ctx.createRadialGradient(cx, cy, cradleR, cx, cy, zoneOuterR);
        recvGrad.addColorStop(0, `rgba(94, 234, 212, ${0.24 * pulse})`);
        recvGrad.addColorStop(0.55, `rgba(56, 189, 248, ${0.12 * pulse})`);
        recvGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.beginPath();
        ctx.arc(cx, cy, zoneOuterR, startAng, endAng);
        ctx.arc(cx, cy, cradleR, endAng, startAng, true);
        ctx.closePath();
        ctx.fillStyle = recvGrad;
        ctx.fill();

        // Inner glowing receiver cradle arc (catches notes from behind the planets)
        ctx.globalCompositeOperation = 'lighter';
        const segs = 48;
        ctx.beginPath();
        for (let sIdx = 0; sIdx <= segs; sIdx++) {
            const u = sIdx / segs;
            const a = startAng + (endAng - startAng) * u;
            const rC = cradleR - Math.sin(u * Math.PI) * (orbR * 0.25);
            const x = cx + Math.cos(a) * rC, y = cy + Math.sin(a) * rC;
            if (sIdx === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(94, 234, 212, ${0.32 * pulse})`;
        ctx.lineWidth = 8;
        ctx.lineCap = 'round';
        ctx.stroke();
        ctx.strokeStyle = `rgba(186, 230, 253, ${0.9 * pulse})`;
        ctx.lineWidth = 2.2;
        ctx.stroke();

        // Subtle inward-flowing ripple arc showing absorption direction
        const flowPhase = (time * 0.028) % 1;
        const flowR = zoneOuterR - flowPhase * (zoneOuterR - cradleR);
        ctx.beginPath();
        ctx.arc(cx, cy, flowR, startAng + 0.06, endAng - 0.06);
        ctx.strokeStyle = `rgba(94, 234, 212, ${(1 - flowPhase) * 0.28})`;
        ctx.lineWidth = 1.4;
        ctx.stroke();

        // Glowing receiver tips at startAng & endAng
        for (const tipAng of [startAng, endAng]) {
            const tx = cx + Math.cos(tipAng) * cradleR, ty = cy + Math.sin(tipAng) * cradleR;
            const tipGrad = ctx.createRadialGradient(tx, ty, 0, tx, ty, 8);
            tipGrad.addColorStop(0, '#ffffff');
            tipGrad.addColorStop(0.45, 'rgba(94, 234, 212, 0.85)');
            tipGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
            ctx.beginPath();
            ctx.arc(tx, ty, 8, 0, Math.PI * 2);
            ctx.fillStyle = tipGrad;
            ctx.fill();
        }

        ctx.globalCompositeOperation = 'source-over';
        ctx.beginPath(); ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255,255,255,0.09)'; ctx.lineWidth = 1.2; ctx.stroke();
        ctx.restore();

        for (let i = 0; i < 12; i++) {
            const ang = (i / 12) * Math.PI * 2 - Math.PI / 2;
            const nx = cx + Math.cos(ang) * ringR, ny = cy + Math.sin(ang) * ringR;
            const nIdx = circleOfFifthsOrder[i];
            const inWin = isInsideKeyWindow(i, stWindow.winK);
            drawExpOrb(nx, ny, orbR * 0.92, getNoteHue(nIdx), noteNames[nIdx], inWin ? 1.0 : 0.28, '', inWin);
        }

        // Incoming notes from outer space to ringR (guarantee >=110px visible travel even on 375x667)
        const outerR = Math.max(ringR + 110, Math.min(width, height) * 0.48);
        for (const n of stWindow.notes) {
            if (n.elapsed < 0) continue;
            const prog = Math.min(1, n.elapsed / n.travel);
            const dist = outerR - prog * (outerR - ringR);
            const ang = (n.fifthIdx / 12) * Math.PI * 2 - Math.PI / 2;
            const nx = cx + Math.cos(ang) * dist, ny = cy + Math.sin(ang) * dist;
            drawExpOrb(nx, ny, orbR, getNoteHue(n.noteIdx), noteNames[n.noteIdx], 1, '', true);
        }
    } else if (gameMode === 'domino') {
        const { left, top, boardSize, cellSize } = dominoGridGeom();
        ctx.save();
        ctx.fillStyle = 'rgba(10, 14, 26, 0.65)';
        ctx.strokeStyle = 'rgba(255,255,255,0.14)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(left - 10, top - 10, boardSize + 20, boardSize + 20, 18);
        ctx.fill(); ctx.stroke();
        ctx.restore();

        // Selected chain connecting line
        if (stDomino.chain.length > 1) {
            ctx.save();
            ctx.strokeStyle = 'rgba(94, 234, 212, 0.78)';
            ctx.lineWidth = 5;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.beginPath();
            stDomino.chain.forEach((cell, idx) => {
                const x = left + (cell.c + 0.5) * cellSize;
                const y = top + (cell.r + 0.5) * cellSize;
                if (idx === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
            });
            ctx.stroke();
            ctx.restore();
        }

        const orbR = cellSize * 0.36;
        for (let r = 0; r < 5; r++) {
            for (let c = 0; c < 5; c++) {
                const cell = stDomino.board[r][c];
                if (!cell) continue;
                const x = left + (c + 0.5) * cellSize;
                const y = top + (r + 0.5) * cellSize;
                const nIdx = circleOfFifthsOrder[cell.fifthIdx];
                const label = noteNames[nIdx] + (cell.isTonic ? '' : '7');
                const inChain = stDomino.chain.some(s => s.r === r && s.c === c);
                if (cell.isTonic) {
                    ctx.save();
                    ctx.beginPath();
                    ctx.arc(x, y, orbR * 1.18, 0, Math.PI * 2);
                    ctx.strokeStyle = 'rgba(251, 191, 36, 0.75)';
                    ctx.lineWidth = 2.2;
                    ctx.setLineDash([4, 4]);
                    ctx.stroke();
                    ctx.restore();
                }
                drawExpOrb(x, y, orbR, getNoteHue(nIdx), label, 1, cell.isTonic ? 'TONIC' : '', inChain);
            }
        }
    } else if (gameMode === 'reflector') {
        const { cx, cy, ringR, orbR } = expRingGeom();
        ctx.save();
        ctx.beginPath(); ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255,255,255,0.1)'; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.restore();

        drawExpOrb(cx, cy, getTonicRadius(), 'silver', 'CORE', 1, `${stReflector.lives}♥`, true);
        for (let i = 0; i < 12; i++) {
            const ang = (i / 12) * Math.PI * 2 - Math.PI / 2;
            const nIdx = circleOfFifthsOrder[i];
            drawExpOrb(cx + Math.cos(ang) * ringR, cy + Math.sin(ang) * ringR, orbR, getNoteHue(nIdx), noteNames[nIdx]);
        }
        for (const o of stReflector.orbs) {
            const ox = cx + Math.cos(o.ang) * o.dist, oy = cy + Math.sin(o.ang) * o.dist;
            drawExpOrb(ox, oy, orbR, getNoteHue(o.noteIdx), `${noteNames[o.noteIdx]}7`, 1, '', true);
        }
        for (const l of stReflector.lasers) {
            const t = 1 - l.life;
            const dx = l.x2 - l.x1, dy = l.y2 - l.y1;
            const len = Math.hypot(dx, dy) || 1;
            const ux = dx / len, uy = dy / len;
            const nxVec = -uy, nyVec = ux;

            ctx.save();
            ctx.globalCompositeOperation = 'lighter';

            // Outer soft plasma bloom
            ctx.globalAlpha = l.life * 0.38;
            ctx.strokeStyle = getHsla(l.hue, 98, 62, 1);
            ctx.lineWidth = 10 * l.life;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(l.x1, l.y1);
            ctx.lineTo(l.x2, l.y2);
            ctx.stroke();

            // Crisp white-hot core beam
            ctx.globalAlpha = l.life * 0.95;
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2.2 * l.life;
            ctx.beginPath();
            ctx.moveTo(l.x1, l.y1);
            ctx.lineTo(l.x2, l.y2);
            ctx.stroke();

            // Harmonic resonance ribbon(s): single wave for normal, dual helix for tritone
            const strands = l.isTritone ? [1, -1] : [1];
            const waves = l.isTritone ? 5 : 3;
            const amp = (l.isTritone ? 11 : 7) * l.life;
            for (const sign of strands) {
                ctx.globalAlpha = l.life * 0.78;
                ctx.strokeStyle = getHsla(l.isTritone ? (l.hue + 40) % 360 : l.hue, 100, 76, 1);
                ctx.lineWidth = 1.6 * l.life;
                ctx.beginPath();
                const steps = 28;
                for (let sIdx = 0; sIdx <= steps; sIdx++) {
                    const u = sIdx / steps;
                    const env = Math.sin(u * Math.PI);
                    const off = sign * env * Math.sin(u * Math.PI * waves - t * 14) * amp;
                    const sx = l.x1 + dx * u + nxVec * off;
                    const sy = l.y1 + dy * u + nyVec * off;
                    if (sIdx === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
                }
                ctx.stroke();
            }

            // Traveling photon bolt + impact shockwave ring
            const bx = l.x1 + dx * Math.min(1, t * 1.45);
            const by = l.y1 + dy * Math.min(1, t * 1.45);
            const bGrad = ctx.createRadialGradient(bx, by, 0, bx, by, 13 * l.life);
            bGrad.addColorStop(0, '#ffffff');
            bGrad.addColorStop(0.45, getHsla(l.hue, 100, 74, 0.9));
            bGrad.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.globalAlpha = 1;
            ctx.beginPath();
            ctx.arc(bx, by, 13 * l.life, 0, Math.PI * 2);
            ctx.fillStyle = bGrad;
            ctx.fill();

            ctx.globalAlpha = l.life * 0.7;
            ctx.strokeStyle = getHsla(l.hue, 98, 72, 1);
            ctx.lineWidth = 2.2 * l.life;
            ctx.beginPath();
            ctx.arc(l.x2, l.y2, 10 + t * 34, 0, Math.PI * 2);
            ctx.stroke();

            ctx.restore();
        }
    } else if (gameMode === 'bridge') {
        const { cx, cy, ringR, orbR } = expRingGeom();
        ctx.save();
        ctx.beginPath(); ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255,255,255,0.09)'; ctx.lineWidth = 1.4; ctx.stroke();
        ctx.restore();

        // Draw built bridges along visited path
        if (stBridge.visited.length > 1) {
            ctx.save();
            ctx.strokeStyle = 'rgba(94, 234, 212, 0.72)';
            ctx.lineWidth = 3.5;
            ctx.beginPath();
            stBridge.visited.forEach((k, idx) => {
                const ang = (k / 12) * Math.PI * 2 - Math.PI / 2;
                const x = cx + Math.cos(ang) * ringR, y = cy + Math.sin(ang) * ringR;
                if (idx === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
            });
            ctx.stroke();
            ctx.restore();
        }

        for (let i = 0; i < 12; i++) {
            const ang = (i / 12) * Math.PI * 2 - Math.PI / 2;
            const nx = cx + Math.cos(ang) * ringR, ny = cy + Math.sin(ang) * ringR;
            const nIdx = circleOfFifthsOrder[i];
            const isCur = i === stBridge.currentKey;
            const isTgt = i === stBridge.targetKey;
            const isSel = i === stBridge.selectedIsland;
            const d = circleDist(stBridge.currentKey, i);
            const isReachable = d === 1 || d === 2;
            const badge = isCur ? 'YOU' : (isTgt ? 'GOAL' : (isReachable ? `d${d}` : ''));
            drawExpOrb(nx, ny, orbR, getNoteHue(nIdx), noteNames[nIdx], (isCur || isTgt || isReachable) ? 1.0 : 0.35, badge, isCur || isSel || isTgt);
        }
        } else if (gameMode === 'mod') {
            const kNote = circleOfFifthsOrder[expMod.keyFifthIdx];
            const coreR = getTonicRadius();
            if (expMod.modTimer <= 3.0 && expMod.modTimer > 0) {
                const frac = expMod.modTimer / 3.0;
                ctx.save();
                ctx.beginPath();
                ctx.arc(cx, cy, coreR + 12, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac);
                ctx.strokeStyle = '#fbbf24';
                ctx.lineWidth = 3.5;
                ctx.stroke();
                ctx.fillStyle = '#fbbf24';
                ctx.font = '800 13px "JetBrains Mono", monospace';
                ctx.textAlign = 'center';
                ctx.fillText(`NEXT: ${noteNames[circleOfFifthsOrder[expMod.nextKeyFifthIdx]]} (${Math.ceil(expMod.modTimer)})`, cx, cy - coreR - 20);
                ctx.restore();
            }
            drawExpOrb(cx, cy, coreR, getNoteHue(kNote), noteNames[kNote], 1, '', true);
            for (const a of expMod.asteroids) {
                drawExpOrb(cx + Math.cos(a.ang) * a.dist, cy + Math.sin(a.ang) * a.dist, orbR, getNoteHue(a.noteIdx), a.name);
            }
        } else if (gameMode === 'hunter') {
            drawExpOrb(cx, cy, getTonicRadius(), 'silver', 'CORE', 1, `${expHunter.lives}♥`, true);
            ctx.save();
            ctx.fillStyle = 'rgba(148, 163, 184, 0.72)';
            ctx.font = '700 11px "JetBrains Mono", monospace';
            ctx.textAlign = 'center';
            ctx.fillText('↺ ♭ (CCW)   |   ♯ (CW) ↻', cx, cy - ringR - 28);
            ctx.restore();
            for (let i = 0; i < 12; i++) {
                const ang = (i / 12) * Math.PI * 2 - Math.PI / 2 + expHunter.rot;
                const nIdx = circleOfFifthsOrder[i];
                drawExpOrb(cx + Math.cos(ang) * ringR, cy + Math.sin(ang) * ringR, orbR, getNoteHue(nIdx), noteNames[nIdx], 1, i === 0 ? '0♯/♭' : '');
            }
            for (const c of expHunter.comets) {
                drawExpOrb(cx + Math.cos(c.ang) * c.dist, cy + Math.sin(c.ang) * c.dist, orbR, 'silver', c.label);
            }
            for (const l of expHunter.lasers) {
                ctx.save(); ctx.globalAlpha = l.life; ctx.strokeStyle = l.color; ctx.lineWidth = 3;
                ctx.beginPath(); ctx.moveTo(l.x1, l.y1); ctx.lineTo(l.x2, l.y2); ctx.stroke(); ctx.restore();
            }
        } else if (gameMode === 'detective') {
            for (let i = 0; i < 12; i++) {
                const ang = (i / 12) * Math.PI * 2 - Math.PI / 2;
                const nIdx = circleOfFifthsOrder[i];
                const out = expDet.ruledOut[i];
                drawExpOrb(cx + Math.cos(ang) * ringR, cy + Math.sin(ang) * ringR, orbR, out ? 220 : getNoteHue(nIdx), noteNames[nIdx], out ? 0.28 : 1);
            }
        }
    } else {
        drawTonicStar(ctx);
        if (gameMode === 'survival' && modulationEnabled && hasStarted && !isGameOver) {
            const rem = nextSurvivalModTime - survivalTime;
            if (rem <= 3.0 && rem > 0) {
                const coreR = getTonicRadius();
                ctx.save();
                ctx.beginPath();
                ctx.arc(tonicPos.x, tonicPos.y, coreR + 14, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (rem / 3.0));
                ctx.strokeStyle = '#fbbf24';
                ctx.lineWidth = 3.5;
                ctx.stroke();
                ctx.fillStyle = '#fbbf24';
                ctx.font = '800 13px "JetBrains Mono", monospace';
                ctx.textAlign = 'center';
                ctx.fillText(`MODULATION IN ${Math.ceil(rem)}`, tonicPos.x, tonicPos.y - coreR - 22);
                ctx.restore();
            }
        }
    }
}

function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    tonicPos = { x: width / 2, y: height / 2 + 28 };
    glBg.resize(width, height, Math.min(window.devicePixelRatio || 1, 2));
    buildCirclePalette();
}

function buildCirclePalette() {
    const oldBtns = padWrapper.querySelectorAll('.palette-note-btn');
    oldBtns.forEach(b => b.remove());

    const isMobile = window.innerWidth <= 640;
    const radius = isMobile ? 52 : 69;
    const halfBtn = isMobile ? 11 : 14;

    circleOfFifthsOrder.forEach((noteIdx, i) => {
        const hue = getNoteHue(noteIdx);
        const btn = document.createElement('button');
        btn.className = 'palette-note-btn';
        btn.dataset.note = String(noteIdx);
        if (noteNames[noteIdx].includes('/')) {
            const [sharp, flat] = noteNames[noteIdx].split('/');
            btn.innerHTML = `<span>${sharp}<br>${flat}</span>`;
            btn.style.fontSize = window.innerWidth <= 640 ? '0.42rem' : '0.48rem';
        } else {
            btn.textContent = noteNames[noteIdx];
        }
        const angle = (i / 12) * Math.PI * 2 - Math.PI / 2;
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;
        btn.style.left = `calc(50% + ${x}px - ${halfBtn}px)`;
        btn.style.top = `calc(50% + ${y}px - ${halfBtn}px)`;
        btn.style.background = `radial-gradient(circle at center, hsla(${hue}, 95%, 64%, 0.9), hsla(${hue}, 90%, 38%, 0.85))`;

        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (gameMode === 'survival') {
                if (performance.now() < nextShotAt) return;
                nextShotAt = performance.now() + 350;
            }
            if (gameMode !== 'timing') spawnOrb(noteIdx);
        });
        padWrapper.appendChild(btn);
    });
    highlightPaletteTargets(gameMode !== 'puzzle');
}

function syncCenterIndicator() {
    const el = document.getElementById('circle-center-indicator');
    el.textContent = noteNames[currentRoot];
    el.style.fontSize = noteNames[currentRoot].length > 3 ? '0.62rem' : '0.85rem';
    const c = getCircleColor(currentRoot);
    el.style.color = c;
    el.style.borderColor = getCircleColor(currentRoot, 0.5);
}

function initApp() {
    const rootSelect = document.getElementById('root-select');
    const modeSelect = document.getElementById('mode-select');
    const startRootSelect = document.getElementById('start-root-select');
    const startScaleSelect = document.getElementById('start-scale-select');

    startRootSelect.add(new Option(i18n[currentLang].randomTonic, 'random'));
    noteNames.forEach((n, i) => {
        rootSelect.add(new Option(n, i));
        startRootSelect.add(new Option(n, i));
    });
    Object.keys(modesData).forEach(m => {
        modeSelect.add(new Option(m, m));
        startScaleSelect.add(new Option(m, m));
    });
    modeSelect.value = currentModeName;
    startRootSelect.value = startRootChoice;
    startScaleSelect.value = startScaleChoice;
    enhanceSelect(rootSelect);
    enhanceSelect(modeSelect);
    enhanceSelect(startRootSelect);
    enhanceSelect(startScaleSelect);

    startRootSelect.addEventListener('change', (e) => {
        startRootChoice = e.target.value;
    });
    startScaleSelect.addEventListener('change', (e) => {
        startScaleChoice = e.target.value;
    });
    document.getElementById('btn-modulation-toggle').addEventListener('click', (e) => {
        modulationEnabled = !modulationEnabled;
        e.currentTarget.classList.toggle('on', modulationEnabled);
        e.currentTarget.textContent = modulationEnabled ? 'ON' : 'OFF';
    });
    document.querySelectorAll('.chord-seg-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const nextSize = parseInt(btn.dataset.chordSize, 10) === 4 ? 4 : 3;
            setChordSize(nextSize);
        });
    });

    rootSelect.addEventListener('change', (e) => {
        currentRoot = parseInt(e.target.value, 10);
        syncCenterIndicator();
        updateKeyBadge();
        updateMissionUI();
        if (gameMode === 'puzzle') pickNextTargetChord();
    });
    modeSelect.addEventListener('change', (e) => {
        currentModeName = e.target.value;
        updateKeyBadge();
        if (gameMode === 'puzzle') pickNextTargetChord();
    });
    document.getElementById('gravity-slider').addEventListener('input', (e) => {
        globalGravityMult = parseFloat(e.target.value);
        document.getElementById('grav-val-text').textContent = globalGravityMult.toFixed(2);
    });

    document.querySelectorAll('.mode-btn').forEach(btn => {
        btn.addEventListener('click', () => switchGameMode(btn.dataset.mode, true));
    });

    document.querySelectorAll('.start-mode-card').forEach(card => {
        card.addEventListener('click', () => switchGameMode(card.dataset.mode, true));
    });

    document.getElementById('btn-toggle-panel').addEventListener('click', () => {
        document.getElementById('ui-panel').classList.toggle('hidden');
    });
    document.getElementById('btn-close-panel').addEventListener('click', () => {
        document.getElementById('ui-panel').classList.add('hidden');
    });

    document.getElementById('btn-lang').addEventListener('click', () => {
        applyLanguage(currentLang === 'ja' ? 'en' : 'ja');
    });

    [modalLangToggle, startLangToggle, document.getElementById('title-lang-toggle')].forEach(group => {
        group.querySelectorAll('.lang-pill').forEach(pill => {
            pill.addEventListener('click', () => applyLanguage(pill.dataset.lang));
        });
    });

    document.getElementById('btn-mute').addEventListener('click', (e) => {
        initAudio();
        isMuted = !isMuted;
        e.currentTarget.classList.toggle('muted', isMuted);
        document.getElementById('icon-sound-on').style.display = isMuted ? 'none' : 'block';
        document.getElementById('icon-sound-off').style.display = isMuted ? 'block' : 'none';
    });

    document.getElementById('btn-pause').addEventListener('click', () => {
        if (isGameOver || !hasStarted || isCountingDown) return;
        setPaused(!isPaused);
        if (isPaused) document.getElementById('ui-panel').classList.add('hidden');
    });
    btnTopPause.addEventListener('click', () => {
        setPaused(!isPaused);
    });
    document.getElementById('btn-pause-resume').addEventListener('click', () => {
        setPaused(false);
    });
    document.getElementById('btn-pause-restart').addEventListener('click', () => {
        setPaused(false);
        resetCurrentMode(false);
        beginPlay();
    });
    document.getElementById('btn-pause-menu').addEventListener('click', () => {
        setPaused(false);
        resetCurrentMode(true);
    });

    document.getElementById('btn-restart-mode').addEventListener('click', () => {
        document.getElementById('ui-panel').classList.add('hidden');
        resetCurrentMode(true);
    });

    const titleOverlay = document.getElementById('title-overlay');
    function enterModeSelectFromTitle() {
        initAudio();
        [0, 7, 2, 4].forEach((n, idx) => {
            setTimeout(() => playTone(noteFrequencies[n] * (idx === 3 ? 2 : 1), 'sine', 0.32, 0.09), idx * 55);
        });
        titleOverlay.classList.add('hidden');
    }
    document.getElementById('btn-arcade-start').addEventListener('click', enterModeSelectFromTitle);
    document.getElementById('btn-back-title').addEventListener('click', () => {
        titleOverlay.classList.remove('hidden');
    });
    document.getElementById('btn-game-start').addEventListener('click', beginPlay);
    document.getElementById('btn-account').addEventListener('click', showAccountModal);
    document.getElementById('btn-start-account').addEventListener('click', showAccountModal);
    document.getElementById('btn-start-ranking').addEventListener('click', showRankingModal);
    document.getElementById('btn-ranking').addEventListener('click', showRankingModal);
    document.getElementById('btn-start-guide').addEventListener('click', showHelpModal);
    document.getElementById('btn-title-privacy').addEventListener('click', showPrivacyModal);
    document.getElementById('btn-start-privacy').addEventListener('click', showPrivacyModal);
    document.getElementById('btn-help').addEventListener('click', showHelpModal);

    modalPrimaryBtn.addEventListener('click', () => {
        modalOverlay.classList.remove('open');
        if (isGameOver) {
            resetCurrentMode(true);
        } else {
            setPaused(false);
        }
    });

    document.getElementById('btn-resolve-hit').addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        handleTimingHit();
    });

    canvas.addEventListener('mousedown', () => {
        if (gameMode === 'timing') handleTimingHit();
    });
    canvas.addEventListener('touchstart', (e) => {
        if (gameMode === 'timing') {
            e.preventDefault();
            handleTimingHit();
        }
    }, { passive: false });

function getDominoCellAt(px, py) {
    const { left, top, boardSize, cellSize } = dominoGridGeom();
    if (px < left || px > left + boardSize || py < top || py > top + boardSize) return null;
    const c = Math.floor((px - left) / cellSize);
    const r = Math.floor((py - top) / cellSize);
    if (r < 0 || r >= 5 || c < 0 || c >= 5) return null;
    return stDomino.board[r][c];
}
    document.getElementById('btn-det-play').addEventListener('click', replayExpDetClues);
    document.getElementById('btn-det-hint').addEventListener('click', () => {
        if (expDet.revealed < expDet.prog.length) {
            expDet.revealed++;
            syncExpBottomBar(); updateMissionUI();
        }
    });
    document.getElementById('btn-det-memo').addEventListener('click', () => {
        expDet.memoMode = !expDet.memoMode;
        syncExpBottomBar(); updateMissionUI();
    });

    canvas.addEventListener('pointerdown', (e) => {
        if (!hasStarted || isPaused || isGameOver || !isExpMode()) return;
        const rect = canvas.getBoundingClientRect();
        const px = e.clientX - rect.left, py = e.clientY - rect.top;
        const { cx, cy, ringR, orbR } = expRingGeom();
        const hitR = Math.max(30, orbR * 1.15);

        if (gameMode === 'mod') {
            for (let i = expMod.asteroids.length - 1; i >= 0; i--) {
                const a = expMod.asteroids[i];
                if (Math.hypot(px - (cx + Math.cos(a.ang) * a.dist), py - (cy + Math.sin(a.ang) * a.dist)) <= hitR) {
                    burstOrb(cx + Math.cos(a.ang) * a.dist, cy + Math.sin(a.ang) * a.dist, getNoteHue(a.noteIdx), 24);
                    expMod.asteroids.splice(i, 1);
                    if (!chordMatchesFifthKey(a.name, expMod.keyFifthIdx)) {
                        combo++; maxCombo = Math.max(maxCombo, combo);
                        const pts = 100 + Math.min(combo * 15, 150);
                        score += pts; playExpTriad(a.noteIdx, a.quality || a.isMinor);
                        showToast(`PURGED! +${pts}`, '#5eead4');
                    } else {
                        combo = 0; expMod.lives--;
                        playErrorBuzz(); showToast('THAT WAS DIATONIC!', '#fb7185');
                        if (expMod.lives <= 0) endGame('GAME OVER', `Score: ${score.toLocaleString()} pts`);
                    }
                    updateHUD(); return;
                }
            }
            return;
        }

        if (gameMode === 'window') {
            rotateKeyWindow(px < width / 2 ? -1 : 1);
            return;
        }

        if (gameMode === 'domino') {
            const cell = getDominoCellAt(px, py);
            if (cell) {
                stDomino.dragging = true;
                stDomino.chain = [cell];
                playTriad(circleOfFifthsOrder[cell.fifthIdx], cell.isTonic ? 'maj' : '7');
                updateMissionUI();
            }
            return;
        }

        const rotOff = gameMode === 'hunter' ? expHunter.rot : 0;
        for (let i = 0; i < 12; i++) {
            const ang = (i / 12) * Math.PI * 2 - Math.PI / 2 + rotOff;
            const nx = cx + Math.cos(ang) * ringR, ny = cy + Math.sin(ang) * ringR;
            if (Math.hypot(px - nx, py - ny) <= hitR) {
                if (gameMode === 'hunter') {
                    const matchIdx = expHunter.comets.findIndex(c => c.ansFifthIdx === i);
                    if (matchIdx !== -1) {
                        const c = expHunter.comets[matchIdx];
                        const tx = cx + Math.cos(c.ang) * c.dist, ty = cy + Math.sin(c.ang) * c.dist;
                        expHunter.lasers.push({ x1: nx, y1: ny, x2: tx, y2: ty, life: 1, color: '#5eead4' });
                        burstOrb(tx, ty, 'silver', 26);
                        expHunter.comets.splice(matchIdx, 1);
                        combo++; maxCombo = Math.max(maxCombo, combo);
                        const pts = 120 + Math.min(combo * 15, 180);
                        score += pts; playExpTriad(circleOfFifthsOrder[i]);
                        showToast(`INTERCEPT! +${pts}`, '#5eead4');
                    } else {
                        combo = 0; expHunter.lives--;
                        playErrorBuzz(); showToast('MISFIRE!', '#fb7185');
                        if (expHunter.lives <= 0) endGame('GAME OVER', `Score: ${score.toLocaleString()} pts`);
                    }
                    updateHUD();
                } else if (gameMode === 'detective') {
                    if (expDet.memoMode) { expDet.ruledOut[i] = !expDet.ruledOut[i]; return; }
                    if (i === expDet.secretKey) {
                        const pts = Math.max(100, 500 - (expDet.revealed - 1) * 100);
                        score += pts; expDet.caseNum++;
                        playExpTriad(circleOfFifthsOrder[i]);
                        showToast(`CASE SOLVED! +${pts}`, '#5eead4');
                        nextExpDetCase(); syncExpBottomBar(); updateMissionUI(); updateHUD();
                    } else {
                        expDet.lives--; expDet.ruledOut[i] = true;
                        playErrorBuzz(); showToast('WRONG KEY!', '#fb7185');
                        if (expDet.lives <= 0) endGame('GAME OVER', `Score: ${score.toLocaleString()} pts`);
                        updateHUD();
                    }
                } else if (gameMode === 'reflector') {
                    const matchIdx = stReflector.orbs.findIndex(o => {
                        const normalAns = (o.xFifthIdx + 11) % 12;
                        const tritoneAns = (normalAns + 6) % 12;
                        return i === normalAns || i === tritoneAns;
                    });
                    if (matchIdx !== -1) {
                        const o = stReflector.orbs[matchIdx];
                        const normalAns = (o.xFifthIdx + 11) % 12;
                        const resType = (i === normalAns) ? 'normal' : 'tritone';
                        if (stReflector.lastType && stReflector.lastType !== resType) {
                            stReflector.altMult = Math.min(5.0, stReflector.altMult + 0.5);
                        } else if (stReflector.lastType === resType) {
                            stReflector.altMult = 1.0;
                        }
                        stReflector.lastType = resType;
                        combo++; maxCombo = Math.max(maxCombo, combo);
                        stReflector.resolved++;
                        const pts = Math.round((150 + Math.min(combo * 15, 150)) * stReflector.altMult);
                        score += pts;
                        const tx = cx + Math.cos(o.ang) * o.dist, ty = cy + Math.sin(o.ang) * o.dist;
                        stReflector.lasers.push({
                            x1: nx, y1: ny, x2: tx, y2: ty,
                            life: 1,
                            hue: getNoteHue(circleOfFifthsOrder[i]),
                            isTritone: resType === 'tritone'
                        });
                        burstOrb(tx, ty, getNoteHue(circleOfFifthsOrder[i]), 26);
                        stReflector.orbs.splice(matchIdx, 1);
                        showToast(`${resType === 'tritone' ? 'TRITONE' : 'NORMAL'} ×${stReflector.altMult.toFixed(1)}! +${pts}`, resType === 'tritone' ? '#c084fc' : '#5eead4');
                        playTriad(o.noteIdx, '7', 0);
                        playTriad(circleOfFifthsOrder[i], 'maj', 0.26);
                    } else {
                        combo = 0; stReflector.altMult = 1.0; stReflector.lastType = null;
                        stReflector.lives--;
                        playErrorBuzz(); showToast('WRONG RESOLUTION!', '#fb7185');
                        if (stReflector.lives <= 0) {
                            const sum = currentLang === 'ja'
                                ? `撃墜数: ${stReflector.resolved}<br>最終スコア: ${score.toLocaleString()} pts (最大コンボ ${maxCombo})`
                                : `Deflected: ${stReflector.resolved}<br>Final Score: ${score.toLocaleString()} pts (Max Combo ${maxCombo})`;
                            endGame('GAME OVER', sum);
                        }
                    }
                    updateHUD(); updateMissionUI();
                } else if (gameMode === 'bridge') {
                    const d = circleDist(stBridge.currentKey, i);
                    if (d === 1 || d === 2) {
                        stBridge.selectedIsland = i;
                        stBridge.choices = buildPivotChoices(stBridge.currentKey, i);
                        playTriad(circleOfFifthsOrder[i], 'maj');
                        syncExpBottomBar();
                    }
                }
                return;
            }
        }
    });

    canvas.addEventListener('pointermove', (e) => {
        if (gameMode !== 'domino' || !stDomino.dragging || !hasStarted || isPaused || isGameOver) return;
        const rect = canvas.getBoundingClientRect();
        const cell = getDominoCellAt(e.clientX - rect.left, e.clientY - rect.top);
        if (!cell) return;
        const chain = stDomino.chain;
        const last = chain[chain.length - 1];
        if (cell.r === last.r && cell.c === last.c) return;
        if (chain.length >= 2) {
            const prev = chain[chain.length - 2];
            if (cell.r === prev.r && cell.c === prev.c) {
                chain.pop();
                updateMissionUI();
                return;
            }
        }
        if (chain.some(s => s.r === cell.r && s.c === cell.c)) return;
        if (Math.abs(cell.r - last.r) <= 1 && Math.abs(cell.c - last.c) <= 1) {
            const isUnisonMode = chain.length >= 2 && chain[0].fifthIdx === chain[1].fifthIdx;
            const canUnison = (chain.length === 1 || isUnisonMode) && cell.fifthIdx === last.fifthIdx;
            const canDominant = (chain.length === 1 || !isUnisonMode) && !last.isTonic && ((last.fifthIdx + 11) % 12 === cell.fifthIdx);
            if (canUnison || canDominant) {
                chain.push(cell);
                playTriad(circleOfFifthsOrder[cell.fifthIdx], cell.isTonic ? 'maj' : '7');
                updateMissionUI();
            }
        }
    });

    window.addEventListener('pointerup', () => {
        if (gameMode !== 'domino' || !stDomino.dragging) return;
        stDomino.dragging = false;
        if (!hasStarted || isPaused || isGameOver) { stDomino.chain = []; return; }
        const chain = stDomino.chain;
        const isUnisonClear = chain.length >= 3 && chain.every(c => c.fifthIdx === chain[0].fifthIdx);
        const isDominantClear = !isUnisonClear && chain.length >= 2 && chain[chain.length - 1].isTonic;
        if (isUnisonClear || isDominantClear) {
            const len = chain.length;
            const pts = isUnisonClear ? len * len * 35 : len * len * 50;
            score += pts;
            combo += len - 1;
            maxCombo = Math.max(maxCombo, combo);
            stDomino.clearedChains++;
            const { left, top, cellSize } = dominoGridGeom();
            chain.forEach(cell => {
                burstOrb(left + cell.c * cellSize + cellSize / 2, top + cell.r * cellSize + cellSize / 2, getNoteHue(circleOfFifthsOrder[cell.fifthIdx]), 18);
                stDomino.board[cell.r][cell.c] = null;
            });
            const endCell = chain[chain.length - 1];
            playTriad(circleOfFifthsOrder[endCell.fifthIdx], 'maj', 0.08);
            showToast(isUnisonClear ? `UNISON ×${len}! +${pts}` : `CHAIN ×${len}! +${pts}`, isUnisonClear ? '#38bdf8' : '#5eead4');
            applyDominoGravityAndRefill();
            updateHUD();
        }
        stDomino.chain = [];
        updateMissionUI();
    });

    window.addEventListener('keydown', (e) => {
        if (!titleOverlay.classList.contains('hidden')) {
            if (!e.repeat && (e.key === 'Enter' || e.code === 'Space')) {
                e.preventDefault();
                enterModeSelectFromTitle();
            }
            return;
        }
        if (modalOverlay.classList.contains('open')) {
            if (!e.repeat && e.key === 'Escape' && modalKind !== 'gameover') modalPrimaryBtn.click();
            return;
        }
        if (!startOverlay.classList.contains('hidden')) return;
        const keyLower = e.key.toLowerCase();
        if (!e.repeat && (keyLower === 'p' || e.key === 'Escape')) {
            const uiPanel = document.getElementById('ui-panel');
            if (!uiPanel.classList.contains('hidden') && e.key === 'Escape') {
                uiPanel.classList.add('hidden');
                return;
            }
            if (hasStarted && !isGameOver && !isCountingDown) {
                e.preventDefault();
                setPaused(!isPaused);
                return;
            }
        }
        if (e.code === 'Space' && gameMode === 'timing') {
            e.preventDefault();
            if (!e.repeat) handleTimingHit();
        } else if (gameMode === 'window' && !e.repeat && hasStarted && !isPaused && !isGameOver) {
            if (keyLower === 'a' || e.key === 'ArrowLeft') { e.preventDefault(); rotateKeyWindow(-1); }
            if (keyLower === 'd' || e.key === 'ArrowRight') { e.preventDefault(); rotateKeyWindow(1); }
        }
    });

    for (let i = 0; i < 220; i++) farFieldStars.push(new FarFieldStar());
    for (let i = 0; i < 10; i++) farSpaceNebulas.push(new FarSpaceNebula());
    for (let i = 0; i < 4; i++) gravityRipples.push(new GravityRipple(i / 4));

    resize();
    syncCenterIndicator();
    resetCurrentMode(true);
    applyLanguage('ja');
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', () => {
        if (document.hidden && hasStarted && !isPaused && !isGameOver && !isCountingDown) {
            setPaused(true);
        }
    });

    if (animFrameId) cancelAnimationFrame(animFrameId);
    lastFrameTime = performance.now();
    animFrameId = requestAnimationFrame(loop);
}

window.onload = initApp;
