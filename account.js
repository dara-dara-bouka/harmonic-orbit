const enhancedSelects = new Map();
function closeAllCustomSelects(exceptSelect = null) {
    enhancedSelects.forEach((entry, sel) => {
        if (sel !== exceptSelect) {
            entry.wrap.classList.remove('open');
            entry.menu.classList.remove('open');
        }
    });
}
function syncCustomSelect(sel) {
    const entry = enhancedSelects.get(sel);
    if (!entry) return;
    const opt = sel.options[sel.selectedIndex];
    entry.label.textContent = opt ? opt.textContent : '';
    entry.menu.innerHTML = '';
    Array.from(sel.options).forEach((o, idx) => {
        const item = document.createElement('button');
        item.type = 'button';
        const isSel = idx === sel.selectedIndex;
        item.className = 'cselect-option' + (isSel ? ' selected' : '');
        item.innerHTML = `<span>${o.textContent.replace(/</g, '&lt;')}</span>${isSel ? '<span class="cselect-check">✓</span>' : ''}`;
        item.addEventListener('click', (e) => {
            e.stopPropagation();
            if (sel.value !== o.value) {
                sel.value = o.value;
                sel.dispatchEvent(new Event('change', { bubbles: true }));
            }
            syncCustomSelect(sel);
            closeAllCustomSelects();
        });
        entry.menu.appendChild(item);
    });
}
function enhanceSelect(sel) {
    if (!sel) return;
    if (enhancedSelects.has(sel)) {
        syncCustomSelect(sel);
        return;
    }
    const wrap = document.createElement('div');
    wrap.className = 'cselect-wrap';
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'cselect-trigger';
    const label = document.createElement('span');
    label.className = 'cselect-label';
    trigger.innerHTML = '';
    trigger.appendChild(label);
    trigger.insertAdjacentHTML('beforeend', '<svg class="cselect-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>');

    const menu = document.createElement('div');
    menu.className = 'cselect-menu';
    document.body.appendChild(menu);

    sel.classList.add('cselect-native-hidden');
    sel.parentNode.insertBefore(wrap, sel);
    wrap.appendChild(trigger);
    wrap.appendChild(sel);

    enhancedSelects.set(sel, { wrap, trigger, label, menu });
    syncCustomSelect(sel);

    trigger.addEventListener('click', (e) => {
        e.stopPropagation();
        const wasOpen = wrap.classList.contains('open');
        closeAllCustomSelects(sel);
        if (wasOpen) {
            wrap.classList.remove('open');
            menu.classList.remove('open');
        } else {
            syncCustomSelect(sel);
            const rect = trigger.getBoundingClientRect();
            const spaceBelow = window.innerHeight - rect.bottom - 12;
            const openUp = spaceBelow < 180 && rect.top > spaceBelow;
            menu.style.width = `${Math.max(rect.width, 180)}px`;
            menu.style.left = `${Math.min(rect.left, window.innerWidth - Math.max(rect.width, 180) - 10)}px`;
            if (openUp) {
                menu.style.top = 'auto';
                menu.style.bottom = `${window.innerHeight - rect.top + 6}px`;
            } else {
                menu.style.bottom = 'auto';
                menu.style.top = `${rect.bottom + 6}px`;
            }
            wrap.classList.add('open');
            menu.classList.add('open');
        }
    });
}
document.addEventListener('click', () => closeAllCustomSelects());
window.addEventListener('resize', () => closeAllCustomSelects());

let currentUser = (() => {
    try {
        const raw = localStorage.getItem('ho_current_user');
        return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
})();

function saveCurrentUser(user) {
    currentUser = user;
    try {
        if (user) {
            localStorage.setItem('ho_current_user', JSON.stringify(user));
            localStorage.setItem('ho_player_name', user.player_name);
        } else {
            localStorage.removeItem('ho_current_user');
        }
    } catch (e) {}
    syncAccountUI();
}

function syncAccountUI() {
    const label = currentUser ? currentUser.player_name : (currentLang === 'ja' ? 'ログイン' : 'Login');
    const topEl = document.getElementById('account-btn-label');
    const startEl = document.getElementById('start-account-label');
    if (topEl) topEl.textContent = label;
    if (startEl) startEl.textContent = label;
}

async function hashPasscode(name, passcode) {
    const payload = `${name.trim().toLowerCase()}::${passcode}`;
    if (window.crypto && window.crypto.subtle) {
        const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(payload));
        return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
    }
    let h = 2166136261;
    for (let i = 0; i < payload.length; i++) {
        h ^= payload.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16);
}

function getSupabaseHeaders(extra = {}) {
    const h = { apikey: SUPABASE_ANON_KEY, ...extra };
    if (SUPABASE_ANON_KEY.startsWith('eyJ')) h.Authorization = `Bearer ${SUPABASE_ANON_KEY}`;
    return h;
}

function getLocalPlayers() {
    try { return JSON.parse(localStorage.getItem('ho_local_players') || '{}'); } catch (e) { return {}; }
}
function saveLocalPlayer(name, passHash) {
    try {
        const map = getLocalPlayers();
        map[name] = passHash;
        localStorage.setItem('ho_local_players', JSON.stringify(map));
    } catch (e) {}
}

async function registerPlayerAccount(rawName, passcode) {
    const name = rawName.trim().slice(0, 16);
    if (!name || passcode.length < 4) {
        return { ok: false, msg: currentLang === 'ja' ? '名前（1〜16文字）と合言葉（4文字以上）を入力してください。' : 'Enter name (1-16 chars) and passcode (4+ chars).' };
    }
    const passHash = await hashPasscode(name, passcode);
    if (hasSupabaseConfig()) {
        try {
            const rpcUrl = `${SUPABASE_URL.replace(/\/$/, '')}/rest/v1/rpc/register_player`;
            const res = await fetch(rpcUrl, {
                method: 'POST',
                headers: getSupabaseHeaders({ 'Content-Type': 'application/json' }),
                body: JSON.stringify({ p_name: name, p_hash: passHash })
            });
            if (res.ok) {
                const data = await res.json();
                if (data && data.ok) {
                    saveLocalPlayer(name, passHash);
                    saveCurrentUser({ player_name: name, remote: true });
                    return { ok: true };
                }
                if (data && data.code === 'taken') {
                    return { ok: false, msg: currentLang === 'ja' ? 'その名前はすでに登録されています。ログインしてください。' : 'Name already taken. Please log in.' };
                }
                return { ok: false, msg: currentLang === 'ja' ? '登録に失敗しました。入力内容を確認してください。' : 'Registration failed. Please check your input.' };
            }
        } catch (e) {}
    }
    const locals = getLocalPlayers();
    if (locals[name]) {
        return { ok: false, msg: currentLang === 'ja' ? 'その名前はすでに登録されています。' : 'Name already registered locally.' };
    }
    saveLocalPlayer(name, passHash);
    saveCurrentUser({ player_name: name, remote: false });
    return { ok: true };
}

async function loginPlayerAccount(rawName, passcode) {
    const name = rawName.trim().slice(0, 16);
    if (!name || !passcode) {
        return { ok: false, msg: currentLang === 'ja' ? '名前と合言葉を入力してください。' : 'Enter name and passcode.' };
    }
    const passHash = await hashPasscode(name, passcode);
    if (hasSupabaseConfig()) {
        try {
            const rpcUrl = `${SUPABASE_URL.replace(/\/$/, '')}/rest/v1/rpc/login_player`;
            const res = await fetch(rpcUrl, {
                method: 'POST',
                headers: getSupabaseHeaders({ 'Content-Type': 'application/json' }),
                body: JSON.stringify({ p_name: name, p_hash: passHash })
            });
            if (res.ok) {
                const data = await res.json();
                if (data && data.ok) {
                    saveLocalPlayer(name, passHash);
                    saveCurrentUser({ player_name: name, remote: true });
                    return { ok: true };
                }
                if (data && data.code === 'wrong_pass') {
                    return { ok: false, msg: currentLang === 'ja' ? '合言葉が違います。' : 'Incorrect passcode.' };
                }
                if (data && data.code === 'not_found') {
                    return { ok: false, msg: currentLang === 'ja' ? 'アカウントが見つかりません。「新規登録」を押してください。' : 'Account not found. Please Sign Up.' };
                }
            }
        } catch (e) {}
    }
    const locals = getLocalPlayers();
    if (!locals[name]) {
        return { ok: false, msg: currentLang === 'ja' ? 'アカウントが見つかりません。「新規登録」を押してください。' : 'Account not found. Please Sign Up.' };
    }
    if (locals[name] !== passHash) {
        return { ok: false, msg: currentLang === 'ja' ? '合言葉が違います。' : 'Incorrect passcode.' };
    }
    saveCurrentUser({ player_name: name, remote: false });
    return { ok: true };
}

async function fetchPlayerHistory(playerName) {
    if (hasSupabaseConfig()) {
        try {
            const url = `${SUPABASE_URL.replace(/\/$/, '')}/rest/v1/scores?player_name=eq.${encodeURIComponent(playerName)}&order=score.desc&limit=8`;
            const res = await fetch(url, { headers: getSupabaseHeaders() });
            if (res.ok) return await res.json();
        } catch (e) {}
    }
    const all = [];
    ['puzzle', 'timing', 'survival', 'bridge', 'mod', 'hunter', 'detective', 'window', 'domino', 'reflector'].forEach(m => {
        [3, 4].forEach(cs => {
            try {
                const rows = JSON.parse(localStorage.getItem(`ho_board_${m}_${cs}`) || '[]');
                rows.filter(r => r.player_name === playerName).forEach(r => all.push(r));
            } catch (e) {}
        });
    });
    return all.sort((a, b) => b.score - a.score).slice(0, 8);
}

async function renderAccountModal() {
    const t = i18n[currentLang];
    if (currentUser) {
        modalTitle.textContent = currentLang === 'ja' ? `プレイヤー: ${currentUser.player_name}` : `PLAYER: ${currentUser.player_name}`;
        modalBody.innerHTML = `
            <p style="font-size:0.82rem;color:#cbd5e1;">${currentLang === 'ja' ? 'ログイン中です。ゲーム終了後のスコア登録にこの名前が使われます。' : 'Signed in. Your scores are saved under this player name.'}</p>
            <div id="acc-history-wrap" style="margin-top:6px;">${currentLang === 'ja' ? '記録を読み込み中...' : 'Loading records...'}</div>
            <div class="account-btn-row" style="margin-top:12px;">
                <button type="button" class="btn-acc-danger" id="btn-acc-logout">${currentLang === 'ja' ? 'ログアウト' : 'Log Out'}</button>
            </div>
        `;
        document.getElementById('btn-acc-logout').addEventListener('click', () => {
            saveCurrentUser(null);
            void renderAccountModal();
        });
        const rows = await fetchPlayerHistory(currentUser.player_name);
        const wrap = document.getElementById('acc-history-wrap');
        if (!wrap) return;
        if (!rows.length) {
            wrap.innerHTML = `<p style="color:var(--muted);font-size:0.78rem;">${currentLang === 'ja' ? 'まだ登録された記録がありません。' : 'No saved scores yet.'}</p>`;
        } else {
            const trs = rows.map(r => `
                <tr>
                    <td>${(t.tabs[r.mode] || r.mode)}</td>
                    <td>${r.chord_size === 4 ? '4和音' : '3和音'}</td>
                    <td class="num">${Number(r.score || 0).toLocaleString()}</td>
                </tr>`).join('');
            wrap.innerHTML = `
                <table class="rank-table">
                    <thead><tr><th>MODE</th><th>TYPE</th><th style="text-align:right;">SCORE</th></tr></thead>
                    <tbody>${trs}</tbody>
                </table>`;
        }
        return;
    }

    modalTitle.textContent = currentLang === 'ja' ? 'プレイヤーログイン / 新規登録' : 'PLAYER LOGIN / SIGN UP';
    modalBody.innerHTML = `
        <div class="account-form">
            <div class="account-field">
                <label for="acc-name-input">${currentLang === 'ja' ? 'ニックネーム (1〜16文字)' : 'Nickname (1-16 chars)'}</label>
                <input id="acc-name-input" type="text" maxlength="16" placeholder="Player" value="${getSavedPlayerName().replace(/"/g, '&quot;')}">
            </div>
            <div class="account-field">
                <label for="acc-pass-input">${currentLang === 'ja' ? '合言葉 / PIN (4文字以上)' : 'Passcode / PIN (4+ chars)'}</label>
                <input id="acc-pass-input" type="password" maxlength="32" placeholder="••••">
            </div>
            <div id="acc-status-msg" class="rank-note" style="margin-top:2px;"></div>
            <div class="account-btn-row">
                <button type="button" class="btn-acc-primary" id="btn-acc-login">${currentLang === 'ja' ? 'ログイン' : 'Log In'}</button>
                <button type="button" class="btn-acc-secondary" id="btn-acc-signup">${currentLang === 'ja' ? '新規登録' : 'Sign Up'}</button>
            </div>
        </div>
        <div class="rank-note">${currentLang === 'ja'
            ? '※ 同じニックネームと合言葉を使えば、別の端末からでも自分の記録を引き継げます。'
            : 'Use the same nickname and passcode on any device to keep your records.'}</div>
    `;
    const nameEl = document.getElementById('acc-name-input');
    const passEl = document.getElementById('acc-pass-input');
    const msgEl = document.getElementById('acc-status-msg');
    document.getElementById('btn-acc-login').addEventListener('click', async () => {
        const res = await loginPlayerAccount(nameEl.value, passEl.value);
        if (res.ok) void renderAccountModal();
        else { msgEl.style.color = '#fb7185'; msgEl.textContent = res.msg; }
    });
    document.getElementById('btn-acc-signup').addEventListener('click', async () => {
        const res = await registerPlayerAccount(nameEl.value, passEl.value);
        if (res.ok) void renderAccountModal();
        else { msgEl.style.color = '#fb7185'; msgEl.textContent = res.msg; }
    });
}

function showAccountModal() {
    if (hasStarted && !isGameOver && !isCountingDown) {
        isPaused = true;
        syncPauseUI();
    }
    modalKind = 'account';
    modalLangToggle.style.display = 'flex';
    modalPrimaryBtn.textContent = i18n[currentLang].closeBtn;
    modalOverlay.classList.add('open');
    void renderAccountModal();
}

function renderPrivacyModal() {
    const isJa = currentLang === 'ja';
    modalTitle.textContent = isJa ? 'プライバシーポリシー・お問い合わせ' : 'PRIVACY POLICY & CONTACT';
    modalBody.innerHTML = isJa ? `
        <div class="privacy-section">
            <h4>1. 取得する情報</h4>
            <ul>
                <li>プレイヤー名（ニックネーム：1〜16文字）</li>
                <li>ログイン用の合言葉（端末側でSHA-256ハッシュ化した値のみ送信）</li>
                <li>ゲームのスコア、最大コンボ数、プレイしたモード・和音設定</li>
                <li>言語・音量などのブラウザ内設定（localStorage）</li>
            </ul>
        </div>
        <div class="privacy-section">
            <h4>2. 利用目的</h4>
            <p>オンラインランキングの表示、別端末へのスコア引き継ぎ、およびゲーム設定の保持のみに使用します。</p>
        </div>
        <div class="privacy-section">
            <h4>3. 保存先と第三者提供</h4>
            <p>オンライン記録は外部データベース（Supabase）に保存されます。法令に基づく場合を除き、取得した情報を第三者へ提供・販売することはありません。</p>
        </div>
        <div class="privacy-section">
            <h4>4. データの削除・お問い合わせ</h4>
            <p>登録データの削除依頼や不具合・権利に関するお問い合わせは、製作者「だらぶっか」の下記アカウントまでご連絡ください。</p>
            <div class="privacy-contact-links">
                <a href="https://x.com/dara_dara_bouka" target="_blank" rel="noopener noreferrer">𝕏 @dara_dara_bouka</a>
                <a href="https://github.com/dara-dara-bouka" target="_blank" rel="noopener noreferrer">GitHub @dara-dara-bouka</a>
            </div>
        </div>
        <div class="privacy-section">
            <h4>5. 免責事項</h4>
            <p>本サイトは個人制作の無料ブラウザゲームです。予告なく内容の変更・公開停止、またはランキングデータの初期化を行う場合があります。</p>
        </div>
    ` : `
        <div class="privacy-section">
            <h4>1. Information Collected</h4>
            <ul>
                <li>Player nickname (1–16 characters)</li>
                <li>Passcode (only a client-side SHA-256 hash is transmitted)</li>
                <li>Game scores, max combo, mode, and chord type</li>
                <li>Local preferences such as language and volume (localStorage)</li>
            </ul>
        </div>
        <div class="privacy-section">
            <h4>2. Purpose of Use</h4>
            <p>Used solely for displaying the online leaderboard, syncing scores across devices, and saving your game preferences.</p>
        </div>
        <div class="privacy-section">
            <h4>3. Storage & Third-Party Sharing</h4>
            <p>Online records are stored in Supabase. Your data is never sold or shared with third parties unless required by law.</p>
        </div>
        <div class="privacy-section">
            <h4>4. Data Deletion & Contact</h4>
            <p>To request deletion of your stored records or contact the creator (dara-dara-bouka), please reach out via:</p>
            <div class="privacy-contact-links">
                <a href="https://x.com/dara_dara_bouka" target="_blank" rel="noopener noreferrer">𝕏 @dara_dara_bouka</a>
                <a href="https://github.com/dara-dara-bouka" target="_blank" rel="noopener noreferrer">GitHub @dara-dara-bouka</a>
            </div>
        </div>
        <div class="privacy-section">
            <h4>5. Disclaimer</h4>
            <p>This is a free personal web game. Features or leaderboard data may be updated, reset, or discontinued without prior notice.</p>
        </div>
    `;
}

function showPrivacyModal() {
    if (hasStarted && !isGameOver && !isCountingDown) {
        isPaused = true;
        syncPauseUI();
    }
    modalKind = 'privacy';
    modalLangToggle.style.display = 'flex';
    modalPrimaryBtn.textContent = i18n[currentLang].closeBtn;
    modalOverlay.classList.add('open');
    renderPrivacyModal();
}

function hasSupabaseConfig() {
    return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}
function getSavedPlayerName() {
    try { return localStorage.getItem('ho_player_name') || ''; } catch (e) { return ''; }
}
async function fetchRankings(mode, cSize) {
    if (hasSupabaseConfig()) {
        try {
            const url = `${SUPABASE_URL.replace(/\/$/, '')}/rest/v1/scores?mode=eq.${encodeURIComponent(mode)}&chord_size=eq.${cSize}&order=score.desc&limit=10`;
            const hdrs = { apikey: SUPABASE_ANON_KEY };
            if (SUPABASE_ANON_KEY.startsWith('eyJ')) hdrs.Authorization = `Bearer ${SUPABASE_ANON_KEY}`;
            const res = await fetch(url, { headers: hdrs });
            if (res.ok) return { remote: true, rows: await res.json() };
        } catch (e) { /* fall back to local */ }
    }
    try {
        const raw = localStorage.getItem(`ho_board_${mode}_${cSize}`);
        const rows = raw ? JSON.parse(raw) : [];
        return { remote: false, rows };
    } catch (e) {
        return { remote: false, rows: [] };
    }
}
async function submitScoreRecord(playerName, mode, cSize, scoreVal, maxComboVal) {
    const cleanName = (playerName || 'GUEST').trim().slice(0, 16) || 'GUEST';
    try { localStorage.setItem('ho_player_name', cleanName); } catch (e) {}
    const entry = {
        player_name: cleanName,
        mode,
        chord_size: cSize,
        score: Math.max(0, Math.round(scoreVal)),
        max_combo: Math.max(0, Math.round(maxComboVal)),
        created_at: new Date().toISOString()
    };
    try {
        const key = `ho_board_${mode}_${cSize}`;
        const cur = JSON.parse(localStorage.getItem(key) || '[]');
        cur.push(entry);
        cur.sort((a, b) => b.score - a.score);
        localStorage.setItem(key, JSON.stringify(cur.slice(0, 10)));
    } catch (e) {}

    if (hasSupabaseConfig()) {
        try {
            const url = `${SUPABASE_URL.replace(/\/$/, '')}/rest/v1/scores`;
            const res = await fetch(url, {
                method: 'POST',
                headers: (() => {
                    const h = {
                        'Content-Type': 'application/json',
                        apikey: SUPABASE_ANON_KEY,
                        Prefer: 'return=minimal'
                    };
                    if (SUPABASE_ANON_KEY.startsWith('eyJ')) h.Authorization = `Bearer ${SUPABASE_ANON_KEY}`;
                    return h;
                })(),
                body: JSON.stringify({
                    player_name: entry.player_name,
                    mode: entry.mode,
                    chord_size: entry.chord_size,
                    score: entry.score,
                    max_combo: entry.max_combo
                })
            });
            return { ok: res.ok, remote: true };
        } catch (e) {
            return { ok: false, remote: true };
        }
    }
    return { ok: true, remote: false };
}
async function renderRankingModal(mode = gameMode, cSize = chordSize) {
    const oldRankSel = document.getElementById('rank-mode-select');
    if (oldRankSel && enhancedSelects.has(oldRankSel)) {
        enhancedSelects.get(oldRankSel).menu.remove();
        enhancedSelects.delete(oldRankSel);
    }
    const t = i18n[currentLang];
    modalTitle.textContent = currentLang === 'ja' ? 'ランキング / LEADERBOARD' : 'LEADERBOARD';
    const modeOpts = ['puzzle', 'timing', 'survival', 'bridge', 'mod', 'hunter', 'detective', 'window', 'domino', 'reflector']
        .map(m => `<option value="${m}" ${m === mode ? 'selected' : ''}>${t.tabs[m]}</option>`).join('');
    modalBody.innerHTML = `
        <div class="rank-controls">
            <select id="rank-mode-select">${modeOpts}</select>
            <div class="chord-seg-group" id="rank-chord-seg">
                <button type="button" class="chord-seg-btn ${cSize === 3 ? 'active' : ''}" data-rsize="3">${currentLang === 'ja' ? '3和音' : 'Triad'}</button>
                <button type="button" class="chord-seg-btn ${cSize === 4 ? 'active' : ''}" data-rsize="4">${currentLang === 'ja' ? '4和音' : '7th'}</button>
            </div>
        </div>
        <div id="rank-list-wrap">${currentLang === 'ja' ? '読み込み中...' : 'Loading...'}</div>
        <div class="rank-note">${hasSupabaseConfig()
            ? (currentLang === 'ja' ? '※ Supabase オンラインランキングと接続中です。' : 'Connected to Supabase global leaderboard.')
            : (currentLang === 'ja' ? '※ 現在はローカル記録を表示しています。HTML内の SUPABASE_URL / SUPABASE_ANON_KEY を設定すると他プレイヤーの記録も共有できます。' : 'Showing local records. Set SUPABASE_URL & SUPABASE_ANON_KEY in HTML to share global scores.')}</div>
    `;
    const mSel = document.getElementById('rank-mode-select');
    enhanceSelect(mSel);
    mSel.addEventListener('change', () => renderRankingModal(mSel.value, cSize));
    document.querySelectorAll('#rank-chord-seg .chord-seg-btn').forEach(btn => {
        btn.addEventListener('click', () => renderRankingModal(mSel.value, parseInt(btn.dataset.rsize, 10)));
    });

    const { rows } = await fetchRankings(mode, cSize);
    const wrap = document.getElementById('rank-list-wrap');
    if (!wrap) return;
    if (!rows.length) {
        wrap.innerHTML = `<p style="color:var(--muted);padding:12px 0;">${currentLang === 'ja' ? 'まだ記録がありません。プレイ後に記録を登録できます！' : 'No scores yet. Play a round and submit your score!'}</p>`;
        return;
    }
    const trs = rows.map((r, idx) => {
        const rankClass = idx === 0 ? 'r1' : (idx === 1 ? 'r2' : (idx === 2 ? 'r3' : ''));
        return `
        <tr>
            <td><span class="rank-badge ${rankClass}">${idx + 1}</span></td>
            <td style="font-weight:600;color:#f8fafc;">${String(r.player_name || 'GUEST').replace(/</g, '&lt;')}</td>
            <td class="num">${Number(r.score || 0).toLocaleString()}</td>
            <td class="num" style="color:#fbbf24;">${Number(r.max_combo || 0)}</td>
        </tr>`;
    }).join('');
    wrap.innerHTML = `
        <table class="rank-table">
            <thead><tr><th>#</th><th>PLAYER</th><th style="text-align:right;">SCORE</th><th style="text-align:right;">COMBO</th></tr></thead>
            <tbody>${trs}</tbody>
        </table>`;
}
function showRankingModal() {
    if (hasStarted && !isGameOver && !isCountingDown) {
        isPaused = true;
        syncPauseUI();
    }
    modalKind = 'ranking';
    modalLangToggle.style.display = 'flex';
    modalPrimaryBtn.textContent = i18n[currentLang].closeBtn;
    modalOverlay.classList.add('open');
    void renderRankingModal(gameMode, chordSize);
}

function endGame(title, htmlSummary) {
    if (isGameOver) return;
    isGameOver = true;
    isPaused = false;
    clearDetPlayTimers();
    syncPauseUI();
    syncExpBottomBar();
    modalKind = 'gameover';
    modalLangToggle.style.display = 'none';
    modalTitle.textContent = title;
    const prev = getBest(gameMode);
    if (score > prev) { try { localStorage.setItem(`ho_best_${gameMode}`, score); } catch (e) {} }
    const note = score > prev ? 'NEW RECORD!' : `BEST: ${prev.toLocaleString()} pts`;
    const activeName = currentUser ? currentUser.player_name : getSavedPlayerName();
    const savedName = activeName.replace(/"/g, '&quot;');
    modalBody.innerHTML = `
        <p>${htmlSummary}<br><strong>${note}</strong></p>
        <div class="rank-submit-box">
            <input id="rank-name-input" type="text" maxlength="16" placeholder="${currentLang === 'ja' ? 'ニックネーム (例: Player)' : 'Nickname'}" value="${savedName}" ${currentUser ? 'readonly' : ''}>
            <button type="button" class="toggle-chip on" id="btn-rank-submit">${currentLang === 'ja' ? '記録を登録' : 'Save Score'}</button>
        </div>
        <div id="rank-submit-status" class="rank-note" style="margin-top:6px;">${currentUser ? (currentLang === 'ja' ? `ログイン中: ${currentUser.player_name}` : `Signed in as: ${currentUser.player_name}`) : ''}</div>
    `;
    const submitBtn = document.getElementById('btn-rank-submit');
    if (submitBtn) {
        submitBtn.addEventListener('click', async () => {
            submitBtn.disabled = true;
            const nameVal = document.getElementById('rank-name-input').value;
            const res = await submitScoreRecord(nameVal, gameMode, chordSize, score, maxCombo);
            const statusEl = document.getElementById('rank-submit-status');
            if (statusEl) {
                statusEl.style.color = '#5eead4';
                statusEl.textContent = res.remote
                    ? (res.ok ? (currentLang === 'ja' ? 'オンラインランキングに登録しました！' : 'Saved to global leaderboard!') : (currentLang === 'ja' ? 'ローカルに保存しました（通信エラー）' : 'Saved locally (network error)'))
                    : (currentLang === 'ja' ? 'ローカルランキングに保存しました！（上部の「ランキング」から確認できます）' : 'Saved to local leaderboard!');
            }
        });
    }
    modalPrimaryBtn.textContent = i18n[currentLang].playAgainBtn;

    clearGameOverBanner();
    const go = document.getElementById('gameover-overlay');
    const goTitle = document.getElementById('gameover-banner-title');
    if (goTitle) goTitle.textContent = title || 'GAME OVER';
    if (go) {
        // Force reflow so transition always plays cleanly
        void go.offsetWidth;
        go.classList.add('active');
        gameOverTimerId = setTimeout(() => {
            go.classList.remove('active');
            modalOverlay.classList.add('open');
            gameOverTimerId = null;
        }, 1350);
    } else {
        modalOverlay.classList.add('open');
    }
}

function renderHelpModalContent() {
    const t = i18n[currentLang];
    modalTitle.textContent = t.helpModalTitle;
    modalBody.innerHTML = t.helpHtml;
    modalPrimaryBtn.textContent = t.closeBtn;
}

function showHelpModal() {
    isPaused = true;
    syncPauseUI();
    modalKind = 'help';
    modalLangToggle.style.display = 'inline-flex';
    renderHelpModalContent();
    modalOverlay.classList.add('open');
}

