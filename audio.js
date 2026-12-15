let audioCtx = null;
let masterLimiter = null;

function initAudio() {
    if (!audioCtx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        audioCtx = new AudioCtx();
        masterLimiter = audioCtx.createDynamicsCompressor();
        masterLimiter.threshold.setValueAtTime(-4, audioCtx.currentTime);
        masterLimiter.ratio.setValueAtTime(10, audioCtx.currentTime);
        masterLimiter.connect(audioCtx.destination);
    }
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
}

function playTone(freq, type = 'sine', duration = 0.8, volume = 0.14, delay = 0) {
    if (isMuted || !audioCtx) return;
    const now = audioCtx.currentTime + delay;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(masterLimiter);
    osc.start(now);
    osc.stop(now + duration + 0.05);
}

function playCollisionTone(rootIdx, orbIdx, tendency) {
    playTone(noteFrequencies[orbIdx], 'sine', 1.6 + tendency * 0.1, 0.13);
    playTone(noteFrequencies[rootIdx] * 0.5, 'triangle', 1.1, 0.09);
}

function playSuccessChord(noteIndices) {
    const r = noteIndices[0];
    [7, 11, 2, 5].forEach(iv => playTone(noteFrequencies[(r + iv) % 12], 'triangle', 0.34, 0.06));
    noteIndices.forEach((n, i) => playTone(noteFrequencies[n], 'sine', 1.4, 0.11, 0.32 + i * 0.03));
    playTone(noteFrequencies[r] * 0.5, 'triangle', 1.5, 0.1, 0.32);
}

function playErrorBuzz() {
    if (isMuted || !audioCtx) return;
    playTone(110, 'sawtooth', 0.25, 0.08);
    playTone(116.54, 'sawtooth', 0.25, 0.08);
}

// Visual Classes
