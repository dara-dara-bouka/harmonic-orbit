const expBottomBar = document.getElementById('exp-bottom-bar');
const expBarLabel = document.getElementById('exp-bar-label');
const expDynamicRow = document.getElementById('exp-dynamic-row');
const keySigs = ["0♯/♭", "1♯", "2♯", "3♯", "4♯", "5♯", "6♯/6♭", "5♭", "4♭", "3♭", "2♭", "1♭"];
const expMod = { lives: 5, keyFifthIdx: 0, nextKeyFifthIdx: 1, modTimer: 11, modInterval: 11, asteroids: [], spawnTimer: 0.8, lastWarnSec: 0 };
const expHunter = { lives: 5, rot: 0, comets: [], lasers: [], spawnTimer: 0.6 };
const expDet = { lives: 3, caseNum: 1, secretKey: 0, prog: [], revealed: 1, memoMode: false, ruledOut: Array(12).fill(false) };

function isExpMode(m = gameMode) {
    return ['bridge', 'mod', 'hunter', 'detective', 'window', 'domino', 'reflector'].includes(m);
}
function expRingGeom() {
    const cx = tonicPos.x, cy = tonicPos.y + 18;
    const orbR = getUnifiedOrbRadius();
    const maxRingW = width <= 500 ? width * 0.31 : width * 0.36;
    const ringR = Math.max(orbR * 4.1, Math.min(maxRingW, height * 0.25, 215));
    return { cx, cy, ringR, orbR };
}
const chordIntervalsMap = {
    maj: [0, 4, 7],
    min: [0, 3, 7],
    dim: [0, 3, 6],
    sus4: [0, 5, 7],
    '7': [0, 4, 7, 10],
    maj7: [0, 4, 7, 11],
    m7: [0, 3, 7, 10],
    m7b5: [0, 3, 6, 10],
    dim7: [0, 3, 6, 9]
};
function playTriad(noteIdx, quality = 'maj', delay = 0) {
    if (isMuted || !audioCtx) return;
    const ivs = chordIntervalsMap[quality] || [0, 4, 7];
    ivs.forEach((iv, i) => playTone(noteFrequencies[(noteIdx + iv) % 12], 'sine', 0.45, i === 0 ? 0.11 : 0.072, delay));
}
function getDiatonicFifths(kFifthIdx) {
    const iIdx = circleOfFifthsOrder[kFifthIdx];
    const iiIdx = circleOfFifthsOrder[(kFifthIdx + 2) % 12];
    const iiiIdx = circleOfFifthsOrder[(kFifthIdx + 4) % 12];
    const ivIdx = circleOfFifthsOrder[(kFifthIdx + 11) % 12];
    const vIdx = circleOfFifthsOrder[(kFifthIdx + 1) % 12];
    const viIdx = circleOfFifthsOrder[(kFifthIdx + 3) % 12];
    if (chordSize === 4) {
        return [
            { name: noteNames[iIdx] + "maj7", noteIdx: iIdx, isMinor: false, quality: 'maj7' },
            { name: noteNames[iiIdx] + "m7", noteIdx: iiIdx, isMinor: true, quality: 'm7' },
            { name: noteNames[iiiIdx] + "m7", noteIdx: iiiIdx, isMinor: true, quality: 'm7' },
            { name: noteNames[ivIdx] + "maj7", noteIdx: ivIdx, isMinor: false, quality: 'maj7' },
            { name: noteNames[vIdx] + "7", noteIdx: vIdx, isMinor: false, quality: '7' },
            { name: noteNames[viIdx] + "m7", noteIdx: viIdx, isMinor: true, quality: 'm7' }
        ];
    }
    return [
        { name: noteNames[iIdx], noteIdx: iIdx, isMinor: false, quality: 'maj' },
        { name: noteNames[iiIdx] + "m", noteIdx: iiIdx, isMinor: true, quality: 'min' },
        { name: noteNames[iiiIdx] + "m", noteIdx: iiiIdx, isMinor: true, quality: 'min' },
        { name: noteNames[ivIdx], noteIdx: ivIdx, isMinor: false, quality: 'maj' },
        { name: noteNames[vIdx], noteIdx: vIdx, isMinor: false, quality: 'maj' },
        { name: noteNames[viIdx] + "m", noteIdx: viIdx, isMinor: true, quality: 'min' }
    ];
}
function chordMatchesFifthKey(chordName, kFifthIdx) {
    return getDiatonicFifths(kFifthIdx).some(c => c.name === chordName);
}
function playExpTriad(noteIdx, isMinorOrQuality = false, delay = 0) {
    const quality = typeof isMinorOrQuality === 'string'
        ? isMinorOrQuality
        : (isMinorOrQuality ? 'min' : 'maj');
    playTriad(noteIdx, quality, delay);
}

function drawExpOrb(x, y, r, hue, label, alpha = 1, badge = "", isActivePlayer = false) {
    const isSilver = hue === 'silver';
    const sat = isSilver ? 14 : 95;
    const hVal = isSilver ? 215 : hue;
    const phase = time * 0.05 + x * 0.013 + y * 0.009;
    const pulseR = r * (1.0 + Math.sin(phase) * 0.04);

    // 1. Soft outer ethereal aura (matches Modes 1-3 NoteOrb)
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.globalCompositeOperation = 'lighter';
    const outerR = pulseR * 2.25;
    const outerBloom = ctx.createRadialGradient(x, y, pulseR * 0.25, x, y, outerR);
    outerBloom.addColorStop(0, getHsla(hVal, sat, isSilver ? 82 : 56, isActivePlayer ? 0.42 : 0.28));
    outerBloom.addColorStop(0.48, getHsla(hVal, sat, isSilver ? 70 : 48, 0.14));
    outerBloom.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.beginPath();
    ctx.arc(x, y, outerR, 0, Math.PI * 2);
    ctx.fillStyle = outerBloom;
    ctx.fill();
    ctx.restore();

    // 2. Deep-core luminous orb body (matches Modes 1-3 NoteOrb)
    ctx.save();
    ctx.globalAlpha = alpha;
    const bodyR = pulseR * 1.08;
    const bodyGrad = ctx.createRadialGradient(x, y, 0, x, y, bodyR);
    bodyGrad.addColorStop(0, getHsla(hVal, isSilver ? 18 : 75, isSilver ? 24 : 16, 0.94));
    bodyGrad.addColorStop(0.52, getHsla(hVal, isSilver ? 16 : 88, isSilver ? 52 : 34, 0.88));
    bodyGrad.addColorStop(0.78, getHsla(hVal, isSilver ? 22 : 96, isSilver ? 84 : 56, 0.72));
    bodyGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.beginPath();
    ctx.arc(x, y, bodyR, 0, Math.PI * 2);
    ctx.fillStyle = bodyGrad;
    ctx.fill();

    // Delicate pulsing harmonic wave ring
    const waveR = pulseR * (0.94 + Math.sin(phase * 1.3) * 0.08);
    ctx.beginPath();
    ctx.arc(x, y, waveR, 0, Math.PI * 2);
    ctx.strokeStyle = isSilver ? 'rgba(248, 250, 252, 0.92)' : (isActivePlayer ? 'rgba(94, 234, 212, 0.88)' : getHsla(hVal, 98, 72, 0.42));
    ctx.lineWidth = isActivePlayer ? 2.0 : 1.1;
    ctx.stroke();

    // Tiny orbiting light motes around the aura
    for (let m = 0; m < 2; m++) {
        const ma = phase * (m === 0 ? 1.4 : -1.1) + m * Math.PI;
        const mx = x + Math.cos(ma) * pulseR * 0.86;
        const my = y + Math.sin(ma) * pulseR * 0.86;
        ctx.beginPath();
        ctx.arc(mx, my, 1.5, 0, Math.PI * 2);
        ctx.fillStyle = getHsla(hVal, isSilver ? 20 : 100, isSilver ? 94 : 82, 0.85);
        ctx.fill();
    }

    // 3. Crisp note glyph (clean fill without black outline)
    if (label) {
        ctx.fillStyle = '#ffffff';
        ctx.font = `700 ${label.length > 4 ? pulseR * 0.36 : (label.length > 3 ? pulseR * 0.40 : (label.length > 1 ? pulseR * 0.56 : pulseR * 0.74))}px "Outfit", "JetBrains Mono", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
        ctx.shadowBlur = 4;
        ctx.fillText(label, x, y + (badge ? -3 : 0.5));
    }
    if (badge) {
        ctx.fillStyle = '#fbbf24';
        ctx.font = `700 ${Math.max(8, pulseR * 0.28)}px "JetBrains Mono", monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(badge, x, y + pulseR * 0.48);
    }
    ctx.restore();
}

// ============================================================
// GAME 1 (8): 調の窓 (Key Window)
// ============================================================
const stWindow = {
    lives: 3,
    winK: 0,          // Player window center k (covers k-1 .. k+5)
    hiddenK: 0,       // Hidden Major Key fifth index (starts at C=0)
    prevHiddenK: 0,
    forceNewNotes: 0, // Guarantee notes outside old key right after modulation
    resolved: 0,
    notes: [],        // { fifthIdx, noteIdx, elapsed, travel }
    spawnTimer: 0.55
};
function isInsideKeyWindow(fifthIdx, k) {
    return ((fifthIdx - (k - 1) + 12) % 12) <= 6;
}
function initWindowGame() {
    stWindow.lives = 3;
    stWindow.winK = 0;
    stWindow.hiddenK = 0;
    stWindow.prevHiddenK = 0;
    stWindow.forceNewNotes = 0;
    stWindow.resolved = 0;
    stWindow.notes = [];
    stWindow.spawnTimer = 0.55;
}
function rotateKeyWindow(delta) {
    if (gameMode !== 'window' || !hasStarted || isPaused || isGameOver) return;
    initAudio();
    stWindow.winK = (stWindow.winK + delta + 12) % 12;
    combo = Math.max(0, combo - 1);
    playTone(noteFrequencies[circleOfFifthsOrder[stWindow.winK]] * 1.5, 'triangle', 0.14, 0.06);
    updateHUD();
    updateMissionUI();
}
function spawnWindowNote(delay = 0) {
    let fifthIdx;
    if (stWindow.forceNewNotes > 0) {
        stWindow.forceNewNotes--;
        // Pick a note in the NEW hidden key that was NOT in the previous key
        const newOnly = [];
        for (let off = -1; off <= 5; off++) {
            const f = (stWindow.hiddenK + off + 12) % 12;
            if (!isInsideKeyWindow(f, stWindow.prevHiddenK)) newOnly.push(f);
        }
        fifthIdx = newOnly.length
            ? newOnly[Math.floor(Math.random() * newOnly.length)]
            : (stWindow.hiddenK + [-1, 4, 5][Math.floor(Math.random() * 3)] + 12) % 12;
    } else {
        const edgeBias = Math.random() < 0.5;
        const edgeOffsets = [-1, 4, 5];
        const offset = edgeBias
            ? edgeOffsets[Math.floor(Math.random() * edgeOffsets.length)]
            : (Math.floor(Math.random() * 7) - 1);
        fifthIdx = (stWindow.hiddenK + offset + 12) % 12;
    }
    const noteIdx = circleOfFifthsOrder[fifthIdx];
    const travel = Math.max(1.55, 2.5 - stWindow.resolved * 0.02);
    stWindow.notes.push({ fifthIdx, noteIdx, elapsed: -delay, travel });
}

// ============================================================
// GAME 2 (9): ドミナント・ドミノ (Dominant Domino 5x5)
// ============================================================
const stDomino = {
    timeLeft: 60,
    board: [],        // 5x5 of { r, c, fifthIdx, isTonic }
    chain: [],        // selected cells [{r, c, fifthIdx, isTonic}]
    dragging: false,
    clearedChains: 0
};
function dominoNeighbors(r, c) {
    const res = [];
    for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
            if (dr === 0 && dc === 0) continue;
            const nr = r + dr, nc = c + dc;
            if (nr >= 0 && nr < 5 && nc >= 0 && nc < 5) res.push([nr, nc]);
        }
    }
    return res;
}
function hasValidDominoChain(board) {
    const visited = Array.from({ length: 5 }, () => Array(5).fill(false));
    function dfs(r, c, len) {
        const cell = board[r][c];
        if (len >= 2 && cell.isTonic) return true;
        if (cell.isTonic) return false;
        if (len >= 6) return false;
        visited[r][c] = true;
        const wantFifth = (cell.fifthIdx + 11) % 12;
        for (const [nr, nc] of dominoNeighbors(r, c)) {
            if (!visited[nr][nc] && board[nr][nc].fifthIdx === wantFifth) {
                if (dfs(nr, nc, len + 1)) {
                    visited[r][c] = false;
                    return true;
                }
            }
        }
        visited[r][c] = false;
        return false;
    }
    for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 5; c++) {
            if (!board[r][c].isTonic && dfs(r, c, 1)) return true;
        }
    }
    return false;
}
function injectValidDominoChain(board) {
    for (let attempt = 0; attempt < 40; attempt++) {
        const sr = Math.floor(Math.random() * 5), sc = Math.floor(Math.random() * 5);
        const path = [[sr, sc]];
        const used = new Set([`${sr},${sc}`]);
        const targetLen = 3 + Math.floor(Math.random() * 3); // 3..5 cells
        while (path.length < targetLen) {
            const [cr, cc] = path[path.length - 1];
            const nbs = dominoNeighbors(cr, cc).filter(([nr, nc]) => !used.has(`${nr},${nc}`));
            if (!nbs.length) break;
            const pick = nbs[Math.floor(Math.random() * nbs.length)];
            path.push(pick);
            used.add(`${pick[0]},${pick[1]}`);
        }
        if (path.length >= 3) {
            const tonicFifth = Math.floor(Math.random() * 12);
            for (let i = 0; i < path.length; i++) {
                const [pr, pc] = path[i];
                const stepsBack = path.length - 1 - i;
                board[pr][pc] = {
                    r: pr, c: pc,
                    fifthIdx: (tonicFifth + stepsBack) % 12,
                    isTonic: i === path.length - 1
                };
            }
            return;
        }
    }
}
let dominoClusterBase = 0;
function makeRandomDominoCell(r, c) {
    return {
        r, c,
        fifthIdx: (dominoClusterBase + Math.floor(Math.random() * 9)) % 12,
        isTonic: Math.random() < 0.22
    };
}
function countDominoClearPoints(board) {
    let count = 0;
    const visited = Array.from({ length: 5 }, () => Array(5).fill(false));
    // Count disjoint dominant-chain starting cells (len >= 2)
    function canReachTonic(r, c, len, seen) {
        if (board[r][c].isTonic) return len >= 2;
        if (len >= 5) return false;
        const want = (board[r][c].fifthIdx + 11) % 12;
        for (const [nr, nc] of dominoNeighbors(r, c)) {
            if (!seen[nr][nc] && board[nr][nc].fifthIdx === want) {
                seen[nr][nc] = true;
                if (canReachTonic(nr, nc, len + 1, seen)) { seen[nr][nc] = false; return true; }
                seen[nr][nc] = false;
            }
        }
        return false;
    }
    for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 5; c++) {
            if (!board[r][c].isTonic) {
                visited[r][c] = true;
                if (canReachTonic(r, c, 1, visited)) count++;
                visited[r][c] = false;
            }
        }
    }
    // Also count 3+ same-root connected components
    const compSeen = Array.from({ length: 5 }, () => Array(5).fill(false));
    for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 5; c++) {
            if (compSeen[r][c]) continue;
            const f = board[r][c].fifthIdx;
            const q = [[r, c]];
            compSeen[r][c] = true;
            let size = 0;
            while (q.length) {
                const [cr, cc] = q.pop();
                size++;
                for (const [nr, nc] of dominoNeighbors(cr, cc)) {
                    if (!compSeen[nr][nc] && board[nr][nc].fifthIdx === f) {
                        compSeen[nr][nc] = true;
                        q.push([nr, nc]);
                    }
                }
            }
            if (size >= 3) count++;
        }
    }
    return count;
}
function seedDisjointDominoChains(board, targetCount = 4) {
    const reserved = Array.from({ length: 5 }, () => Array(5).fill(false));
    let carved = 0;
    for (let attempt = 0; attempt < 120 && carved < targetCount; attempt++) {
        const sr = Math.floor(Math.random() * 5), sc = Math.floor(Math.random() * 5);
        if (reserved[sr][sc]) continue;
        const makeUnison = carved === 2; // include 1 unison 3-cluster + 3 dominant chains
        const targetLen = makeUnison ? 3 : (3 + (carved % 2));
        const path = [[sr, sc]];
        const localUsed = new Set([`${sr},${sc}`]);
        while (path.length < targetLen) {
            const [cr, cc] = path[path.length - 1];
            const nbs = dominoNeighbors(cr, cc).filter(([nr, nc]) => !reserved[nr][nc] && !localUsed.has(`${nr},${nc}`));
            if (!nbs.length) break;
            const pick = nbs[Math.floor(Math.random() * nbs.length)];
            path.push(pick);
            localUsed.add(`${pick[0]},${pick[1]}`);
        }
        if (path.length >= 3) {
            const baseFifth = (dominoClusterBase + Math.floor(Math.random() * 7)) % 12;
            for (let i = 0; i < path.length; i++) {
                const [pr, pc] = path[i];
                reserved[pr][pc] = true;
                if (makeUnison) {
                    board[pr][pc] = { r: pr, c: pc, fifthIdx: baseFifth, isTonic: false };
                } else {
                    const stepsBack = path.length - 1 - i;
                    board[pr][pc] = {
                        r: pr, c: pc,
                        fifthIdx: (baseFifth + stepsBack) % 12,
                        isTonic: i === path.length - 1
                    };
                }
            }
            carved++;
        }
    }
}
function initDominoGame() {
    dominoClusterBase = Math.floor(Math.random() * 12);
    stDomino.timeLeft = 65;
    stDomino.chain = [];
    stDomino.dragging = false;
    stDomino.clearedChains = 0;
    stDomino.board = Array.from({ length: 5 }, (_, r) =>
        Array.from({ length: 5 }, (_, c) => makeRandomDominoCell(r, c))
    );
    seedDisjointDominoChains(stDomino.board, 4);
    if (!hasValidDominoChain(stDomino.board)) injectValidDominoChain(stDomino.board);
}
function dominoGridGeom() {
    const topOffset = window.innerWidth <= 640 ? 155 : 150;
    const bottomPad = 36;
    const availW = width - 32;
    const availH = height - topOffset - bottomPad;
    const boardSize = Math.min(availW, availH, 390);
    const cellSize = boardSize / 5;
    const left = (width - boardSize) / 2;
    const top = topOffset + (availH - boardSize) / 2;
    return { left, top, boardSize, cellSize };
}
function injectChainInNewCells(board, newMask) {
    const newCells = [];
    for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 5; c++) {
            if (newMask[r][c]) newCells.push([r, c]);
        }
    }
    if (newCells.length < 2) return false;
    for (let attempt = 0; attempt < 30; attempt++) {
        const [sr, sc] = newCells[Math.floor(Math.random() * newCells.length)];
        const path = [[sr, sc]];
        const used = new Set([`${sr},${sc}`]);
        const targetLen = Math.min(newCells.length, 3 + Math.floor(Math.random() * 2));
        while (path.length < targetLen) {
            const [cr, cc] = path[path.length - 1];
            const nbs = dominoNeighbors(cr, cc).filter(([nr, nc]) => newMask[nr][nc] && !used.has(`${nr},${nc}`));
            if (!nbs.length) break;
            const pick = nbs[Math.floor(Math.random() * nbs.length)];
            path.push(pick);
            used.add(`${pick[0]},${pick[1]}`);
        }
        if (path.length >= 2) {
            const tonicFifth = Math.floor(Math.random() * 12);
            for (let i = 0; i < path.length; i++) {
                const [pr, pc] = path[i];
                const stepsBack = path.length - 1 - i;
                board[pr][pc] = {
                    r: pr, c: pc,
                    fifthIdx: (tonicFifth + stepsBack) % 12,
                    isTonic: i === path.length - 1
                };
            }
            return true;
        }
    }
    return false;
}
function applyDominoGravityAndRefill() {
    const newMask = Array.from({ length: 5 }, () => Array(5).fill(false));
    for (let c = 0; c < 5; c++) {
        const kept = [];
        for (let r = 4; r >= 0; r--) {
            if (stDomino.board[r][c] !== null) kept.push(stDomino.board[r][c]);
        }
        for (let r = 4; r >= 0; r--) {
            const idx = 4 - r;
            if (idx < kept.length) {
                stDomino.board[r][c] = { ...kept[idx], r, c };
            } else {
                stDomino.board[r][c] = makeRandomDominoCell(r, c);
                newMask[r][c] = true;
            }
        }
    }
    if (!hasValidDominoChain(stDomino.board) || countDominoClearPoints(stDomino.board) < 2) {
        if (!injectChainInNewCells(stDomino.board, newMask) || countDominoClearPoints(stDomino.board) < 2) {
            stDomino.board = Array.from({ length: 5 }, (_, r) =>
                Array.from({ length: 5 }, (_, c) => makeRandomDominoCell(r, c))
            );
            seedDisjointDominoChains(stDomino.board, 4);
            if (!hasValidDominoChain(stDomino.board)) injectValidDominoChain(stDomino.board);
            showToast(currentLang === 'ja' ? '盤面シャッフル！' : 'BOARD SHUFFLED!', '#fbbf24');
        }
    }
}

// ============================================================
// GAME 3 (10): 裏コード・リフレクター (Tritone Reflector)
// ============================================================
const stReflector = {
    lives: 3,
    orbs: [],          // { xFifthIdx, noteIdx, ang, dist, speed }
    lasers: [],        // { x1, y1, x2, y2, life, color }
    spawnTimer: 0.7,
    lastType: null,    // 'normal' | 'tritone' | null
    altMult: 1.0,
    resolved: 0
};
function initReflectorGame() {
    stReflector.lives = 3;
    stReflector.orbs = [];
    stReflector.lasers = [];
    stReflector.spawnTimer = 0.6;
    stReflector.lastType = null;
    stReflector.altMult = 1.0;
    stReflector.resolved = 0;
    spawnReflectorOrb();
}
function spawnReflectorOrb() {
    const xFifthIdx = Math.floor(Math.random() * 12);
    const noteIdx = circleOfFifthsOrder[xFifthIdx];
    const travel = Math.max(3.2, 5.2 - stReflector.resolved * 0.04);
    stReflector.orbs.push({
        xFifthIdx,
        noteIdx,
        ang: (-0.18 + Math.random() * 1.36) * Math.PI,
        elapsed: 0,
        travel,
        dist: Math.min(width * 0.45, height * 0.39)
    });
}

// ============================================================
// GAME 4 (11): ピボット・ブリッジ (Pivot Bridge)
// ============================================================
const stBridge = {
    stage: 1,
    startKey: 0,
    currentKey: 0,
    targetKey: 5,
    movesLeft: 4,
    maxMoves: 4,
    visited: [],
    selectedIsland: null, // fifthIdx of distance 1 or 2 candidate
    choices: [],          // fixed choices for selectedIsland
    choiceCache: {},      // { "from_to": { choices: [...], found: Set } }
    bridgesCleared: 0
};
function getMajorKeyTriads(kFifth) {
    return getDiatonicFifths(kFifth);
}
function circleDist(a, b) {
    const d = (b - a + 12) % 12;
    return Math.min(d, 12 - d);
}
function initBridgeStage(resetScore = true) {
    if (resetScore) { stBridge.stage = 1; stBridge.bridgesCleared = 0; score = 0; combo = 0; }
    stBridge.startKey = Math.floor(Math.random() * 12);
    const dist = 4 + Math.floor(Math.random() * 3); // 4, 5, or 6
    const dir = Math.random() < 0.5 ? 1 : -1;
    stBridge.targetKey = (stBridge.startKey + dir * dist + 12) % 12;
    stBridge.currentKey = stBridge.startKey;
    stBridge.maxMoves = Math.ceil(dist / 2) + 2;
    stBridge.movesLeft = stBridge.maxMoves;
    stBridge.visited = [stBridge.startKey];
    stBridge.selectedIsland = null;
    stBridge.choices = [];
    stBridge.choiceCache = {};
}
function getOrBuildPivotEntry(fromKey, toKey) {
    const key = `${fromKey}_${toKey}`;
    if (stBridge.choiceCache[key]) return stBridge.choiceCache[key];

    const triA = getMajorKeyTriads(fromKey);
    const triB = getMajorKeyTriads(toKey);
    const namesB = new Set(triB.map(c => c.name));
    const shared = triA.filter(c => namesB.has(c.name));
    const sharedNames = new Set(shared.map(c => c.name));
    const d = circleDist(fromKey, toKey);

    // 3-note: dist 1 = 1 valid + 3 distractors (4), dist 2 = 2 valid + 3 distractors (5)
    // 4-note: dist 1 = 1 of 3 valid + 3 distractors (4), dist 2 = exact 1 valid + 4 distractors (5)
    const required = (d === 2 && shared.length >= 2) ? 2 : 1;
    const validPicks = required === 2
        ? shared.map(c => ({ ...c, isValid: true }))
        : [{ ...shared[Math.floor(Math.random() * shared.length)], isValid: true }];
    const targetDistractors = (d === 2 && required === 1) ? 4 : 3;

    const pool = [];
    for (let k = 0; k < 12; k++) {
        for (const c of getMajorKeyTriads(k)) {
            if (!sharedNames.has(c.name) && !pool.some(p => p.name === c.name)) pool.push(c);
        }
    }
    const singleKeyOnly = [...triA, ...triB].filter(c => !sharedNames.has(c.name));
    const distractors = [];
    const usedNames = new Set(validPicks.map(v => v.name));
    for (const c of singleKeyOnly.sort(() => Math.random() - 0.5)) {
        if (!usedNames.has(c.name)) {
            distractors.push({ ...c, isValid: false });
            usedNames.add(c.name);
        }
        if (distractors.length >= targetDistractors) break;
    }
    while (distractors.length < targetDistractors && pool.length) {
        const c = pool[Math.floor(Math.random() * pool.length)];
        if (!usedNames.has(c.name)) {
            distractors.push({ ...c, isValid: false });
            usedNames.add(c.name);
        }
    }
    const choices = [...validPicks, ...distractors].sort(() => Math.random() - 0.5);
    stBridge.choiceCache[key] = { choices, foundNames: new Set(), required, sharedCount: shared.length };
    return stBridge.choiceCache[key];
}
function buildPivotChoices(fromKey, toKey) {
    return getOrBuildPivotEntry(fromKey, toKey).choices;
}
function handleBridgeChoice(choice) {
    if (gameMode !== 'bridge' || !hasStarted || isPaused || isGameOver || stBridge.selectedIsland === null) return;
    initAudio();
    const d = circleDist(stBridge.currentKey, stBridge.selectedIsland);
    const entry = getOrBuildPivotEntry(stBridge.currentKey, stBridge.selectedIsland);
    if (choice.isValid) {
        if (entry.foundNames.has(choice.name)) return;
        entry.foundNames.add(choice.name);
        playTriad(choice.noteIdx, choice.quality);

        if (entry.foundNames.size < entry.required) {
            showToast(currentLang === 'ja' ? `1つ目正解！あと1つ (${entry.foundNames.size}/2)` : `1/2 FOUND! PICK THE 2ND`, '#5eead4');
            syncExpBottomBar();
            updateHUD();
            return;
        }

        combo++; maxCombo = Math.max(maxCombo, combo);
        const pts = (d === 2 ? 400 : 200) * Math.min(6, combo);
        score += pts;
        stBridge.bridgesCleared++;
        stBridge.currentKey = stBridge.selectedIsland;
        stBridge.visited.push(stBridge.currentKey);
        stBridge.movesLeft--;
        stBridge.selectedIsland = null;
        stBridge.choices = [];
        stBridge.choiceCache = {};

        if (stBridge.currentKey === stBridge.targetKey) {
            const clearBonus = 250 + stBridge.movesLeft * 150;
            score += clearBonus;
            stBridge.stage++;
            const { cx, cy } = expRingGeom();
            resolutionWaves.push(new ResolutionWave(cx, cy, Math.min(width, height) * 0.45, getNoteHue(circleOfFifthsOrder[stBridge.currentKey])));
            showToast(`BRIDGE COMPLETE! +${clearBonus}`, '#fbbf24');
            initBridgeStage(false);
        } else if (stBridge.movesLeft <= 0) {
            const msg = currentLang === 'ja'
                ? `到達ステージ: ${stBridge.stage}<br>最終スコア: ${score.toLocaleString()} pts`
                : `Stage Reached: ${stBridge.stage}<br>Final Score: ${score.toLocaleString()} pts`;
            endGame('OUT OF MOVES', msg);
            return;
        } else {
            showToast(`BRIDGE +${pts}`, '#5eead4');
        }
    } else {
        combo = 0;
        stBridge.movesLeft--;
        playErrorBuzz();
        showToast(currentLang === 'ja' ? '共通和音ではありません！手数-1' : 'NOT A PIVOT! -1 MOVE', '#fb7185');
        if (stBridge.movesLeft <= 0) {
            const msg = currentLang === 'ja'
                ? `到達ステージ: ${stBridge.stage}<br>最終スコア: ${score.toLocaleString()} pts`
                : `Stage Reached: ${stBridge.stage}<br>Final Score: ${score.toLocaleString()} pts`;
            endGame('OUT OF MOVES', msg);
            return;
        }
    }
    syncExpBottomBar();
    updateMissionUI();
    updateHUD();
}

// ============================================================
// UI Sync, Lifecycle, Countdown, Pause, Game Over
// ============================================================
function getBest(mode) {
    try { return Number(localStorage.getItem(`ho4_best_${mode}`)) || 0; } catch (e) { return 0; }
}
function clearCountdown() {
    countdownTimerIds.forEach(id => clearTimeout(id));
    countdownTimerIds = [];
    isCountingDown = false;
    countdownOverlay.classList.remove('active');
}
function clearGameOverBanner() {
    if (gameOverTimerId) { clearTimeout(gameOverTimerId); gameOverTimerId = null; }
    const go = document.getElementById('gameover-overlay');
    if (go) go.classList.remove('active');
}
function syncPauseUI() {
    const canPause = hasStarted && !isGameOver && !isCountingDown;
    btnTopPause.disabled = !canPause;
    btnTopPause.classList.toggle('paused', isPaused && canPause);
    document.getElementById('icon-pause').style.display = isPaused ? 'none' : 'block';
    document.getElementById('icon-play').style.display = isPaused ? 'block' : 'none';
    document.getElementById('top-pause-label').textContent = isPaused
        ? (currentLang === 'ja' ? '再開' : 'Resume')
        : (currentLang === 'ja' ? '一時停止' : 'Pause');
    const showOverlay = isPaused && canPause && !modalOverlay.classList.contains('open');
    pauseOverlay.classList.toggle('open', showOverlay);
    if (showOverlay) {
        const t = i18n[currentLang];
        document.getElementById('pause-sub').textContent = `${t.startModes[gameMode].title}  •  SCORE ${score.toLocaleString()}`;
    }
}
function setPaused(paused) {
    if (paused && (!hasStarted || isGameOver || isCountingDown)) return;
    isPaused = !!paused;
    syncPauseUI();
}


function initExpMod() {
    expMod.lives = 5; expMod.keyFifthIdx = 0; expMod.nextKeyFifthIdx = (Math.random() < 0.5 ? 1 : 11); expMod.modInterval = 11; expMod.modTimer = 11; expMod.lastWarnSec = 0;
    expMod.asteroids = []; expMod.spawnTimer = 0.8;
    spawnExpModAsteroid();
}
function spawnExpModAsteroid() {
    const diat = getDiatonicFifths(expMod.keyFifthIdx);
    const isDiat = Math.random() < 0.58;
    let c;
    if (isDiat) c = diat[Math.floor(Math.random() * diat.length)];
    else {
        for (let tries = 0; tries < 20; tries++) {
            const rNote = circleOfFifthsOrder[(expMod.keyFifthIdx + 4 + Math.floor(Math.random() * 7)) % 12];
            if (chordSize === 4) {
                const qList = ['maj7', 'm7', '7'];
                const q = qList[Math.floor(Math.random() * qList.length)];
                const cand = { name: noteNames[rNote] + q, noteIdx: rNote, isMinor: q === 'm7', quality: q };
                if (!chordMatchesFifthKey(cand.name, expMod.keyFifthIdx)) { c = cand; break; }
            } else {
                const isM = Math.random() < 0.45;
                const cand = { name: noteNames[rNote] + (isM ? "m" : ""), noteIdx: rNote, isMinor: isM, quality: isM ? 'min' : 'maj' };
                if (!chordMatchesFifthKey(cand.name, expMod.keyFifthIdx)) { c = cand; break; }
            }
        }
        if (!c) {
            const rNote = circleOfFifthsOrder[(expMod.keyFifthIdx + 6) % 12];
            c = chordSize === 4
                ? { name: noteNames[rNote] + "7", noteIdx: rNote, isMinor: false, quality: '7' }
                : { name: noteNames[rNote], noteIdx: rNote, isMinor: false, quality: 'maj' };
        }
    }
    expMod.asteroids.push({
        name: c.name, noteIdx: c.noteIdx, isMinor: c.isMinor, quality: c.quality || (c.isMinor ? 'min' : 'maj'),
        ang: (-0.18 + Math.random() * 1.36) * Math.PI,
        dist: Math.min(width * 0.45, height * 0.39),
        speed: 34 + Math.min(score * 0.02, 38)
    });
}

function initExpHunter() {
    expHunter.lives = 5; expHunter.rot = 0; expHunter.comets = []; expHunter.lasers = []; expHunter.spawnTimer = 0.6;
    spawnExpHunterComet();
}
function spawnExpHunterComet() {
    const type = Math.floor(Math.random() * 3);
    const k = Math.floor(Math.random() * 12);
    const kName = noteNames[circleOfFifthsOrder[k]];
    let label = "", ansFifthIdx = k;
    if (type === 0) { label = `Key:${keySigs[k]}`; ansFifthIdx = k; }
    else if (type === 1) { label = `V of ${kName}`; ansFifthIdx = (k + 1) % 12; }
    else { label = `IV of ${kName}`; ansFifthIdx = (k + 11) % 12; }
    expHunter.comets.push({
        label, ansFifthIdx,
        ang: (-0.18 + Math.random() * 1.36) * Math.PI,
        dist: Math.min(width * 0.45, height * 0.39),
        speed: 26 + Math.min(score * 0.02, 32)
    });
}

function initExpDet() {
    expDet.lives = 3; expDet.caseNum = 1; expDet.memoMode = false;
    nextExpDetCase();
}
let detPlayTimers = [];
function clearDetPlayTimers() {
    detPlayTimers.forEach(id => clearTimeout(id));
    detPlayTimers = [];
    document.querySelectorAll('#det-chord-track .det-chord-chip').forEach(el => el.classList.remove('playing'));
}
function nextExpDetCase() {
    clearDetPlayTimers();
    expDet.secretKey = Math.floor(Math.random() * 12);
    const d = getDiatonicFifths(expDet.secretKey);
    const pats = [[d[1], d[4], d[5], d[0]], [d[3], d[1], d[4], d[0]], [d[2], d[3], d[4], d[0]]];
    expDet.prog = pats[Math.floor(Math.random() * pats.length)];
    expDet.revealed = 1;
    expDet.ruledOut = Array(12).fill(false);
    if (hasStarted) replayExpDetClues();
}
function replayExpDetClues() {
    if (gameMode !== 'detective' || isGameOver || isPaused || !hasStarted) return;
    initAudio();
    clearDetPlayTimers();
    const stepSec = 0.46;
    for (let i = 0; i < expDet.prog.length; i++) {
        const c = expDet.prog[i];
        playExpTriad(c.noteIdx, c.quality || c.isMinor, i * stepSec);
        detPlayTimers.push(setTimeout(() => {
            const chips = document.querySelectorAll('#det-chord-track .det-chord-chip');
            chips.forEach((el, idx) => el.classList.toggle('playing', idx === i));
        }, i * stepSec * 1000));
    }
    detPlayTimers.push(setTimeout(() => {
        document.querySelectorAll('#det-chord-track .det-chord-chip').forEach(el => el.classList.remove('playing'));
    }, expDet.prog.length * stepSec * 1000 + 280));
}

function syncExpBottomBar() {
    const show = hasStarted && !isGameOver && (gameMode === 'detective' || gameMode === 'bridge' || gameMode === 'window');
    expBottomBar.classList.toggle('visible', show);
    expDynamicRow.innerHTML = '';

    const isDt = show && gameMode === 'detective';
    const detWin = document.getElementById('detective-window');
    if (detWin) {
        detWin.classList.toggle('open', isDt);
        if (isDt) {
            document.getElementById('det-win-title').textContent = currentLang === 'ja' ? '証拠コード進行' : 'EVIDENCE CHORDS';
            document.getElementById('det-win-case').textContent = `CASE #${expDet.caseNum}`;
            const track = document.getElementById('det-chord-track');
            track.innerHTML = expDet.prog.map((c, idx) => {
                const arrow = idx < expDet.prog.length - 1 ? '<span class="det-chord-arrow">→</span>' : '';
                if (idx < expDet.revealed) {
                    const isLatest = idx === expDet.revealed - 1;
                    return `<span class="det-chord-chip ${isLatest ? 'latest' : ''}">${c.name}</span>${arrow}`;
                }
                return `<span class="det-chord-chip hidden-slot">?</span>${arrow}`;
            }).join('');
        }
    }
    document.getElementById('btn-det-play').style.display = isDt ? 'inline-flex' : 'none';
    const hBtn = document.getElementById('btn-det-hint');
    hBtn.style.display = isDt ? 'inline-flex' : 'none';
    hBtn.disabled = expDet.revealed >= expDet.prog.length;
    const mBtn = document.getElementById('btn-det-memo');
    mBtn.style.display = isDt ? 'inline-flex' : 'none';
    mBtn.classList.toggle('active', expDet.memoMode);
    mBtn.textContent = currentLang === 'ja' ? `除外メモ: ${expDet.memoMode ? 'ON' : 'OFF'}` : `Memo: ${expDet.memoMode ? 'ON' : 'OFF'}`;

    if (!show || isDt) {
        expBarLabel.style.display = 'none';
        expDynamicRow.style.display = 'none';
        return;
    }

    expBarLabel.style.display = 'block';
    expDynamicRow.style.display = 'flex';

    if (gameMode === 'window') {
        expBarLabel.textContent = currentLang === 'ja'
            ? '← / → キー または 左右ボタン・画面左右タップでキャッチャーを1目盛り回転（コンボ -1）'
            : '← / → keys, buttons, or tap left/right side to rotate catcher (-1 combo)';
        const bL = document.createElement('button');
        bL.className = 'exp-pill-btn';
        bL.textContent = currentLang === 'ja' ? '◀ 反時計回り (-1)' : '◀ Rotate CCW (-1)';
        bL.addEventListener('click', () => rotateKeyWindow(-1));
        const bR = document.createElement('button');
        bR.className = 'exp-pill-btn';
        bR.textContent = currentLang === 'ja' ? '時計回り (+1) ▶' : 'Rotate CW (+1) ▶';
        bR.addEventListener('click', () => rotateKeyWindow(1));
        expDynamicRow.append(bL, bR);
    } else if (gameMode === 'bridge') {
        if (stBridge.selectedIsland === null) {
            expBarLabel.textContent = currentLang === 'ja'
                ? `現在の島: ${noteNames[circleOfFifthsOrder[stBridge.currentKey]]} → 光っている距離1または2の島をタップして橋先を選択`
                : `Current: ${noteNames[circleOfFifthsOrder[stBridge.currentKey]]} → Tap a glowing island (dist 1 or 2)`;
            expDynamicRow.style.display = 'none';
        } else {
            const fromName = noteNames[circleOfFifthsOrder[stBridge.currentKey]];
            const toName = noteNames[circleOfFifthsOrder[stBridge.selectedIsland]];
            const d = circleDist(stBridge.currentKey, stBridge.selectedIsland);
            const entry = getOrBuildPivotEntry(stBridge.currentKey, stBridge.selectedIsland);
            if (chordSize === 4) {
                expBarLabel.textContent = currentLang === 'ja'
                    ? (d === 2
                        ? `${fromName} ⇄ ${toName}（距離2・唯一の共通4和音1つを選択）`
                        : `${fromName} ⇄ ${toName}（距離1・共通4和音${entry.sharedCount}個中1つを選択）`)
                    : (d === 2
                        ? `${fromName} ⇄ ${toName} (Dist 2: find the 1 shared 7th chord)`
                        : `${fromName} ⇄ ${toName} (Dist 1: pick 1 of ${entry.sharedCount} shared 7th chords)`);
            } else {
                expBarLabel.textContent = currentLang === 'ja'
                    ? (d === 2
                        ? `${fromName} ⇄ ${toName}（距離2・共通和音2つを両方選択 ${entry.foundNames.size}/2）`
                        : `${fromName} ⇄ ${toName}（距離1・共通和音4個中1つを選択）`)
                    : (d === 2
                        ? `${fromName} ⇄ ${toName} (Dist 2: find BOTH shared triads ${entry.foundNames.size}/2)`
                        : `${fromName} ⇄ ${toName} (Dist 1: pick 1 of 4 shared triads)`);
            }
            stBridge.choices.forEach(c => {
                const found = entry.foundNames.has(c.name);
                const btn = document.createElement('button');
                btn.className = 'exp-pill-btn accent';
                btn.textContent = found ? `✓ ${c.name}` : c.name;
                btn.disabled = found;
                btn.addEventListener('click', () => handleBridgeChoice(c));
                expDynamicRow.appendChild(btn);
            });
        }
    }
}

