// ============================================================
// 無料オンラインランキング設定 (Supabase)
// 空欄のままでもローカルランキングとしてエラーなく動作します。
// ============================================================
const SUPABASE_URL = 'https://eavuxvqdlxuzvraytmcx.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_a-cqy4kz2m9matiO1XbT5g_gzNozxuj';


const noteNames = ['C', 'C♯/D♭', 'D', 'D♯/E♭', 'E', 'F', 'F♯/G♭', 'G', 'G♯/A♭', 'A', 'A♯/B♭', 'B'];
const circleOfFifthsOrder = [0, 7, 2, 9, 4, 11, 6, 1, 8, 3, 10, 5];
const noteFrequencies = [261.63, 277.18, 293.66, 311.13, 329.63, 349.23, 369.99, 392.00, 415.30, 440.00, 466.16, 493.88];

const modesData = {
    "Ionian (Major)":       { tendencies12: [0, 8, 1, 4, 2, 1, 4, 1, 5, 3, 5, 8] },
    "Dorian":               { tendencies12: [0, 8, 3, 2, 5, 4, 4, 1, 5, 3, 5, 7] },
    "Phrygian":             { tendencies12: [0, 8, 4, 3, 4, 1, 5, 1, 5, 5, 6, 7] },
    "Lydian":               { tendencies12: [0, 8, 2, 5, 1, 9, 2, 1, 5, 3, 6, 4] },
    "Mixolydian":           { tendencies12: [0, 8, 4, 4, 2, 5, 4, 1, 5, 3, 5, 5] },
    "Aeolian (Nat. Minor)": { tendencies12: [0, 8, 4, 2, 4, 1, 5, 1, 4, 4, 5, 7] },
    "Locrian":              { tendencies12: [0, 9, 5, 4, 4, 7, 5, 1, 7, 4, 7, 8] }
};

const chordCatalog = [
    { suffix: "Major", intervals: [0, 4, 7], tier: 1 },
    { suffix: "minor", intervals: [0, 3, 7], tier: 1 },
    { suffix: "dim",   intervals: [0, 3, 6], tier: 1 },
    { suffix: "sus4",  intervals: [0, 5, 7], tier: 1 },
    { suffix: "maj7",  intervals: [0, 4, 7, 11], tier: 2 },
    { suffix: "m7",    intervals: [0, 3, 7, 10], tier: 2 },
    { suffix: "7",     intervals: [0, 4, 7, 10], tier: 2 },
    { suffix: "m7♭5",  intervals: [0, 3, 6, 10], tier: 3 },
    { suffix: "dim7",  intervals: [0, 3, 6, 9],  tier: 3 }
];

const i18n = {
    ja: {
        tabs: {
            puzzle: '1. コードパズル',
            timing: '2. ジャスト解決',
            survival: '3. テンション防衛',
            bridge: '4. ピボット・ブリッジ',
            mod: '5. 転調サバイバル',
            hunter: '6. 調号迎撃',
            detective: '7. 和声推理',
            window: '8. スケール・キャッチャー',
            domino: '9. ドミナント・ドミノ',
            reflector: '10. 裏コード・リフレクター'
        },
        helpBtn: '遊び方',
        startHeading: 'ゲームモードを選択',
        startGuideBtn: '詳しい遊び方を見る (JP / EN)',
        lblStartRoot: '主音 (TONIC)',
        lblStartScale: 'スケール (SCALE)',
        lblStartMod: '転調ギミック',
        lblStartChord: '和音モード (3/4和音)',
        lblPanelChord: '和音モード (Chord Type)',
        randomTonic: 'ランダム (Random)',
        startModes: {
            puzzle: { title: '1. コードパズル', desc: '左下の五度圏パレットから音を発射し、目標コードの構成音をすべて同時に軌道へ揃えよう。' },
            timing: { title: '2. ジャスト解決', desc: '中心の点線リングにオーブが重なる瞬間に RESOLVE（またはSpaceキー）で解決させよう。' },
            survival: { title: '3. テンション防衛', desc: '赤い不協和オーブを三和音や主音・5度で浄化し、テンション100%到達を防ぎきろう。' },
            bridge: { title: '4. ピボット・ブリッジ', desc: '離れた調へ共通和音（ピボット）で橋を架けて渡る。距離2は共通和音2つ両方を当てよう。' },
            mod: { title: '5. 転調サバイバル', desc: '次々と転調する恒星（調）に合わせ、現在の調に含まれないノンダイアトニック和音だけをタッチで除外。' },
            hunter: { title: '6. 調号迎撃', desc: 'C(0♯/♭)を基準に♯は時計回り・♭は反時計回りに数えて、飛来する指令彗星を回転惑星から迎撃。' },
            detective: { title: '7. 和声推理', desc: '4つの和音進行の響きを聴き分け、必要に応じてコード表示ヒントと除外メモを使いながら真の主星を推理。' },
            window: { title: '8. スケール・キャッチャー', desc: '隠れた調の7音を覆うキャッチャーを回し、飛来する音をすべて吸収しよう。' },
            domino: { title: '9. ドミナント・ドミノ', desc: '5×5盤面で強進行（反時計回り）をつなぎ、主和音でフィニッシュして連鎖消去。' },
            reflector: { title: '10. 裏コード・リフレクター', desc: '飛来するX7を通常解決と裏解決（真向かい）で打ち返し、交互コンボで倍率を上げよう。' }
        },
        settingsTitle: '設定 / SETTINGS',
        lblRoot: 'Tonic Center (主音)',
        lblMode: 'Harmonic Mode (音階)',
        lblGravity: 'Gravity Speed (落下速度)',
        restartBtn: 'ゲーム選択に戻る',
        pause: '一時停止 (Pause)',
        resume: '再開 (Resume)',
        puzzleMission: '目標コードを軌道上に同時に揃えよう',
        timingMission: 'リング通過の瞬間に RESOLVE',
        timingHint: '点線リングに重なったら画面タップ / Spaceキー',
        survivalTitle: 'Harmonic Tension (100%で終了)',
        survivalNone: 'なし',
        survivalHintPrefix: '軌道上の音',
        survivalHintSuffix: '三和音(メジャー/マイナー)か主音/5度で浄化',
        helpModalTitle: '遊び方ガイド (How to Play)',
        closeBtn: '戻る',
        playAgainBtn: 'ゲーム選択へ (もう一度遊ぶ)',
        helpHtml: `
            <div class="guide-section">
                <div class="guide-section-title">基本操作・転調ギミック <span class="guide-tag">COMMON</span></div>
                <div>中心の星が<strong>主音（Tonic）</strong>です。スタート時に選んだスケールや主音に応じてオーブの落下速度が変わります。<strong>転調ギミックがON</strong>の場合、プレイが進むと主音とスケールがダイナミックに切り替わります！</div>
            </div>
            <div class="guide-section">
                <div class="guide-section-title">1. コードパズル <span class="guide-tag">PUZZLE</span></div>
                <div>出題は現在のキーのダイアトニックコードです。45秒以内に構成音をすべて軌道へ揃えよう（不正解は-3秒）。6問クリア後は借用和音も登場し、3問ごとに転調します。</div>
            </div>
            <div class="guide-section">
                <div class="guide-section-title">2. ジャスト解決 <span class="guide-tag">RHYTHM</span></div>
                <div>オーブは拍に合わせてリングに届きます。重なる瞬間に <strong>RESOLVE</strong>（画面タップ / Space）。PERFECTは±60ms、GOODは±130ms。PERFECTでV7→Iが鳴り、空振りは0.4秒硬直します。8回成功ごとに転調。</div>
            </div>
            <div class="guide-section">
                <div class="guide-section-title">3. テンション防衛 <span class="guide-tag">SURVIVAL</span></div>
                <div>撃った音を含むメジャー/マイナー三和音で全浄化。<strong>主音・5度</strong>は撃った音と敵1個を相殺します（再使用2.5秒）。25秒ごとに転調。</div>
            </div>
            <div class="guide-section">
                <div class="guide-section-title">4. ピボット・ブリッジ <span class="guide-tag">PIVOT</span></div>
                <div>離れた目標の調へ、距離1または距離2の島を選んで橋を架けます。<strong>距離1</strong>は4つの共通和音から1つ、<strong>距離2</strong>は2つの共通和音<strong>両方</strong>を当てると渡れます（島ごとの選択肢は固定）。</div>
            </div>
            <div class="guide-section">
                <div class="guide-section-title">5. 転調サバイバル <span class="guide-tag">MODULATION</span></div>
                <div>中央の調が一定時間ごとに転調します。現在の調に<strong>含まれない和音（ノンダイアトニック）だけ</strong>をタップで除外し、調内の和音は通します。</div>
            </div>
            <div class="guide-section">
                <div class="guide-section-title">6. 調号迎撃 <span class="guide-tag">KEY HUNTER</span></div>
                <div><code>C(0♯/♭)</code> を基準に、♯は時計回り・♭は反時計回りに数えて、飛来する彗星に合う回転惑星をタップして撃墜します。</div>
            </div>
            <div class="guide-section">
                <div class="guide-section-title">7. 和声推理 <span class="guide-tag">DETECTIVE</span></div>
                <div>「進行を聴く」で4つの和音進行をすべて聴き直し、耳と除外メモを頼りに真の主星を特定します。ヒントボタンでウィンドウ内のコード名表示を増やせます。</div>
            </div>
            <div class="guide-section">
                <div class="guide-section-title">8. スケール・キャッチャー <span class="guide-tag">CATCHER</span></div>
                <div>隠れた調の連続7音を覆うキャッチャーを <code>← / →</code>（または画面の左右タップ）で回して音を吸収します（回転するとコンボ-1）。5音ごとに調が変化し、吸収時はその調のダイアトニック和音が鳴ります。</div>
            </div>
            <div class="guide-section">
                <div class="guide-section-title">9. ドミナント・ドミノ <span class="guide-tag">DOMINO</span></div>
                <div>5×5盤面で隣接マスをなぞり、五度圏の反時計回り（例: E7→A7→D7→G7→C）につないで主和音で終えるか、同じ音（ルート）を3つ以上つなぐと消去。制限時間65秒。</div>
            </div>
            <div class="guide-section">
                <div class="guide-section-title">10. 裏コード・リフレクター <span class="guide-tag">TRITONE</span></div>
                <div>飛来するX7に対し、<strong>通常解決（反時計回り1つ）</strong>と<strong>裏解決（その真向かい）</strong>の惑星をタップして打ち返します。交互に使うと倍率が最大×5.0まで上昇！</div>
            </div>
        `
    },
    en: {
        tabs: {
            puzzle: '1. Chord Puzzle',
            timing: '2. Orbit Timing',
            survival: '3. Tension Survival',
            bridge: '4. Pivot Bridge',
            mod: '5. Modulation',
            hunter: '6. Key Hunter',
            detective: '7. Harmonic Detective',
            window: '8. Scale Catcher',
            domino: '9. Dominant Domino',
            reflector: '10. Tritone Reflector'
        },
        helpBtn: 'Guide',
        startHeading: 'Select a Game Mode',
        startGuideBtn: 'How to Play (JP / EN)',
        lblStartRoot: 'Tonic Center',
        lblStartScale: 'Scale / Mode',
        lblStartMod: 'Modulation Gimmick',
        lblStartChord: 'Chord Voicing (3/4-Note)',
        lblPanelChord: 'Chord Voicing',
        randomTonic: 'Random Key',
        startModes: {
            puzzle: { title: '1. Chord Puzzle', desc: 'Launch notes from the Circle of Fifths pad so all target chord tones orbit simultaneously.' },
            timing: { title: '2. Orbit Timing', desc: 'Press RESOLVE (or Spacebar / tap) right as each incoming orb crosses the dashed ring.' },
            survival: { title: '3. Tension Survival', desc: 'Purify dissonant crimson orbs by forming triads or shooting the Tonic / 5th before Tension hits 100%.' },
            bridge: { title: '4. Pivot Bridge', desc: 'Cross to a distant key via shared pivot triads. Distance 2 requires finding BOTH shared triads.' },
            mod: { title: '5. Modulation', desc: 'As the central key modulates, tap ONLY non-diatonic asteroid chords to purge them.' },
            hunter: { title: '6. Key Hunter', desc: 'Count from C(0♯/♭)—♯ clockwise, ♭ counter-clockwise—to intercept incoming signal comets.' },
            detective: { title: '7. Harmonic Detective', desc: 'Hear all 4 chords from the start, use elimination memos and optional chord-name hints to deduce the true Major Key.' },
            window: { title: '8. Scale Catcher', desc: 'Rotate the 7-note harmonic catcher to absorb incoming notes from the hidden key.' },
            domino: { title: '9. Dominant Domino', desc: 'Trace counter-clockwise dominant chains on a 5×5 board and finish on the Tonic.' },
            reflector: { title: '10. Tritone Reflector', desc: 'Deflect X7 chords via normal (-1) or tritone (+5) resolution; alternate for up to ×5.0!' }
        },
        settingsTitle: 'SETTINGS',
        lblRoot: 'Tonic Center (Key)',
        lblMode: 'Harmonic Mode (Scale)',
        lblGravity: 'Gravity Speed',
        restartBtn: 'Back to Mode Select',
        pause: 'Pause',
        resume: 'Resume',
        puzzleMission: 'Keep all target chord notes in orbit at once',
        timingMission: 'Hit RESOLVE when an orb crosses the ring',
        timingHint: 'Tap screen / RESOLVE / Spacebar on the dashed ring',
        survivalTitle: 'Harmonic Tension (Overload at 100%)',
        survivalNone: 'None',
        survivalHintPrefix: 'In Orbit',
        survivalHintSuffix: 'Form Major/Minor triad or shoot Tonic/5th to purify',
        helpModalTitle: 'How to Play (遊び方)',
        closeBtn: 'Back',
        playAgainBtn: 'Select Game / Play Again',
        helpHtml: `
            <div class="guide-section">
                <div class="guide-section-title">Core Controls &amp; Modulation <span class="guide-tag">COMMON</span></div>
                <div>The star at the center is the <strong>Tonic</strong>. Each note's fall speed depends on the active scale. With <strong>Modulation ON</strong>, the Tonic and Scale dynamically shift as you progress!</div>
            </div>
            <div class="guide-section">
                <div class="guide-section-title">1. Chord Puzzle <span class="guide-tag">PUZZLE</span></div>
                <div>Targets are diatonic to the current key. Stack every chord tone within 45s (wrong note: -3s). Borrowed chords appear after 6 clears; the key shifts every 3.</div>
            </div>
            <div class="guide-section">
                <div class="guide-section-title">2. Orbit Timing <span class="guide-tag">RHYTHM</span></div>
                <div>Orbs reach the ring on the beat. Hit RESOLVE (tap / Space). PERFECT ±60ms, GOOD ±130ms. PERFECT plays V7→I; an empty hit locks you for 0.4s.</div>
            </div>
            <div class="guide-section">
                <div class="guide-section-title">3. Tension Survival <span class="guide-tag">SURVIVAL</span></div>
                <div>A major/minor triad that includes your shot purges everything. <strong>Tonic or 5th</strong> cancels itself and one enemy (2.5s cooldown).</div>
            </div>
            <div class="guide-section">
                <div class="guide-section-title">4. Pivot Bridge <span class="guide-tag">PIVOT</span></div>
                <div>Pick a dist-1 or dist-2 island to bridge toward the target key. <strong>Dist 1</strong> needs 1 of 4 shared triads; <strong>Dist 2</strong> requires finding <strong>both</strong> shared triads (choices stay fixed per island).</div>
            </div>
            <div class="guide-section">
                <div class="guide-section-title">5. Modulation <span class="guide-tag">MODULATION</span></div>
                <div>Tap ONLY non-diatonic chord asteroids to purge them; let diatonic chords pass safely into the modulated key.</div>
            </div>
            <div class="guide-section">
                <div class="guide-section-title">6. Key Hunter <span class="guide-tag">KEY HUNTER</span></div>
                <div>Count from <code>C(0♯/♭)</code>—♯ clockwise, ♭ counter-clockwise—and tap the matching rotating planet before comets hit.</div>
            </div>
            <div class="guide-section">
                <div class="guide-section-title">7. Harmonic Detective <span class="guide-tag">DETECTIVE</span></div>
                <div>Replay clues by ear, mark off ruled-out keys in Memo mode, and tap the true Major Key planet.</div>
            </div>
            <div class="guide-section">
                <div class="guide-section-title">8. Scale Catcher <span class="guide-tag">CATCHER</span></div>
                <div>Rotate the 7-note catcher with <code>← / →</code> or left/right taps (-1 combo per move) to absorb incoming notes. Hidden key shifts every 5 catches and plays diatonic triads.</div>
            </div>
            <div class="guide-section">
                <div class="guide-section-title">9. Dominant Domino <span class="guide-tag">DOMINO</span></div>
                <div>Trace adjacent 5×5 tiles counter-clockwise around the Circle of Fifths (e.g. E7→A7→D7→G7→C) ending on the Tonic, or link 3+ same-root tiles within 65s.</div>
            </div>
            <div class="guide-section">
                <div class="guide-section-title">10. Tritone Reflector <span class="guide-tag">TRITONE</span></div>
                <div>Tap the normal (-1 CCW) or tritone (+5 opposite) planet to deflect X7 orbs. Alternating between them boosts your multiplier up to ×5.0!</div>
            </div>
        `
    }
};

function getNoteHue(noteIndex) {
    const pos = circleOfFifthsOrder.indexOf(noteIndex);
    let hue = (145 + (pos * 30)) % 360;
    if (noteIndex === 3) hue = 42;
    return hue;
}

function getCircleColor(noteIndex, alpha = 1.0) {
    return `hsla(${getNoteHue(noteIndex)}, 92%, 58%, ${alpha})`;
}

function getHsla(hue, sat, light, alpha) {
    return `hsla(${hue}, ${sat}%, ${light}%, ${alpha})`;
}

// DOM references
const canvas = document.getElementById('simCanvas');
const ctx = canvas.getContext('2d');
const hudBanner = document.getElementById('hud-banner');
const hudScore = document.getElementById('hud-score');
const hudCombo = document.getElementById('hud-combo');
const hudThirdWrap = document.getElementById('hud-third-wrap');
const hudKeyPill = document.getElementById('hud-key-pill');
const missionArea = document.getElementById('mission-area');
const noteInfoDisplay = document.getElementById('note-info');
const padWrapper = document.getElementById('injector-pad-wrapper');
const timingWrap = document.getElementById('timing-action-wrap');
const feedbackToast = document.getElementById('feedback-toast');
const countdownOverlay = document.getElementById('countdown-overlay');
const countdownText = document.getElementById('countdown-text');
const startOverlay = document.getElementById('start-overlay');
const modalOverlay = document.getElementById('modal-overlay');
const modalTitle = document.getElementById('modal-title');
const modalBody = document.getElementById('modal-body');
const modalPrimaryBtn = document.getElementById('modal-primary-btn');
const modalLangToggle = document.getElementById('modal-lang-toggle');
const startLangToggle = document.getElementById('start-lang-toggle');

// Global simulation & game state
let currentLang = 'ja';
let modalKind = 'help';
let hasStarted = false;
let isCountingDown = false;
let countdownTimerIds = [];

let width = 0, height = 0, tonicPos = { x: 0, y: 0 };
let currentRoot = 0;
let currentModeName = "Ionian (Major)";
let startRootChoice = 'random'; // 'random' | '0'..'11'
let startScaleChoice = 'Ionian (Major)';
let modulationEnabled = true;
let chordSize = 3; // 3 = 3和音 (Triad), 4 = 4和音 (7th)

let globalGravityMult = 0.14;
let isPaused = false;
let isMuted = false;
let time = 0;
let tonicPulse = 0;
let animFrameId = null;

let activeNotes = [];
let particles = [];
let resolutionWaves = [];
let farFieldStars = [];
let farSpaceNebulas = [];
let gravityRipples = [];

let gameMode = 'puzzle';
const BEAT = 0.625; // 96 BPM
let timingClock = 0, timingBeat = 0, timingLockUntil = 0, nextShotAt = 0, purgeReadyAt = 0, lastDtScale = 1;
const scaleSteps = {
    "Ionian (Major)": [0,2,4,5,7,9,11], "Dorian": [0,2,3,5,7,9,10], "Phrygian": [0,1,3,5,7,8,10],
    "Lydian": [0,2,4,6,7,9,11], "Mixolydian": [0,2,4,5,7,9,10],
    "Aeolian (Nat. Minor)": [0,2,3,5,7,8,10], "Locrian": [0,1,3,5,6,8,10]
};
const inScale = (n, mode = currentModeName) => scaleSteps[mode].includes((n - currentRoot + 12) % 12);
let isGameOver = false;
let score = 0;
let combo = 0;
let maxCombo = 0;
let lastFrameTime = performance.now();

let puzzleTimeLeft = 45;
let puzzleChordsCleared = 0;
let targetChord = null;

let timingLives = 3;
let timingResolved = 0;
let timingPerfects = 0;
let timingSpawnTimer = 0;

let tension = 15;
let survivalTime = 0;
let survivalSpawnTimer = 0;
let survivalPurified = 0;
let nextSurvivalModTime = 25;
let survivalModWarnSec = 0;

// Web Audio API
