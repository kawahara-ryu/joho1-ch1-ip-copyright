/**
 * 知財鑑定ラボ 〜パクリ猫の違法コピー鑑定所＆CCバブル工房〜
 * 高校情報I 第1章体験型教材（パズルボブル／マジカルドロップ風アーケード全マシマシ版）
 */

// ==========================================
// 0. 選択肢シャッフル ＆ 均等分散バランス配置
// ==========================================
function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

function buildBalancedSlots(count, optionCount = 4) {
    const slots = [];
    const fullSets = Math.floor(count / optionCount);
    const rem = count % optionCount;
    for (let s = 0; s < fullSets; s++) {
        for (let k = 0; k < optionCount; k++) slots.push(k);
    }
    if (rem > 0) {
        const extra = shuffleArray(Array.from({ length: optionCount }, (_, k) => k)).slice(0, rem);
        slots.push(...extra);
    }
    return shuffleArray(slots);
}

function buildBalancedExamOptions(q, targetSlot) {
    const correctText = q.opts[q.ans];
    const distractors = shuffleArray(q.opts.filter((_, idx) => idx !== q.ans));
    const ordered = distractors.slice();
    ordered.splice(targetSlot, 0, correctText);
    return { ordered, ansIdx: targetSlot };
}

// ==========================================
// 1. サウンドエンジン（BGM初期OFF / SE独立ON / パズル連鎖ピッチ上昇SE）
// ==========================================
class SoundController {
    constructor() {
        this.ctx = null;
        this.bgmEnabled = false;
        this.seEnabled = true;
        this.currentTrack = null;
        this.bgmTitle = document.getElementById('bgm-title');
        this.bgmMain = document.getElementById('bgm-main');
    }

    initCtx() {
        if (!this.ctx) {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (AudioContext) this.ctx = new AudioContext();
        }
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume().catch(() => {});
        }
    }

    toggleBgm() {
        this.bgmEnabled = !this.bgmEnabled;
        const btn = document.getElementById('btn-bgm');
        if (btn) {
            btn.textContent = this.bgmEnabled ? '🎵 BGM: ON' : '🎵 BGM: OFF';
            btn.classList.toggle('is-on', this.bgmEnabled);
            btn.setAttribute('aria-pressed', String(this.bgmEnabled));
        }
        if (this.bgmEnabled) {
            this.playBGM(appState.currentStage === 0 ? 'title' : 'main');
        } else {
            this.stopAllBGM();
        }
    }

    toggleSe() {
        this.seEnabled = !this.seEnabled;
        const btn = document.getElementById('btn-se');
        if (btn) {
            btn.textContent = this.seEnabled ? '🔊 SE: ON' : '🔇 SE: OFF';
            btn.classList.toggle('is-on', this.seEnabled);
            btn.setAttribute('aria-pressed', String(this.seEnabled));
        }
        if (this.seEnabled) this.playClick();
    }

    playBGM(type) {
        if (!this.bgmEnabled) return;
        const target = type === 'title' ? this.bgmTitle : this.bgmMain;
        if (this.currentTrack === type && target && !target.paused) return;
        this.stopAllBGM();
        this.currentTrack = type;
        try {
            if (type === 'title' && this.bgmTitle) {
                this.bgmTitle.volume = 0.24;
                this.bgmTitle.currentTime = 0;
                this.bgmTitle.play().catch(() => {});
            } else if (type === 'main' && this.bgmMain) {
                this.bgmMain.volume = 0.22;
                this.bgmMain.currentTime = 0;
                this.bgmMain.play().catch(() => {});
            }
        } catch (e) {}
    }

    stopAllBGM() {
        this.currentTrack = null;
        if (this.bgmTitle) this.bgmTitle.pause();
        if (this.bgmMain) this.bgmMain.pause();
    }

    playTone(freq, duration = 0.14, type = 'sine', gainVal = 0.15) {
        if (!this.seEnabled) return;
        this.initCtx();
        if (!this.ctx) return;
        try {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
            gain.gain.setValueAtTime(gainVal, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start();
            osc.stop(this.ctx.currentTime + duration);
        } catch (e) {}
    }

    playPop() {
        this.playTone(620, 0.06, 'sine', 0.14);
        setTimeout(() => this.playTone(940, 0.08, 'triangle', 0.13), 40);
    }

    playChain(chainCount = 1) {
        if (!this.seEnabled) return;
        const scale = [523.25, 587.33, 659.25, 698.46, 783.99, 880.0, 987.77, 1046.5, 1174.66, 1318.5];
        const base = scale[Math.min(Math.max(chainCount - 1, 0), scale.length - 1)];
        this.playTone(base, 0.12, 'triangle', 0.18);
        setTimeout(() => this.playTone(base * 1.25, 0.14, 'triangle', 0.18), 65);
        setTimeout(() => this.playTone(base * 1.5, 0.18, 'square', 0.11), 130);
    }

    playCorrect() {
        this.playChain(Math.max(1, appState.chain));
    }

    playAlert() {
        if (!this.seEnabled) return;
        this.playTone(230, 0.18, 'sawtooth', 0.14);
        setTimeout(() => this.playTone(165, 0.25, 'sawtooth', 0.14), 120);
    }

    playSiren() {
        if (!this.seEnabled) return;
        this.initCtx();
        if (!this.ctx) return;
        try {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(580, this.ctx.currentTime);
            osc.frequency.linearRampToValueAtTime(920, this.ctx.currentTime + 0.24);
            osc.frequency.linearRampToValueAtTime(580, this.ctx.currentTime + 0.48);
            gain.gain.setValueAtTime(0.16, this.ctx.currentTime);
            gain.gain.linearRampToValueAtTime(0.01, this.ctx.currentTime + 0.48);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start();
            osc.stop(this.ctx.currentTime + 0.48);
        } catch (e) {}
    }

    playUnlock() {
        if (!this.seEnabled) return;
        this.playTone(880, 0.1, 'sine', 0.16);
        setTimeout(() => this.playTone(1318.5, 0.11, 'triangle', 0.17), 70);
        setTimeout(() => this.playTone(1760, 0.16, 'triangle', 0.18), 140);
    }

    playClick() { this.playTone(780, 0.045, 'sine', 0.11); }

    playWarp() {
        if (!this.seEnabled) return;
        this.initCtx();
        if (!this.ctx) return;
        try {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(320, this.ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(1080, this.ctx.currentTime + 0.14);
            gain.gain.setValueAtTime(0.11, this.ctx.currentTime);
            gain.gain.linearRampToValueAtTime(0.01, this.ctx.currentTime + 0.14);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start();
            osc.stop(this.ctx.currentTime + 0.14);
        } catch (e) {}
    }

    playFanfare() {
        if (!this.seEnabled) return;
        const melody = [
            { f: 523.25, d: 0.12 },
            { f: 659.25, d: 0.12 },
            { f: 783.99, d: 0.12 },
            { f: 1046.5, d: 0.42 }
        ];
        let delay = 0;
        melody.forEach(item => {
            setTimeout(() => this.playTone(item.f, item.d, 'triangle', 0.19), delay);
            delay += 105;
        });
    }
}

const sound = new SoundController();
function toggleBgm() { sound.toggleBgm(); }
function toggleSe() { sound.toggleSe(); }

// ==========================================
// 2. アプリ全体ステート ＆ アーケード連鎖エンジン
// ==========================================
const appState = {
    currentStage: 0,
    completedStages: new Set(),

    // アーケードスコア＆連鎖
    score: 0,
    chain: 0,
    maxChain: 0,
    calloutTimer: null,

    // Stage 1
    selectedPartId: null,
    slottedParts: { patent: null, utility: null, design: null, trademark: null },
    stage1PartsOrder: [],
    stage1SlotsOrder: [],

    // Stage 2
    quoteRatio: 25,
    switches: { quotes: false, source: false, necessity: false, noModify: false },
    privSolved: new Set(),

    // Stage 3
    ccState: { BY: true, NC: false, ND: false, SA: false },
    ccConflictFound: false,
    ccQueue: [],
    customerIndex: 0,
    ccScore: 0,
    ccCaseLocked: false,
    ccCompleted: false,
    stage3Cleared: false,

    // Stage 4
    timelineYear: 2026,
    stage4TimelineDone: false,
    isPianoSelf: false,
    stage4PianoDone: false,
    stage4Cleared: false,

    // Stage 5
    aiCaseIndex: 0,
    aiCaseLocked: false,

    // Stage 6
    examPerfect: false
};

const REACTION_LINES = {
    hit: [
        '「おっ、バブル弾けたニャ…時給は変わらんけど気持ちいいニャ…」',
        '「2連鎖ニャ！このまま全消ししてコタツで14時間寝たいニャ…」',
        '「GREAT連鎖ニャ！特許庁の受付よりサクサク進むニャ！」',
        '「FEVERニャ！！おじゃまパクリ玉がみるみる溶けてるニャ！」'
    ],
    miss: [
        '「おじゃまバブル降ってきたニャ…解説読んで巻き返すニャ…」',
        '「あわわ…連鎖が止まったニャ…でもコンティニュー無限だから安心ニャ…」'
    ]
};

function updateArcadeHud() {
    const scoreEl = document.getElementById('hud-score-val');
    const chainEl = document.getElementById('hud-chain-val');
    const clearEl = document.getElementById('hud-clear-val');
    if (scoreEl) scoreEl.textContent = String(appState.score).padStart(6, '0');
    if (chainEl) chainEl.textContent = `${appState.chain} CHAIN`;
    if (clearEl) clearEl.textContent = `${appState.completedStages.size} / 6`;

    for (let i = 1; i <= 4; i++) {
        const orb = document.getElementById(`orb-${i}`);
        if (orb) orb.classList.toggle('lit', appState.chain >= i);
    }
}

function showCallout(text, isMiss = false) {
    const el = document.getElementById('chain-callout');
    if (!el) return;
    el.textContent = text;
    el.className = `chain-callout show ${isMiss ? 'miss' : ''}`;
    if (appState.calloutTimer) clearTimeout(appState.calloutTimer);
    appState.calloutTimer = setTimeout(() => {
        el.classList.remove('show');
    }, 1500);
}

function setReaction(face, badge, text) {
    const fEl = document.getElementById('reaction-face');
    const bEl = document.getElementById('reaction-badge');
    const tEl = document.getElementById('reaction-text');
    if (fEl) fEl.textContent = face;
    if (bEl) bEl.textContent = badge;
    if (tEl) tEl.textContent = text;
}

function recordChainHit(points = 1000, customNote = '') {
    appState.chain++;
    if (appState.chain > appState.maxChain) appState.maxChain = appState.chain;
    const bonus = points + Math.min(appState.chain - 1, 8) * 250;
    appState.score += bonus;
    updateArcadeHud();
    sound.playChain(appState.chain);

    let call = `${appState.chain} CHAIN! +${bonus}`;
    if (appState.chain >= 5) call = `🔥 ${appState.chain} CHAIN! EXCELLENT!!`;
    else if (appState.chain >= 3) call = `✨ ${appState.chain} CHAIN! GREAT!!`;
    showCallout(call, false);

    const line = customNote || REACTION_LINES.hit[Math.min(appState.chain - 1, REACTION_LINES.hit.length - 1)];
    setReaction(appState.chain >= 3 ? '😻' : '🐱', `${appState.chain} CHAIN!`, line);
}

function recordChainMiss(customNote = '') {
    appState.chain = 0;
    updateArcadeHud();
    sound.playAlert();
    showCallout('💥 MISS! 連鎖リセット', true);
    const line = customNote || REACTION_LINES.miss[Math.floor(Math.random() * REACTION_LINES.miss.length)];
    setReaction('🙀', 'CHAIN RESET', line);
}

function startLab() {
    sound.playPop();
    goToStage(1);
    sound.playBGM('main');
}

function goToStage(stageNum) {
    appState.currentStage = stageNum;

    document.querySelectorAll('.screen').forEach(el => el.classList.remove('active'));
    const targetId = stageNum === 0
        ? 'screen-title'
        : (stageNum === 'clear' ? 'screen-clear' : `screen-stage${stageNum}`);
    const targetScreen = document.getElementById(targetId);
    if (targetScreen) targetScreen.classList.add('active');

    const reactBar = document.getElementById('puzzle-reaction-bar');
    if (reactBar) reactBar.classList.toggle('hidden', stageNum === 0 || stageNum === 'clear');

    updateNav();
    updateArcadeHud();

    if (stageNum === 0) sound.playBGM('title');
    else sound.playBGM('main');
    if (stageNum === 1) { initStage1(); setReaction('🐱', 'ROUND 1', '「4色ドロップを正しい権利スロットへ仕分けるニャ！」'); }
    if (stageNum === 2) { initStage2(); setReaction('⚖️', 'ROUND 2', '「引用スライダー＆私的使用2択バブルで炎上を回避せよニャ！」'); }
    if (stageNum === 3) { initStage3(); setReaction('🎨', 'ROUND 3', '「NDとSAを両方押して矛盾バブルを破裂させるニャ！」'); }
    if (stageNum === 4) { initStage4(); setReaction('⏳', 'ROUND 4', '「2060年へワープ＆ピアノ生録音で二重ロック解錠ニャ！」'); }
    if (stageNum === 5) { initStage5AI(); setReaction('🤖', 'ROUND 5', '「生成AIの3大論点！30条の4と依拠性・類似性を見抜くニャ！」'); }
    if (stageNum === 6) { startExam(false); setReaction('🎓', 'FINAL BOSS', '「おじゃまパクリ玉8個を連鎖で全消しして昇進ニャ！」'); }
    if (stageNum === 'clear') initClearScreen();

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function jumpToStage(num) {
    sound.playClick();
    goToStage(num);
}

function updateNav() {
    for (let i = 1; i <= 6; i++) {
        const btn = document.getElementById(`nav-step-${i}`);
        if (!btn) continue;
        btn.classList.remove('active');
        if (appState.currentStage === i) btn.classList.add('active');
        if (appState.completedStages.has(i)) btn.classList.add('completed');
    }
    updateArcadeHud();
}

// ==========================================
// 3. STAGE 1: 4大産業財産権・解体仕分けバブルパズル
// ==========================================
const STAGE1_DATA = {
    parts: [
        { id: 'brain', title: '① 高度なAI給餌プログラム', desc: '自然法則を利用した高度な技術的思想の創作（新技術）', match: 'patent' },
        { id: 'ear', title: '② 耳の開閉・折りたたみ構造', desc: '物品の形状や構造に関する小規模な工夫・考案（ちょっとした工夫）', match: 'utility' },
        { id: 'body', title: '③ 流線型サイバー猫フォルム', desc: '美感を起こさせる物品の形状・模様・色彩の外観デザイン', match: 'design' },
        { id: 'logo', title: '④ NEKO-TECH登録ロゴマーク', desc: '自社の商品やサービスを他社と区別するための文字や記号', match: 'trademark' }
    ],
    slots: [
        { id: 'patent', name: '🔴 特許権', period: '出願から20年', desc: '高度な発明を保護' },
        { id: 'utility', name: '🔵 実用新案権', period: '出願から10年', desc: '構造や形状の小工夫' },
        { id: 'design', name: '🟡 意匠権', period: '出願から25年', desc: 'デザインや外観を保護' },
        { id: 'trademark', name: '🟢 商標権', period: '登録から10年(更新可)', desc: 'ブランド名・ロゴを保護' }
    ]
};

function initStage1() {
    if (appState.stage1PartsOrder.length === 0 || appState.stage1SlotsOrder.length === 0) {
        const shuffledSlots = shuffleArray(STAGE1_DATA.slots);
        let shuffledParts = shuffleArray(STAGE1_DATA.parts);
        for (let attempt = 0; attempt < 40; attempt++) {
            const hasSamePos = shuffledParts.some((p, i) => p.match === shuffledSlots[i].id);
            if (!hasSamePos) break;
            shuffledParts = shuffleArray(STAGE1_DATA.parts);
        }
        if (shuffledParts.some((p, i) => p.match === shuffledSlots[i].id)) {
            shuffledParts = shuffledSlots.map((slot, i) => {
                const shiftedSlot = shuffledSlots[(i + 1) % shuffledSlots.length];
                return STAGE1_DATA.parts.find(p => p.match === shiftedSlot.id);
            });
        }
        appState.stage1SlotsOrder = shuffledSlots;
        appState.stage1PartsOrder = shuffledParts;
    }
    renderStage1Parts();
    renderStage1Slots();
    checkStage1Ready();
}

function renderStage1Parts() {
    const pool = document.getElementById('parts-pool');
    if (!pool) return;
    pool.innerHTML = '';
    const list = appState.stage1PartsOrder.length ? appState.stage1PartsOrder : STAGE1_DATA.parts;
    list.forEach(part => {
        const isSlotted = Object.values(appState.slottedParts).includes(part.id);
        const isSelected = appState.selectedPartId === part.id;
        const chip = document.createElement('div');
        chip.className = `part-chip ${isSlotted ? 'slotted' : ''} ${isSelected ? 'selected' : ''}`;
        chip.dataset.partId = part.id;
        chip.innerHTML = `
            <div class="part-chip-title">${part.title}</div>
            <div class="part-chip-desc">${part.desc}</div>
        `;
        chip.onclick = () => selectPart(part.id);
        pool.appendChild(chip);
    });
}

function renderStage1Slots() {
    const grid = document.getElementById('slots-grid');
    if (!grid) return;
    grid.innerHTML = '';
    const list = appState.stage1SlotsOrder.length ? appState.stage1SlotsOrder : STAGE1_DATA.slots;
    list.forEach(slot => {
        const slottedPartId = appState.slottedParts[slot.id];
        const slottedPart = STAGE1_DATA.parts.find(p => p.id === slottedPartId);

        const card = document.createElement('div');
        card.className = `slot-card ${appState.selectedPartId ? 'active-target' : ''}`;
        card.id = `slot-card-${slot.id}`;
        card.dataset.slot = slot.id;
        card.innerHTML = `
            <div class="slot-header">
                <span class="slot-name">${slot.name}</span>
                <span class="slot-period">${slot.period}</span>
            </div>
            <div class="slot-dropzone ${slottedPart ? 'has-part' : ''}" onclick="slotPartInto('${slot.id}')">
                ${slottedPart ? `🫧 ${slottedPart.title}` : 'ここにドロップを配置'}
            </div>
        `;
        grid.appendChild(card);
    });
}

function selectPart(partId) {
    if (Object.values(appState.slottedParts).includes(partId)) return;
    sound.playPop();
    appState.selectedPartId = appState.selectedPartId === partId ? null : partId;
    renderStage1Parts();
    renderStage1Slots();
}

function slotPartInto(slotId) {
    if (!appState.selectedPartId) {
        if (appState.slottedParts[slotId]) {
            sound.playClick();
            appState.slottedParts[slotId] = null;
            renderStage1Parts();
            renderStage1Slots();
            checkStage1Ready();
        }
        return;
    }
    sound.playPop();
    appState.slottedParts[slotId] = appState.selectedPartId;
    appState.selectedPartId = null;
    renderStage1Parts();
    renderStage1Slots();
    checkStage1Ready();
}

function checkStage1Ready() {
    const allFilled = Object.values(appState.slottedParts).every(v => v !== null);
    const verifyBtn = document.getElementById('stage1-verify-btn');
    if (verifyBtn) verifyBtn.disabled = !allFilled;
}

function verifyStage1() {
    let allCorrect = true;
    STAGE1_DATA.slots.forEach(slot => {
        const slottedPartId = appState.slottedParts[slot.id];
        const part = STAGE1_DATA.parts.find(p => p.id === slottedPartId);
        const card = document.getElementById(`slot-card-${slot.id}`);
        if (!card) return;
        if (part && part.match === slot.id) {
            card.className = 'slot-card correct';
        } else {
            card.className = 'slot-card wrong';
            allCorrect = false;
        }
    });

    const feedback = document.getElementById('stage1-feedback');
    const verifyBtn = document.getElementById('stage1-verify-btn');
    const nextBtn = document.getElementById('stage1-next-btn');

    if (allCorrect) {
        recordChainHit(2000, '「4色産業財産権バブル一斉消し成功ニャ！特許20・実用10・意匠25・商標10年更新可ニャ！」');
        if (feedback) {
            feedback.innerHTML = '🎉 <strong>4色バブル全消しニャ！</strong> 特許（高度技術）・実用新案（構造小工夫）・意匠（外観）・商標（ロゴ）を完全仕分け！';
            feedback.style.color = 'var(--accent-emerald)';
        }
        if (verifyBtn) verifyBtn.style.display = 'none';
        if (nextBtn) nextBtn.style.display = 'inline-block';
        appState.completedStages.add(1);
        updateNav();
    } else {
        recordChainMiss('「赤くなったスロットが違うニャ！タップで外して入れ替えるニャ！」');
        if (feedback) {
            feedback.innerHTML = '⚠️ <strong>惜しいニャ！赤くなったスロットが違うぞ！</strong> スロットをタップして外し、特許と実用新案・意匠と商標を見直すニャ！';
            feedback.style.color = 'var(--accent-rose)';
        }
    }
}

// ==========================================
// 4. STAGE 2: 引用スライダー＆私的使用2択バブル＆炎上演出
// ==========================================
function initStage2() {
    updateQuoteView();
}

function onQuoteRatioChange(val) {
    appState.quoteRatio = parseInt(val, 10);
    sound.playClick();
    updateQuoteView();
}

function onQuoteSwitchChange() {
    sound.playPop();
    const qEl = document.getElementById('sw-quotes');
    const sEl = document.getElementById('sw-source');
    const nEl = document.getElementById('sw-necessity');
    const mEl = document.getElementById('sw-no-modify');
    appState.switches.quotes = !!(qEl && qEl.checked);
    appState.switches.source = !!(sEl && sEl.checked);
    appState.switches.necessity = !!(nEl && nEl.checked);
    appState.switches.noModify = !!(mEl && mEl.checked);
    updateQuoteView();
}

function updateQuoteView() {
    const quotePct = appState.quoteRatio;
    const ownPct = 100 - quotePct;

    const ownVal = document.getElementById('val-own-pct');
    const qVal = document.getElementById('val-quote-pct');
    const barOwn = document.getElementById('gauge-bar-own');
    const barQ = document.getElementById('gauge-bar-quote');
    if (ownVal) ownVal.textContent = `${ownPct}%`;
    if (qVal) qVal.textContent = `${quotePct}%`;
    if (barOwn) barOwn.style.width = `${ownPct}%`;
    if (barQ) barQ.style.width = `${quotePct}%`;

    const tip = document.getElementById('gauge-tip-text');
    if (tip) {
        if (quotePct > 50) {
            tip.innerHTML = '🚨 <strong>主従逆転警報！</strong> 引用文が自分の文章より多い（引用が「主」）ため違法！';
            tip.style.color = 'var(--accent-rose)';
        } else if (quotePct > 35) {
            tip.innerHTML = '⚠️ <strong>注意ライン！</strong> 引用の割合が高め。自分の考察をもっと増やそう！';
            tip.style.color = 'var(--accent-gold)';
        } else {
            tip.innerHTML = '✅ <strong>主従関係適正！</strong> 自分の文章が「主」、引用文が「従」になっているニャ！';
            tip.style.color = 'var(--accent-emerald)';
        }
    }

    const body = document.getElementById('report-rendered-body');
    const hasQuotes = appState.switches.quotes;
    const hasSource = appState.switches.source;
    const hasNoModify = appState.switches.noModify;

    const quoteText = hasNoModify
        ? '「AI技術の進歩に伴い、既存著作物の学習利用とクリエイターの権利保護のバランスが世界的な課題となっている。」'
        : '「AI技術の進歩は神レベルで超ヤバいから、クリエイターの権利なんて無視してガンガン使うべきである。」（※勝手に改変された文章）';

    const quoteHtml = hasQuotes
        ? `<blockquote class="p-quote-boxed">${quoteText}${hasSource ? '<cite class="p-source-tag">―― 引用元：情報倫理研究会編『デジタル著作権白書』p.42</cite>' : ''}</blockquote>`
        : `<div class="p-quote-raw">⚠️ [区別なし] ${quoteText}${hasSource ? '（情報倫理研究会編『デジタル著作権白書』より）' : ''}</div>`;

    if (body) {
        body.innerHTML = `
            <p class="p-own">近年、生成AIの普及によって著作権に関する議論が活発化している。高校生である私たちも正しいルールを理解することが不可欠である。</p>
            ${quoteHtml}
            <p class="p-own">この指摘にあるように、技術の進化を享受する一方で創作者への敬意を忘れてはならない。適法な引用要件を守ることが大切だと私は考える。</p>
        `;
    }

    const isMainSubValid = quotePct <= 40;
    const allSwitchesOn = appState.switches.quotes && appState.switches.source && appState.switches.necessity && appState.switches.noModify;
    const badge = document.getElementById('quote-legal-badge');
    if (badge) {
        if (isMainSubValid && allSwitchesOn) {
            badge.className = 'legal-badge badge-valid';
            badge.textContent = '⚖️ 合法引用クリア！（適法）';
        } else if (quotePct > 50) {
            badge.className = 'legal-badge badge-illegal';
            badge.textContent = '🚨 著作権侵害！（主従逆転）';
        } else {
            badge.className = 'legal-badge badge-warning';
            badge.textContent = '⚠️ 要件未達成（引用不成立）';
        }
    }
}

function verifyStage2() {
    const isMainSubValid = appState.quoteRatio <= 40;
    const allSwitchesOn = appState.switches.quotes && appState.switches.source && appState.switches.necessity && appState.switches.noModify;

    const feedback = document.getElementById('stage2-feedback');
    const verifyBtn = document.getElementById('stage2-verify-btn');
    const nextBtn = document.getElementById('stage2-next-btn');

    if (isMainSubValid && allSwitchesOn) {
        recordChainHit(2000, '「第32条の5要件コンプリートニャ！炎上回避でハイスコア更新ニャ！」');
        if (feedback) {
            feedback.innerHTML = '🎉 <strong>ROUND 2 クリアニャ！</strong> 「主従関係」「明瞭区別」「出所明示」「必然性」「改変禁止」を完全達成！';
            feedback.style.color = 'var(--accent-emerald)';
        }
        if (verifyBtn) verifyBtn.style.display = 'none';
        if (nextBtn) nextBtn.style.display = 'inline-block';
        appState.completedStages.add(2);
        updateNav();
    } else {
        recordChainMiss('「うわああ！違法引用でSNS大炎上したニャ！！」');
        sound.playSiren();
        openEnjoModal();
    }
}

function openEnjoModal() {
    const m = document.getElementById('modal-enjo');
    if (m) m.classList.add('active');
}

function closeEnjoModal() {
    sound.playClick();
    const m = document.getElementById('modal-enjo');
    if (m) m.classList.remove('active');
    const feedback = document.getElementById('stage2-feedback');
    if (feedback) {
        feedback.innerHTML = '⚠️ <strong>大炎上からコンティニュー！</strong> 引用比率を40%以下にし、4つの必須スイッチをすべてONにするニャ！';
        feedback.style.color = 'var(--accent-rose)';
    }
}

// 私的使用＆学校利用 2択バブルジャッジ
const PRIV_CASES = {
    1: { safe: true, text: '🟢 合法（第30条 私的使用）', desc: '自分自身で復習するために撮影・保存する行為は「私的使用のための複製」で適法ニャ！' },
    2: { safe: false, text: '🔴 違法（公衆送信権侵害）', desc: '鍵垢・非公開グループでもクラス全員など多数が見られるSNS投稿は私的使用の範囲外でNG！' },
    3: { safe: true, text: '🟢 合法（第35条 学校教育）', desc: '学校の授業で教員が必要限度でプリント配布・配信することは著作権法第35条で認められているニャ！' },
    4: { safe: false, text: '🔴 違法（第35条の対象外）', desc: '第35条は非営利の学校教育機関のみ対象！営利の学習塾・予備校での丸コピー配布は侵害ニャ！' }
};

function judgePrivCase(id, userSaysSafe) {
    const c = PRIV_CASES[id];
    if (!c) return;
    const resEl = document.getElementById(`priv-res-${id}`);
    const card = document.getElementById(`priv-card-${id}`);
    const prog = document.getElementById('priv-progress-badge');
    const isCorrect = (userSaysSafe === c.safe);

    if (isCorrect) {
        if (!appState.privSolved.has(id)) {
            appState.privSolved.add(id);
            recordChainHit(600, `「私的使用＆学校利用ジャッジ正解ニャ！ (${appState.privSolved.size}/4)」`);
        } else {
            sound.playPop();
        }
        if (card) {
            card.classList.add('solved');
            card.querySelectorAll('button').forEach(b => { b.disabled = true; });
        }
        if (resEl) {
            resEl.className = `priv-verdict ${c.safe ? 'safe' : 'danger'}`;
            resEl.innerHTML = `✅ <strong>正解！ ${c.text}</strong><br><small>${c.desc}</small>`;
        }
        if (prog) prog.textContent = `ジャッジ達成: ${appState.privSolved.size} / 4`;
    } else {
        recordChainMiss('「ひっかかったニャ！鍵垢SNSや営利塾はセーフにならないのが超頻出ポイントニャ！」');
        if (resEl) {
            resEl.className = 'priv-verdict danger';
            resEl.innerHTML = `❌ <strong>惜しい！もう片方だニャ！</strong><br><small>ヒント：${c.desc}</small>`;
        }
    }
}

// ==========================================
// 5. STAGE 3: CCバブル合成工房＆論理矛盾検知
// ==========================================
const CC_CUSTOMERS = [
    {
        id: 'nc',
        license: 'CC BY-NC',
        meaning: '👤 BY（作者表示必須） ＋ 💲❌ NC（営利目的での利用禁止）',
        speech: '「この音楽素材を、<strong>『YouTubeの収益化動画（広告収入あり）』</strong>のBGMとして使いたいニャ！許可されるかニャ？」',
        allow: false,
        exp: 'NC（非営利）が付いているため、広告収益が発生するYouTube動画などの商用・営利利用は違反（却下）ニャ！'
    },
    {
        id: 'nd',
        license: 'CC BY-ND',
        meaning: '👤 BY（作者表示必須） ＋ ＝ ND（改変・アレンジ禁止）',
        speech: '「このイラストの猫耳をウサギ耳に描き直して、<strong>『アレンジ二次創作』</strong>として公開したいニャ！許可されるかニャ？」',
        allow: false,
        exp: 'ND（改変禁止）が付いているため、描き直し・トリミング・アレンジなどの加工は違反（却下）ニャ！'
    },
    {
        id: 'sa',
        license: 'CC BY-SA',
        meaning: '👤 BY（作者表示必須） ＋ 🔄 SA（改変したら同じライセンスで公開）',
        speech: '「作者名を表示したうえで色を変えてアレンジし、<strong>『同じ CC BY-SA を付けて』</strong>文化祭の無料ポスターにしたいニャ！」',
        allow: true,
        exp: '作者表示（BY）を守り、改変禁止（ND）もなく、改変作にも同じライセンスを継承（SA）しているため利用OK（許可）ニャ！'
    }
];

function initStage3() {
    if (appState.ccQueue.length === 0) {
        appState.ccQueue = shuffleArray(CC_CUSTOMERS);
    }
    updateCCUI();
    renderCustomer();
    updateStage3Missions();
}

function toggleCC(key) {
    sound.playPop();
    const alertBox = document.getElementById('cc-conflict-alert');
    let conflictTriggered = false;

    if (key === 'BY') {
        appState.ccState.BY = !appState.ccState.BY;
    } else if (key === 'NC') {
        appState.ccState.NC = !appState.ccState.NC;
    } else if (key === 'ND') {
        if (!appState.ccState.ND && appState.ccState.SA) {
            conflictTriggered = true;
            appState.ccState.SA = false;
        }
        appState.ccState.ND = !appState.ccState.ND;
    } else if (key === 'SA') {
        if (!appState.ccState.SA && appState.ccState.ND) {
            conflictTriggered = true;
            appState.ccState.ND = false;
        }
        appState.ccState.SA = !appState.ccState.SA;
    }

    if (conflictTriggered) {
        if (alertBox) alertBox.style.display = 'flex';
        if (!appState.ccConflictFound) {
            appState.ccConflictFound = true;
            recordChainHit(1500, '「NDとSAの矛盾バブル破裂！世界にCC BY-ND-SAは存在しないニャ！」');
            const ndBtn = document.getElementById('btn-cc-nd');
            const saBtn = document.getElementById('btn-cc-sa');
            if (ndBtn) ndBtn.classList.remove('guide-glow');
            if (saBtn) saBtn.classList.remove('guide-glow');
        } else {
            sound.playAlert();
        }
        updateStage3Missions();
    } else if (alertBox && !appState.ccConflictFound) {
        alertBox.style.display = 'none';
    }
    updateCCUI();
}

function updateCCUI() {
    ['by', 'nc', 'nd', 'sa'].forEach(k => {
        const btn = document.getElementById(`btn-cc-${k}`);
        if (btn) btn.classList.toggle('active', appState.ccState[k.toUpperCase()]);
    });

    const parts = ['CC'];
    if (appState.ccState.BY) parts.push('BY');
    if (appState.ccState.NC) parts.push('NC');
    if (appState.ccState.ND) parts.push('ND');
    if (appState.ccState.SA) parts.push('SA');
    const codeKey = parts.length === 1 ? 'CC 0' : parts.join(' ');
    const displayLabel = parts.length === 1 ? 'CC0（著作権放棄）' : parts.join(' ');

    const nameEl = document.getElementById('cc-license-name');
    if (nameEl) nameEl.textContent = displayLabel;

    document.querySelectorAll('#cc-spectrum-bar .spec-pill').forEach(p => {
        p.classList.toggle('active', p.dataset.cc === codeKey);
    });

    const desc = [];
    if (appState.ccState.BY) desc.push('原作者のクレジット（氏名）を表示すること');
    if (appState.ccState.NC) desc.push('営利目的（商用・販売・広告収益）での使用禁止');
    if (appState.ccState.ND) desc.push('改変（トリミング・アレンジ・二次創作）禁止');
    if (appState.ccState.SA) desc.push('改変作品にも同じCCライセンスを継承すること');
    if (desc.length === 0) desc.push('著作権を放棄し、誰でも自由に使用・改変・商用利用可能');

    const summaryEl = document.getElementById('cc-summary-desc');
    if (summaryEl) summaryEl.innerHTML = `<strong>【現在のCCバブルの意味】</strong> ${desc.join(' / ')}`;
}

function renderCustomer() {
    const q = appState.ccQueue[appState.customerIndex];
    const scoreEl = document.getElementById('cc-score');
    const counterEl = document.getElementById('cc-case-counter');
    const statusEl = document.getElementById('cc-case-status');
    const licEl = document.getElementById('cc-case-license');
    const meanEl = document.getElementById('cc-case-meaning');
    const dlgEl = document.getElementById('customer-dialogue');
    const fbEl = document.getElementById('cc-case-feedback');
    const nextRow = document.getElementById('cc-case-next-row');
    const allowBtn = document.getElementById('btn-cc-allow');
    const denyBtn = document.getElementById('btn-cc-deny');

    if (scoreEl) scoreEl.textContent = appState.ccScore;
    if (!q) return;

    appState.ccCaseLocked = false;
    if (counterEl) counterEl.textContent = `相談 ${appState.customerIndex + 1} / ${appState.ccQueue.length}`;
    if (statusEl) statusEl.textContent = appState.ccCompleted ? '✅ 全3問クリア済み！' : '指定ライセンス札を見て判定しよう！';
    if (licEl) licEl.textContent = q.license;
    if (meanEl) meanEl.textContent = q.meaning;
    if (dlgEl) dlgEl.innerHTML = q.speech;
    if (fbEl) { fbEl.className = 'cc-case-feedback'; fbEl.innerHTML = ''; }
    if (nextRow) nextRow.style.display = 'none';
    if (allowBtn) allowBtn.disabled = appState.ccCompleted;
    if (denyBtn) denyBtn.disabled = appState.ccCompleted;
}

function answerCC(userAllowed) {
    if (appState.ccCaseLocked || appState.ccCompleted) return;
    const q = appState.ccQueue[appState.customerIndex];
    if (!q) return;

    const isCorrect = (userAllowed === q.allow);
    const fbEl = document.getElementById('cc-case-feedback');
    const nextRow = document.getElementById('cc-case-next-row');
    const allowBtn = document.getElementById('btn-cc-allow');
    const denyBtn = document.getElementById('btn-cc-deny');
    const scoreEl = document.getElementById('cc-score');

    if (isCorrect) {
        appState.ccCaseLocked = true;
        appState.ccScore++;
        if (scoreEl) scoreEl.textContent = appState.ccScore;
        recordChainHit(1000);
        if (allowBtn) allowBtn.disabled = true;
        if (denyBtn) denyBtn.disabled = true;
        if (fbEl) {
            fbEl.innerHTML = `🟢 <strong>正解ニャ！</strong> ${q.exp}`;
            fbEl.className = 'cc-case-feedback show ok';
        }
        if (appState.customerIndex < appState.ccQueue.length - 1) {
            if (nextRow) nextRow.style.display = 'flex';
        } else {
            appState.ccCompleted = true;
            const statusEl = document.getElementById('cc-case-status');
            if (statusEl) statusEl.textContent = '✅ 全3問クリア！';
        }
        updateStage3Missions();
    } else {
        recordChainMiss('「指定ライセンス札の記号（NC・ND・SA）をもう一回見るニャ！」');
        if (userAllowed && allowBtn) allowBtn.disabled = true;
        if (!userAllowed && denyBtn) denyBtn.disabled = true;
        if (fbEl) {
            fbEl.innerHTML = `🔴 <strong>惜しいニャ！</strong> 上の指定ライセンス札「<strong>${q.license}</strong>（${q.meaning}）」を確認して選び直そう！`;
            fbEl.className = 'cc-case-feedback show ng';
        }
    }
}

function nextCCCustomer() {
    sound.playClick();
    if (appState.customerIndex < appState.ccQueue.length - 1) {
        appState.customerIndex++;
        renderCustomer();
    }
}

function updateStage3Missions() {
    const m1 = document.getElementById('s3-mission-1');
    const m2 = document.getElementById('s3-mission-2');
    const feedback = document.getElementById('stage3-feedback');
    const nextBtn = document.getElementById('stage3-next-btn');

    if (m1) {
        m1.classList.toggle('done', appState.ccConflictFound);
        const icon1 = m1.querySelector('.mission-icon');
        if (icon1) icon1.textContent = appState.ccConflictFound ? '✅' : '⬜';
    }
    if (m2) {
        m2.classList.toggle('done', appState.ccCompleted);
        const icon2 = m2.querySelector('.mission-icon');
        if (icon2) icon2.textContent = appState.ccCompleted ? '✅' : '⬜';
        const scoreEl = document.getElementById('cc-score');
        if (scoreEl) scoreEl.textContent = appState.ccScore;
    }

    if (appState.ccConflictFound && appState.ccCompleted) {
        if (!appState.stage3Cleared) {
            appState.stage3Cleared = true;
            sound.playUnlock();
        }
        if (feedback) {
            feedback.innerHTML = '🏆 <strong>ROUND 3 完全クリアニャ！</strong> 「NDとSAの論理矛盾」と「CCライセンス利用判定」を制覇したぞ！';
            feedback.style.color = 'var(--accent-emerald)';
        }
        if (nextBtn) nextBtn.style.display = 'inline-block';
        appState.completedStages.add(3);
        updateNav();
    } else if (appState.ccConflictFound && !appState.ccCompleted) {
        if (feedback) {
            feedback.innerHTML = `📌 <strong>MISSION ① 達成！</strong> あとは右の STEP 2（客猫相談：残り ${3 - appState.ccScore} 問）に正解しよう！`;
            feedback.style.color = 'var(--accent-cyan)';
        }
    } else if (!appState.ccConflictFound && appState.ccCompleted) {
        if (feedback) {
            feedback.innerHTML = '📌 <strong>MISSION ② 達成！</strong> あと1つ！左の STEP 1 で「ND」と「SA」を両方押して矛盾バブルを破裂させよう！';
            feedback.style.color = 'var(--accent-gold)';
        }
    }
}

// ==========================================
// 6. STAGE 4: 没後70年＆著作隣接権二重ロック
// ==========================================
const AUTHORS_DATA = [
    { name: '夏目漱石', work: '『吾輩は猫である』', death: 1916, avatar: '🐱📚', isTarget: false },
    { name: '宮沢賢治', work: '『銀河鉄道の夜』', death: 1933, avatar: '🌌🪐', isTarget: false },
    { name: '太宰治', work: '『走れメロス』', death: 1948, avatar: '🏃💨', isTarget: false },
    { name: '手塚治虫', work: '『鉄腕アトム』', death: 1989, avatar: '🤖⚡', isTarget: true },
    { name: 'AIボカロP猫', work: '『令和ヒット曲』', death: 2060, avatar: '🎵🎧', isTarget: false }
];

function initStage4() {
    renderStage4Cards();
    updateNeighborRightsUI();
    updateStage4Missions();
}

function onTimelineChange(val) {
    appState.timelineYear = parseInt(val, 10);
    const yearEl = document.getElementById('timeline-year-text');
    if (yearEl) {
        yearEl.textContent = appState.timelineYear === 2026 ? '2026年（現在）' : `${appState.timelineYear}年`;
    }
    sound.playWarp();
    renderStage4Cards();

    if (appState.timelineYear >= 2060 && !appState.stage4TimelineDone) {
        appState.stage4TimelineDone = true;
        recordChainHit(1500, '「2060年到達！手塚治虫カードが黄金PDバブルに変わったニャ！」');
        const slider = document.getElementById('timeline-slider');
        if (slider) slider.classList.remove('guide-glow');
        updateStage4Missions();
    }
}

function renderStage4Cards() {
    const grid = document.getElementById('author-cards-grid');
    if (!grid) return;
    grid.innerHTML = '';
    const currentYear = appState.timelineYear;

    AUTHORS_DATA.forEach(author => {
        const pdYear = author.death + 71;
        const isPD = currentYear >= pdYear;
        const card = document.createElement('div');
        card.className = `author-card ${isPD ? 'public-domain' : 'copyrighted'} ${author.isTarget && !appState.stage4TimelineDone ? 'mission-target' : ''}`;
        card.innerHTML = `
            ${author.isTarget ? `<span class="author-target-tag">${isPD ? '✅ PD到達！' : '🎯 観察ターゲット'}</span>` : ''}
            <div class="author-avatar">${author.avatar}</div>
            <div class="author-name">${author.name}</div>
            <div class="author-work">${author.work}</div>
            <div class="author-death">没年: ${author.death}年<br>(PD開始: ${pdYear}年〜)</div>
            <div class="author-status-badge ${isPD ? 'status-pd' : 'status-protected'}">
                ${isPD ? '✨ 黄金PD（自由利用OK）' : '🔒 保護中（許可必要）'}
            </div>
        `;
        grid.appendChild(card);
    });
}

function togglePianoSelf(checked) {
    appState.isPianoSelf = checked;
    if (checked) {
        if (!appState.stage4PianoDone) {
            appState.stage4PianoDone = true;
            recordChainHit(1500, '「生ピアノ録音で第2ロック（著作隣接権）も二重解錠ニャ！」');
            const box = document.getElementById('piano-solve-box');
            if (box) box.classList.remove('guide-glow');
        } else {
            sound.playUnlock();
        }
    } else {
        sound.playClick();
    }
    updateNeighborRightsUI();
    updateStage4Missions();
}

function updateNeighborRightsUI() {
    const lockBox = document.getElementById('lock-neighbor-box');
    const lockIcon = document.getElementById('lock-neighbor-icon');
    const lockDesc = document.getElementById('lock-neighbor-desc');
    const lockBadge = document.getElementById('lock-neighbor-badge');

    if (appState.isPianoSelf) {
        if (lockBox) lockBox.className = 'lock-box unlocked';
        if (lockIcon) lockIcon.textContent = '🔓';
        if (lockDesc) lockDesc.innerHTML = '実演家＝自分自身！著作隣接権を自分で保有しているため、<strong>完全自由に利用可能ニャ！</strong>';
        if (lockBadge) {
            lockBadge.className = 'lock-status-badge status-ok';
            lockBadge.textContent = '二重解錠成功！';
        }
    } else {
        if (lockBox) lockBox.className = 'lock-box locked';
        if (lockIcon) lockIcon.textContent = '🔒';
        if (lockDesc) lockDesc.innerHTML = '2020年CD録音 ➔ 発行から70年保護（2090年まで保護中！無断利用は違法！）';
        if (lockBadge) {
            lockBadge.className = 'lock-status-badge status-ng';
            lockBadge.textContent = '無断利用NG！';
        }
    }
}

function updateStage4Missions() {
    const m1 = document.getElementById('s4-mission-1');
    const m2 = document.getElementById('s4-mission-2');
    const feedback = document.getElementById('stage4-feedback');
    const nextBtn = document.getElementById('stage4-next-btn');

    if (m1) {
        m1.classList.toggle('done', appState.stage4TimelineDone);
        const icon1 = m1.querySelector('.mission-icon');
        if (icon1) icon1.textContent = appState.stage4TimelineDone ? '✅' : '⬜';
    }
    if (m2) {
        m2.classList.toggle('done', appState.stage4PianoDone);
        const icon2 = m2.querySelector('.mission-icon');
        if (icon2) icon2.textContent = appState.stage4PianoDone ? '✅' : '⬜';
    }

    const doneCount = (appState.stage4TimelineDone ? 1 : 0) + (appState.stage4PianoDone ? 1 : 0);
    if (doneCount === 2) {
        if (!appState.stage4Cleared) {
            appState.stage4Cleared = true;
            sound.playUnlock();
        }
        if (feedback) {
            feedback.innerHTML = '🎉 <strong>ROUND 4 完全クリアニャ！</strong> 「死後70年のPD化」と「原曲PDでも市販CDに残る著作隣接権の二重ロック」を完全解明！';
            feedback.style.color = 'var(--accent-emerald)';
        }
        if (nextBtn) nextBtn.style.display = 'inline-block';
        appState.completedStages.add(4);
        updateNav();
    } else if (appState.stage4TimelineDone && !appState.stage4PianoDone) {
        if (feedback) {
            feedback.innerHTML = '📌 <strong>進捗 (1 / 2) — MISSION ① 達成！</strong> 下の STEP 2「自分でピアノ生録音」スイッチをONにしよう！';
            feedback.style.color = 'var(--accent-cyan)';
        }
    } else if (!appState.stage4TimelineDone && appState.stage4PianoDone) {
        if (feedback) {
            feedback.innerHTML = '📌 <strong>進捗 (1 / 2) — MISSION ② 達成！</strong> 上の STEP 1 スライダーを「2060年」以降へ動かそう！';
            feedback.style.color = 'var(--accent-gold)';
        }
    }
}

// ==========================================
// 7. STAGE 5: 生成AIと著作権ラボ
// ==========================================
const AI_CASES = [
    {
        num: 1,
        title: '🔍 AI開発・学習段階の鑑定',
        desc: '「IT企業ニャンコAI社は、画像生成AIの精度を高めるため、ネット上に公開されている10万枚のイラストや写真を収集し、AIモデルの学習データとしてコンピュータに読み込ませたニャ。」',
        question: 'この「AIの学習データとしての無断利用」は日本の著作権法上どう判断されるかニャ？',
        choices: [
            { text: '著作権法第30条の4により原則として適法である', correct: true },
            { text: '作者の許諾がないため常に著作権侵害となる', correct: false },
            { text: 'AI開発企業に著作権があるため自動的に合法となる', correct: false }
        ],
        explanation: '著作権法第30条の4（享受を目的としない利用）により、情報解析・AI学習のためのデータ利用は原則として著作権者の許諾なく行えるニャ！'
    },
    {
        num: 2,
        title: '🎨 AI生成・利用段階（依拠性と類似性）',
        desc: '「ユーザー猫が画像生成AIに『人気アニメの黄色い電気ネズミそっくりなモンスターを出して』と指示し、出力されたイラストを使ってステッカーを自作し、フリマアプリで有償販売したニャ。」',
        question: 'この「AI生成ステッカーの無断販売」はどう判断されるかニャ？',
        choices: [
            { text: '依拠性と類似性が認められ著作権侵害となる', correct: true },
            { text: 'AIが描いた画像なので著作権侵害にならない', correct: false },
            { text: 'フリマでの小規模販売なら私的使用で適法となる', correct: false }
        ],
        explanation: 'AIを使ったとしても、既存の著作物に対する「依拠性（元ネタを参照）」と「類似性（特徴が類似）」が認められる場合、通常の著作権侵害（違法）となるニャ！'
    },
    {
        num: 3,
        title: '🤖 AI生成物自体の著作権の有無',
        desc: '「高校生猫がAIに『かっこいいドラゴンの絵を描いて』とたった1行のプロンプトを入力し、AIが自動出力した超美麗な絵を手に入れた。猫はこの絵について『自分が著作権者だから無断転載禁止！』と主張したニャ。」',
        question: 'このAIが自動出力した作品に、人間（高校生猫）の著作権は発生しているかニャ？',
        choices: [
            { text: '人間の創作的寄与がないため著作権は発生しない', correct: true },
            { text: '指示文を入力した人間に必ず著作権が発生する', correct: false },
            { text: '画像を自動出力したAI自身に著作権が発生する', correct: false }
        ],
        explanation: '著作権法第2条の著作物は「思想又は感情を創作的に表現したもの」。簡単な1行指示だけでAIが自律生成したものには「人間の創作的寄与」がないため、著作権は発生しないニャ！'
    }
];

function initStage5AI() {
    appState.aiCaseIndex = 0;
    appState.aiCaseLocked = false;
    const nxtBtn = document.getElementById('stage5-next-btn');
    const caseBtn = document.getElementById('stage5-case-next-btn');
    const fb = document.getElementById('stage5-feedback');
    if (nxtBtn) nxtBtn.style.display = 'none';
    if (caseBtn) caseBtn.style.display = 'none';
    if (fb) {
        fb.textContent = 'バブル選択肢を選んでAI知財判定を下すニャ！';
        fb.style.color = '';
    }
    renderAICase();
}

function renderAICase() {
    const c = AI_CASES[appState.aiCaseIndex];
    if (!c) return;
    appState.aiCaseLocked = false;
    const numEl = document.getElementById('ai-case-num');
    const titleEl = document.getElementById('ai-case-title');
    const descEl = document.getElementById('ai-case-desc');
    const qEl = document.getElementById('ai-case-question');
    const caseBtn = document.getElementById('stage5-case-next-btn');
    if (numEl) numEl.textContent = c.num;
    if (titleEl) titleEl.textContent = c.title;
    if (descEl) descEl.textContent = c.desc;
    if (qEl) qEl.textContent = c.question;
    if (caseBtn) caseBtn.style.display = 'none';

    const grid = document.getElementById('ai-choices-grid');
    if (!grid) return;
    grid.innerHTML = '';

    const labels = ['A', 'B', 'C'];
    shuffleArray(c.choices).forEach((ch, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'ai-choice-btn';
        btn.innerHTML = `<strong>[${labels[idx]}]</strong> ${ch.text}`;
        btn.onclick = () => answerAICase(ch.correct, c.explanation, btn);
        grid.appendChild(btn);
    });
}

function answerAICase(isCorrect, explanation, clickedBtn) {
    if (appState.aiCaseLocked) return;
    const feedback = document.getElementById('stage5-feedback');
    const caseBtn = document.getElementById('stage5-case-next-btn');
    const nextBtn = document.getElementById('stage5-next-btn');

    if (isCorrect) {
        appState.aiCaseLocked = true;
        recordChainHit(1200);
        if (clickedBtn) clickedBtn.style.borderColor = 'var(--accent-emerald)';
        document.querySelectorAll('#ai-choices-grid button').forEach(b => { b.disabled = true; });
        if (feedback) {
            feedback.innerHTML = `🎉 <strong>大正解ニャ！</strong> ${explanation}`;
            feedback.style.color = 'var(--accent-emerald)';
        }
        if (appState.aiCaseIndex < AI_CASES.length - 1) {
            if (caseBtn) caseBtn.style.display = 'inline-block';
        } else {
            if (feedback) feedback.innerHTML += ' <strong>🏆 全3ケース制覇！いよいよ FINAL BOSS 昇進試験8問へ！</strong>';
            if (nextBtn) nextBtn.style.display = 'inline-block';
            appState.completedStages.add(5);
            updateNav();
        }
    } else {
        recordChainMiss('「右の文化庁3大チェックポイントを確認して選び直すニャ！」');
        if (clickedBtn) {
            clickedBtn.disabled = true;
            clickedBtn.style.opacity = '0.45';
        }
        if (feedback) {
            feedback.innerHTML = '⚠️ <strong>不正解ニャ…！</strong> 右側の文化庁指針を確認して選び直すニャ！';
            feedback.style.color = 'var(--accent-rose)';
        }
    }
}

function advanceAICase() {
    sound.playClick();
    appState.aiCaseIndex++;
    const fb = document.getElementById('stage5-feedback');
    if (fb) {
        fb.textContent = 'バブル選択肢を選んでAI知財判定を下すニャ！';
        fb.style.color = '';
    }
    renderAICase();
}

// ==========================================
// 8. STAGE 6: 共通テスト実戦・昇進試験8問（おじゃまバブル8個消しゲージ付き）
// ==========================================
const EXAM_QUESTIONS = [
    {
        tag: '産業財産権4種（2025共テ型・p.13）',
        text: '特許庁への出願・登録によって保護される「産業財産権」4種のうち、商品の外観デザイン（形状・模様・色彩）を保護する権利と、商品やサービスを他社と区別するブランド名・ロゴマークを保護する権利の組み合わせとして正しいものはどれか。',
        opts: [
            '意匠権（外観デザイン） と 商標権（ブランド名・ロゴ）',
            '特許権（外観デザイン） と 実用新案権（ブランド名・ロゴ）',
            '著作権（外観デザイン） と 著作隣接権（ブランド名・ロゴ）',
            '実用新案権（外観デザイン） と 意匠権（ブランド名・ロゴ）'
        ],
        ans: 0,
        exp: '4大産業財産権は、特許権（高度な発明・20年）、実用新案権（小規模な考案・10年）、意匠権（外観デザイン・25年）、商標権（ロゴやブランド名・10年更新可）です！'
    },
    {
        tag: '無方式主義 ＆ 著作者人格権（p.14）',
        text: '著作権の発生方法と、著作者が持つ「著作者人格権」の特徴についての記述として、最も適切なものはどれか。',
        opts: [
            '創作と同時に手続き不要で発生し、著作者人格権は他人に譲渡できない。',
            '特許庁への出願・審査を経て発生し、著作者人格権も自由に譲渡できる。',
            '登録済みのプロの作家にのみ発生し、高校生の作品には発生しない。',
            '著作権（財産権）を譲渡した場合、著作者人格権も同時に移転する。'
        ],
        ans: 0,
        exp: '著作権は出願不要の「無方式主義」！また、名誉や意図を守る「著作者人格権」（公表権・氏名表示権・同一性保持権）は他人に譲渡できません（財産権の著作権は譲渡可）。'
    },
    {
        tag: '保護期間とパブリックドメイン（p.14）',
        text: '日本の現行著作権法における、個人著作者による一般の著作物の保護期間と、保護期間が満了した著作物の扱いとして正しいものはどれか。',
        opts: [
            '原則として死後70年間保護され、満了後はパブリックドメインとなる。',
            '創作から一律10年間のみ保護され、更新料を払わないと消滅する。',
            '著作者が亡くなった翌日に著作権は即座に消滅し、自由に使える。',
            '保護期間に上限はなく、数百年前の古典文学でも永遠に許諾が必要である。'
        ],
        ans: 0,
        exp: '日本の著作権保護期間は原則「著作者の死後70年」です！満了後は社会共有のパブリックドメイン（PD）となり自由に利用できます。'
    },
    {
        tag: '著作隣接権の二重ロック（共通テスト頻出）',
        text: '1827年に没したベートーヴェンの交響曲（作曲者の著作権は消滅済み）について、現代のオーケストラが2020年に録音した市販CDの音源を、無断で自分の動画のBGMに使ってネット公開した。この行為の評価として正しいものはどれか。',
        opts: [
            '原曲は消滅しているが、演奏・録音の「著作隣接権」が残るため違法となる。',
            '没後70年を過ぎているため、市販CD音源でも誰がどう使っても合法である。',
            '市販CDを自分のお金で購入すれば、動画BGMとして配信する権利も付いてくる。',
            '自分でピアノを弾いて録音した場合でも、クラシック曲の公開は常に違法となる。'
        ],
        ans: 0,
        exp: '原曲の著作権が切れていても、現代の演奏家・レコード製作者には「著作隣接権（発行後70年）」が残る二重ロック構造！自分で演奏・録音した音源なら適法です！'
    },
    {
        tag: '引用の要件（著作権法第32条・p.15）',
        text: '著作権者の許諾を得ずに、他人の公表された文章を自分のレポートへ適法に「引用」するために満たすべき要件として、誤っているものはどれか。',
        opts: [
            '全体の8割以上を他人の文章にして、引用部分を「主」にする。',
            '自分の文章が「主」、引用部分が「従」となる主従関係を保つ。',
            'カギ括弧や引用枠で自分の文章と引用部分を明瞭に区別する。',
            '著作者名や書名などの出所を明示し、原文を改変しない。'
        ],
        ans: 0,
        exp: '適法引用は「自分の文章が主、引用が従」が大原則！8割を他人の文章にするのは主従逆転の違法パクリ（無断複製）になります！'
    },
    {
        tag: '私的使用（第30条）と学校教育（第35条）',
        text: '著作権の制限規定である「私的使用のための複製（第30条）」および「学校教育での利用（第35条）」に関する判定として、正しいものはどれか。',
        opts: [
            'クラスの鍵垢SNSでも漫画の無断投稿は公衆送信権の侵害で違法である。',
            '鍵垢（フォロワー限定）への投稿なら不特定多数ではないため適法になる。',
            '営利目的の学習塾でも、市販参考書を丸ごとコピー配布して適法になる。',
            '自分が買った音楽CDを自分だけのスマホへ取り込む行為も違法になる。'
        ],
        ans: 0,
        exp: '私的使用は自分や家族などごく狭い範囲に限られ、クラス単位のSNS投稿（鍵垢含む）は公衆送信権侵害でNG！また第35条は非営利の学校教育機関が対象で営利塾は対象外です。'
    },
    {
        tag: 'CCライセンス（2024進研模試 p.12-13型・p.16）',
        text: 'イラストを公開する著作者が「作者名を表示してくれれば、営利目的（商用）でも利用してよい。また色を塗るなど改変してもよいが、改変した作品にも同じライセンス条件を付けて公開してほしい」と望んでいる。合致するクリエイティブ・コモンズ（CC）ライセンスと、論理的に存在しない矛盾組み合わせはどれか（※ BY＝表示、NC＝非営利、ND＝改変禁止、SA＝継承）。',
        opts: [
            '合致：CC BY-SA ／ 存在しない矛盾：ND（改変禁止）と SA（継承）の組み合わせ',
            '合致：CC BY-NC-ND ／ 存在しない矛盾：BY（表示）と NC（非営利）の組み合わせ',
            '合致：CC BY-ND ／ 存在しない矛盾：BY（表示）と SA（継承）の組み合わせ',
            '合致：CC BY-NC-SA ／ 存在しない矛盾：NC（非営利）と ND（改変禁止）の組み合わせ'
        ],
        ans: 0,
        exp: '2024進研模試の頻出型！作者表示（BY）＋営利OK（NCなし）＋改変OK＆同一条件継承（SA）なので「CC BY-SA」！また改変禁止（ND）と改変時継承（SA）は矛盾するため両立しません！'
    },
    {
        tag: '生成AIと著作権（第30条の4・類似性＆依拠性）',
        text: '日本の著作権法における「生成AIと著作権」に関する整理として、最も適切なものはどれか。',
        opts: [
            'AI学習は第30条の4で原則適法だが、類似・依拠した生成物の利用は侵害となり得る。',
            'AIの開発・学習段階であっても生成段階であっても、ネット画像の利用は一律すべて違法である。',
            'AIを使って出力した画像であれば、人気アニメのキャラクターと酷似したグッズを販売しても適法である。',
            '人間が「猫を描いて」と1行指示しただけでAIが自動生成した画像には、AI自身に著作権が発生する。'
        ],
        ans: 0,
        exp: '「学習段階（30条の4）は原則OK」「生成・利用段階は類似性＋依拠性があれば侵害」「単純プロンプト生成物には人間の創作的寄与がなく著作権なし」の3点を完璧に押さえよう！'
    }
];

const examState = {
    queue: [],
    ansSlots: [],
    pos: 0,
    wrongSet: new Set(),
    clearedSet: new Set(),
    correctInRun: 0,
    locked: false
};

function renderExamBubbleRack() {
    const rack = document.getElementById('exam-bubble-rack');
    if (!rack) return;
    rack.innerHTML = '';
    const activeQIdx = examState.queue[examState.pos];
    EXAM_QUESTIONS.forEach((_, idx) => {
        const b = document.createElement('div');
        const cleared = examState.clearedSet.has(idx);
        const missed = examState.wrongSet.has(idx) && !cleared;
        const isCurrent = (idx === activeQIdx && examState.pos < examState.queue.length);
        b.className = `rack-bubble c${idx % 4} ${cleared ? 'cleared' : ''} ${missed ? 'missed' : ''} ${isCurrent ? 'current' : ''}`;
        b.textContent = cleared ? '✓' : `Q${idx + 1}`;
        rack.appendChild(b);
    });
}

function startExam(retryOnly = false) {
    examState.queue = retryOnly
        ? Array.from(examState.wrongSet).sort((a, b) => a - b)
        : EXAM_QUESTIONS.map((_, i) => i);
    examState.ansSlots = buildBalancedSlots(examState.queue.length, 4);
    examState.pos = 0;
    examState.correctInRun = 0;
    if (!retryOnly) {
        examState.wrongSet.clear();
        examState.clearedSet.clear();
    }

    const modeDesc = document.getElementById('exam-mode-desc');
    if (modeDesc) {
        modeDesc.textContent = retryOnly
            ? `🔁 誤答のみ再特訓モード（残りおじゃま玉 ${examState.queue.length} 個）！全部消して完全制覇しよう！`
            : '第1章（p.12〜p.17）の全範囲から共通テスト型の引っかけ8問を出題！正解でおじゃまパクリ玉を全消しせよ！';
    }
    const qA = document.getElementById('exam-question-area');
    const sA = document.getElementById('exam-summary-area');
    if (qA) qA.style.display = 'block';
    if (sA) sA.style.display = 'none';
    renderExamQ();
}

function buildExamVisual(qIdx) {
    if (qIdx === 0) {
        return `<svg viewBox="0 0 540 112" role="img" aria-label="産業財産権4分野マップ">
            <text x="14" y="18" font-size="11.5" font-weight="900" fill="#BAE6FD">産業財産権（特許庁へ出願・登録）4分野</text>
            <rect x="12" y="28" width="122" height="72" rx="8" fill="#1E293B" stroke="#38BDF8" stroke-width="1.8"/>
            <text x="73" y="52" font-size="12" font-weight="900" fill="#7DD3FC" text-anchor="middle">高度な発明</text>
            <text x="73" y="72" font-size="10.5" fill="#CBD5E1" text-anchor="middle">保護期間：20年</text>
            <text x="73" y="89" font-size="10" fill="#94A3B8" text-anchor="middle">技術アイデア</text>
            <rect x="143" y="28" width="122" height="72" rx="8" fill="#1E293B" stroke="#22C55E" stroke-width="1.8"/>
            <text x="204" y="52" font-size="12" font-weight="900" fill="#86EFAC" text-anchor="middle">小規模な考案</text>
            <text x="204" y="72" font-size="10.5" fill="#CBD5E1" text-anchor="middle">保護期間：10年</text>
            <text x="204" y="89" font-size="10" fill="#94A3B8" text-anchor="middle">物品の形状・構造</text>
            <rect x="274" y="28" width="122" height="72" rx="8" fill="#0A145A" stroke="#FACC15" stroke-width="2"/>
            <text x="335" y="52" font-size="12" font-weight="900" fill="#FEF08A" text-anchor="middle">外観デザイン</text>
            <text x="335" y="72" font-size="10.5" fill="#FDE68A" text-anchor="middle">[ ? 権 ]</text>
            <text x="335" y="89" font-size="10" fill="#BAE6FD" text-anchor="middle">保護期間：25年</text>
            <rect x="405" y="28" width="123" height="72" rx="8" fill="#4A044E" stroke="#F472B6" stroke-width="2"/>
            <text x="466" y="52" font-size="12" font-weight="900" fill="#F9A8D4" text-anchor="middle">ブランド・ロゴ</text>
            <text x="466" y="72" font-size="10.5" fill="#FBCFE8" text-anchor="middle">[ ? 権 ]</text>
            <text x="466" y="89" font-size="10" fill="#E2E8F0" text-anchor="middle">10年(更新可)</text>
        </svg>`;
    }
    if (qIdx === 1) {
        return `<svg viewBox="0 0 540 108" role="img" aria-label="著作権発生と2つの権利構造図">
            <rect x="14" y="16" width="150" height="36" rx="8" fill="#1E293B" stroke="#38BDF8" stroke-width="1.8"/>
            <text x="89" y="39" font-size="11.5" font-weight="900" fill="#FFFFFF" text-anchor="middle">作品を創作した瞬間</text>
            <line x1="164" y1="34" x2="210" y2="34" stroke="#FACC15" stroke-width="2.5"/>
            <polygon points="208,29 220,34 208,39" fill="#FACC15"/>
            <text x="192" y="24" font-size="10" font-weight="800" fill="#FEF08A" text-anchor="middle">発生？</text>
            <rect x="222" y="12" width="144" height="44" rx="8" fill="#064E3B" stroke="#22C55E" stroke-width="1.8"/>
            <text x="294" y="31" font-size="11.5" font-weight="900" fill="#86EFAC" text-anchor="middle">著作権（財産権）</text>
            <text x="294" y="48" font-size="10" fill="#E2E8F0" text-anchor="middle">複製・公開などの経済権</text>
            <rect x="378" y="12" width="148" height="44" rx="8" fill="#7C2D12" stroke="#FDBA74" stroke-width="1.8"/>
            <text x="452" y="31" font-size="11.5" font-weight="900" fill="#FFEDD5" text-anchor="middle">著作者人格権</text>
            <text x="452" y="48" font-size="10" fill="#FED7AA" text-anchor="middle">公表・氏名表示・同一性</text>
            <rect x="14" y="68" width="512" height="28" rx="6" fill="#0F172A" stroke="#64748B" stroke-width="1.2"/>
            <text x="270" y="86" font-size="10.5" font-weight="800" fill="#BAE6FD" text-anchor="middle">比較ポイント：出願手続きの要否 ／ 他人への譲渡の可否</text>
        </svg>`;
    }
    if (qIdx === 2) {
        return `<svg viewBox="0 0 540 94" role="img" aria-label="著作権保護期間のタイムライン図">
            <text x="16" y="20" font-size="11.5" font-weight="900" fill="#BAE6FD">日本の個人著作者による一般著作物のタイムライン</text>
            <rect x="20" y="36" width="120" height="32" rx="6" fill="#1E3A8A" stroke="#38BDF8" stroke-width="1.8"/>
            <text x="80" y="56" font-size="11" font-weight="900" fill="#FFFFFF" text-anchor="middle">創作〜生存中</text>
            <line x1="140" y1="52" x2="152" y2="52" stroke="#FACC15" stroke-width="3"/>
            <rect x="152" y="36" width="176" height="32" rx="6" fill="#713F12" stroke="#FACC15" stroke-width="2" stroke-dasharray="5 3"/>
            <text x="240" y="56" font-size="11.5" font-weight="900" fill="#FEF08A" text-anchor="middle">死後 [ ? ] 年間保護</text>
            <line x1="328" y1="52" x2="342" y2="52" stroke="#22C55E" stroke-width="3"/>
            <rect x="342" y="36" width="178" height="32" rx="6" fill="#052E16" stroke="#22C55E" stroke-width="2"/>
            <text x="431" y="56" font-size="11" font-weight="900" fill="#86EFAC" text-anchor="middle">満了後：[ ? ]</text>
            <text x="146" y="83" font-size="10" fill="#FDE68A" text-anchor="middle">著作者死去</text>
        </svg>`;
    }
    if (qIdx === 3) {
        return `<svg viewBox="0 0 540 106" role="img" aria-label="クラシック市販CDの二重ロック構造図">
            <rect x="14" y="14" width="234" height="78" rx="8" fill="#052E16" stroke="#22C55E" stroke-width="1.8"/>
            <text x="131" y="35" font-size="11.5" font-weight="900" fill="#86EFAC" text-anchor="middle">ロック①：原曲（作曲者）</text>
            <text x="131" y="56" font-size="11" fill="#E2E8F0" text-anchor="middle">1827年没 → 保護期間満了</text>
            <text x="131" y="76" font-size="11" font-weight="900" fill="#4ADE80" text-anchor="middle">🔓 解除済み</text>
            <text x="270" y="59" font-size="18" font-weight="900" fill="#FACC15" text-anchor="middle">×</text>
            <rect x="292" y="14" width="234" height="78" rx="8" fill="#450A0A" stroke="#FACC15" stroke-width="2"/>
            <text x="409" y="35" font-size="11.5" font-weight="900" fill="#FEF08A" text-anchor="middle">ロック②：市販CD（2020年録音）</text>
            <text x="409" y="56" font-size="11" fill="#FED7AA" text-anchor="middle">演奏家・レコード製作者の権利</text>
            <text x="409" y="76" font-size="11" font-weight="900" fill="#FCA5A5" text-anchor="middle">🔒 有効 or 消滅？</text>
        </svg>`;
    }
    if (qIdx === 4) {
        return `<svg viewBox="0 0 540 100" role="img" aria-label="レポート引用の主従バランス比較図">
            <text x="14" y="20" font-size="11.5" font-weight="900" fill="#BAE6FD">レポート内の「自分の文章」と「引用部分」の割合比較</text>
            <text x="14" y="45" font-size="11" font-weight="800" fill="#E2E8F0">パターンA</text>
            <rect x="88" y="31" width="336" height="20" fill="#22D3EE" stroke="#FFF" stroke-width="1.2"/>
            <text x="256" y="45" font-size="10.5" font-weight="900" fill="#03060C" text-anchor="middle">自分の文章 (80%・主)</text>
            <rect x="424" y="31" width="84" height="20" fill="#F472B6" stroke="#FFF" stroke-width="1.2"/>
            <text x="466" y="45" font-size="9.5" font-weight="900" fill="#03060C" text-anchor="middle">引用(20%)</text>
            <text x="14" y="79" font-size="11" font-weight="800" fill="#E2E8F0">パターンB</text>
            <rect x="88" y="65" width="84" height="20" fill="#22D3EE" stroke="#FFF" stroke-width="1.2"/>
            <text x="130" y="79" font-size="9.5" font-weight="900" fill="#03060C" text-anchor="middle">自文(20%)</text>
            <rect x="172" y="65" width="336" height="20" fill="#F472B6" stroke="#FFF" stroke-width="1.2"/>
            <text x="340" y="79" font-size="10.5" font-weight="900" fill="#03060C" text-anchor="middle">他人の文章の引用 (80%・主)</text>
        </svg>`;
    }
    if (qIdx === 5) {
        return `<svg viewBox="0 0 540 104" role="img" aria-label="著作権制限規定の利用範囲比較図">
            <text x="14" y="18" font-size="11" font-weight="900" fill="#BAE6FD">利用範囲の広さ比較（私的使用・学校教育規定の境界）</text>
            <rect x="14" y="28" width="122" height="62" rx="8" fill="#1E293B" stroke="#38BDF8" stroke-width="1.6"/>
            <text x="75" y="54" font-size="11" font-weight="900" fill="#7DD3FC" text-anchor="middle">自分・家族</text>
            <text x="75" y="74" font-size="9.5" fill="#CBD5E1" text-anchor="middle">私的CD取り込み</text>
            <rect x="144" y="28" width="122" height="62" rx="8" fill="#1E293B" stroke="#22C55E" stroke-width="1.6"/>
            <text x="205" y="54" font-size="11" font-weight="900" fill="#86EFAC" text-anchor="middle">学校(非営利)</text>
            <text x="205" y="74" font-size="9.5" fill="#CBD5E1" text-anchor="middle">授業プリント配布</text>
            <rect x="274" y="28" width="122" height="62" rx="8" fill="#1E293B" stroke="#FACC15" stroke-width="1.6"/>
            <text x="335" y="54" font-size="11" font-weight="900" fill="#FEF08A" text-anchor="middle">クラス鍵垢SNS</text>
            <text x="335" y="74" font-size="9.5" fill="#CBD5E1" text-anchor="middle">ネット上へ投稿</text>
            <rect x="404" y="28" width="122" height="62" rx="8" fill="#1E293B" stroke="#F472B6" stroke-width="1.6"/>
            <text x="465" y="54" font-size="11" font-weight="900" fill="#F9A8D4" text-anchor="middle">営利の学習塾</text>
            <text x="465" y="74" font-size="9.5" fill="#CBD5E1" text-anchor="middle">参考書コピー配布</text>
        </svg>`;
    }
    if (qIdx === 6) {
        return `<table>
            <thead><tr><th>記号</th><th>意味</th><th>著作者が提示した希望条件</th></tr></thead>
            <tbody>
                <tr><td><strong>BY</strong></td><td>表示</td><td>作者名を表示する → 希望あり？</td></tr>
                <tr><td><strong>NC</strong></td><td>非営利</td><td>営利目的(商用)は禁止 → 商用OK？</td></tr>
                <tr><td><strong>ND</strong></td><td>改変禁止</td><td>改変NG → 色塗り改変OK？</td></tr>
                <tr><td><strong>SA</strong></td><td>継承</td><td>改変物も同じ条件で公開 → 希望あり？</td></tr>
            </tbody>
        </table>`;
    }
    return `<svg viewBox="0 0 540 100" role="img" aria-label="生成AIの開発学習段階と生成利用段階フロー図">
        <rect x="14" y="18" width="224" height="64" rx="8" fill="#1E293B" stroke="#38BDF8" stroke-width="1.8"/>
        <text x="126" y="42" font-size="12" font-weight="900" fill="#7DD3FC" text-anchor="middle">① AI開発・学習段階</text>
        <text x="126" y="64" font-size="10.5" fill="#E2E8F0" text-anchor="middle">著作権法第30条の4（情報解析）</text>
        <line x1="238" y1="50" x2="294" y2="50" stroke="#FACC15" stroke-width="3"/>
        <polygon points="292,44 304,50 292,56" fill="#FACC15"/>
        <rect x="304" y="18" width="222" height="64" rx="8" fill="#1E293B" stroke="#F472B6" stroke-width="1.8"/>
        <text x="415" y="42" font-size="12" font-weight="900" fill="#F9A8D4" text-anchor="middle">② 生成・利用段階</text>
        <text x="415" y="64" font-size="10.5" fill="#E2E8F0" text-anchor="middle">既存作品との 類似性 × 依拠性</text>
    </svg>`;
}

function renderExamQ() {
    const qIdx = examState.queue[examState.pos];
    const q = EXAM_QUESTIONS[qIdx];
    if (!q) return;
    examState.locked = false;
    renderExamBubbleRack();

    const progEl = document.getElementById('exam-progress-text');
    const scoreEl = document.getElementById('exam-score-text');
    const tagEl = document.getElementById('exam-q-tag');
    const textEl = document.getElementById('exam-q-text');
    const fbEl = document.getElementById('exam-q-feedback');
    const nextRow = document.getElementById('exam-next-row');
    const optsEl = document.getElementById('exam-q-opts');

    if (progEl) progEl.textContent = `第 ${examState.pos + 1} 問 / 全 ${examState.queue.length} 問`;
    if (scoreEl) scoreEl.textContent = `今回正解：${examState.correctInRun} / ${examState.queue.length}`;
    if (tagEl) tagEl.textContent = `Q${qIdx + 1}：${q.tag}`;
    if (textEl) textEl.textContent = q.text;
    if (textEl && textEl.parentNode) {
        let visEl = document.getElementById('exam-q-visual');
        if (!visEl) {
            visEl = document.createElement('div');
            visEl.id = 'exam-q-visual';
            visEl.className = 'exam-q-visual';
            textEl.insertAdjacentElement('afterend', visEl);
        }
        visEl.innerHTML = buildExamVisual(qIdx);
    }
    if (fbEl) { fbEl.className = 'exam-feedback-box'; fbEl.innerHTML = ''; }
    if (nextRow) nextRow.style.display = 'none';
    if (!optsEl) return;
    optsEl.innerHTML = '';

    const targetSlot = examState.ansSlots[examState.pos] ?? Math.floor(Math.random() * q.opts.length);
    const { ordered, ansIdx } = buildBalancedExamOptions(q, targetSlot);

    ordered.forEach((txt, oIdx) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'exam-opt-btn';
        b.textContent = `${oIdx + 1}. ${txt}`;
        b.addEventListener('click', () => {
            if (examState.locked) return;
            examState.locked = true;
            const isOk = oIdx === ansIdx;
            optsEl.querySelectorAll('button').forEach((x, i) => {
                x.disabled = true;
                if (i === ansIdx) x.classList.add('correct');
                else if (i === oIdx && !isOk) x.classList.add('wrong');
            });

            if (isOk) {
                examState.correctInRun++;
                examState.wrongSet.delete(qIdx);
                examState.clearedSet.add(qIdx);
                recordChainHit(1500);
                if (fbEl) {
                    fbEl.innerHTML = `✅ <strong>おじゃま玉消去！</strong> ${q.exp}`;
                    fbEl.className = 'exam-feedback-box show ok';
                }
            } else {
                examState.wrongSet.add(qIdx);
                recordChainMiss();
                if (fbEl) {
                    fbEl.innerHTML = `❌ <strong>不正解！</strong> ${q.exp}`;
                    fbEl.className = 'exam-feedback-box show ng';
                }
            }

            renderExamBubbleRack();
            if (scoreEl) scoreEl.textContent = `今回正解：${examState.correctInRun} / ${examState.queue.length}`;
            const nxt = document.getElementById('btn-exam-next');
            if (nxt) nxt.textContent = examState.pos < examState.queue.length - 1 ? '次の問題へ →' : '採点結果を見る →';
            if (nextRow) nextRow.style.display = 'flex';
        });
        optsEl.appendChild(b);
    });
}

function nextExamQuestion() {
    sound.playClick();
    examState.pos++;
    if (examState.pos < examState.queue.length) renderExamQ();
    else finishExamRun();
}

function finishExamRun() {
    const qA = document.getElementById('exam-question-area');
    const sA = document.getElementById('exam-summary-area');
    if (qA) qA.style.display = 'none';
    if (sA) sA.style.display = 'block';
    renderExamBubbleRack();

    appState.completedStages.add(6);
    updateNav();

    const remain = examState.wrongSet.size;
    const titleEl = document.getElementById('exam-summary-title');
    const descEl = document.getElementById('exam-summary-desc');
    const btns = document.getElementById('exam-summary-btns');
    if (!btns) return;
    btns.innerHTML = '';

    if (remain === 0) {
        appState.examPerfect = true;
        sound.playFanfare();
        if (titleEl) titleEl.textContent = '🎉 おじゃまバブル全消し！全8問完全制覇！';
        if (descEl) descEl.textContent = '第1章（p.12〜p.17）の全範囲を完全攻略したニャ！認定証・スコアランク・あいことばを受け取ろう！';
        const goClear = document.createElement('button');
        goClear.type = 'button';
        goClear.className = 'btn-primary pulse-btn';
        goClear.textContent = '🏆 知財マスター認定証＆あいことばを見る →';
        goClear.onclick = () => goToStage('clear');
        btns.appendChild(goClear);
    } else {
        sound.playClick();
        if (titleEl) titleEl.textContent = `📊 結果：今回 ${examState.correctInRun} / ${examState.queue.length} 問正解（残りおじゃま玉 ${remain} 個）`;
        if (descEl) descEl.textContent = `間違えた ${remain} 問だけを再特訓して全消ししよう！（このまま認定証へ進むこともできます）`;

        const retryBtn = document.createElement('button');
        retryBtn.type = 'button';
        retryBtn.className = 'btn-primary pulse-btn';
        retryBtn.textContent = `🔥 間違えた ${remain} 問だけ再特訓する！`;
        retryBtn.onclick = () => { sound.playClick(); startExam(true); };
        btns.appendChild(retryBtn);

        const skipBtn = document.createElement('button');
        skipBtn.type = 'button';
        skipBtn.className = 'btn-secondary';
        skipBtn.textContent = 'このまま認定証＆あいことばへ →';
        skipBtn.onclick = () => goToStage('clear');
        btns.appendChild(skipBtn);
    }
}

// ==========================================
// 9. クリア画面＆合言葉
// ==========================================
function initClearScreen() {
    sound.playFanfare();
    const st = document.getElementById('clear-exam-stamp');
    if (st) {
        st.textContent = appState.examPerfect ? '全8問満点制覇！' : `8問中 ${8 - examState.wrongSet.size}問クリア`;
    }
    const scEl = document.getElementById('clear-final-score');
    const mcEl = document.getElementById('clear-max-chain');
    const rkEl = document.getElementById('clear-arcade-rank');
    if (scEl) scEl.textContent = String(appState.score).padStart(6, '0');
    if (mcEl) mcEl.textContent = `${appState.maxChain} CHAIN`;
    if (rkEl) {
        let rank = 'RANK A';
        if (appState.score >= 28000 && appState.examPerfect) rank = 'RANK SSS';
        else if (appState.score >= 18000) rank = 'RANK S';
        rkEl.textContent = rank;
    }
}

function copyPasscode() {
    const codeEl = document.getElementById('passcode-text');
    if (!codeEl) return;
    const code = codeEl.textContent;
    const showSuccess = () => {
        sound.playPop();
        const msg = document.getElementById('copy-msg');
        if (msg) {
            msg.style.display = 'block';
            setTimeout(() => { msg.style.display = 'none'; }, 3000);
        }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).then(showSuccess).catch(() => fallbackCopy(code, showSuccess));
    } else {
        fallbackCopy(code, showSuccess);
    }
}

function fallbackCopy(text, callback) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    try {
        document.execCommand('copy');
        if (callback) callback();
    } catch (e) {}
    document.body.removeChild(textarea);
}

// ==========================================
// 10. 知財虎の巻モーダル（全6タブ・p.17肖像権＆パブリシティ権対応！）
// ==========================================
const TORA_TABS = {
    1: `
        <h4>🏛️ 4大産業財産権（特許庁が管轄・方式主義）</h4>
        <table class="tora-table">
            <tr><th>権利名</th><th>保護対象</th><th>保護期間</th></tr>
            <tr><td><strong>特許権</strong></td><td>自然法則を利用した高度な技術的思想の創作（新技術）</td><td>出願から<strong>20年</strong></td></tr>
            <tr><td><strong>実用新案権</strong></td><td>物品の形状や構造に関する小規模な工夫・考案</td><td>出願から<strong>10年</strong></td></tr>
            <tr><td><strong>意匠権</strong></td><td>美感を起こさせる物品の形状・模様・色彩の外観デザイン</td><td>出願から<strong>25年</strong></td></tr>
            <tr><td><strong>商標権</strong></td><td>自社の商品・サービスを区別するブランド名・ロゴ</td><td>登録から<strong>10年</strong>（更新可）</td></tr>
        </table>
        <p>※著作権（無方式主義）との違い：産業財産権は特許庁への<strong>出願・登録が必要（方式主義）</strong>。</p>
    `,
    2: `
        <h4>⚖️ 引用の要件（第32条）＆ 私的使用（第30条）・学校教育（第35条）</h4>
        <ul style="padding-left:20px; line-height:1.8;">
            <li><strong>① 主従関係:</strong> 自分の文章がメイン（主）、引用文が補足（従）。</li>
            <li><strong>② 明瞭区別性:</strong> カギ括弧や引用枠で境界を一目で分かるようにする。</li>
            <li><strong>③ 必然性:</strong> 自説の論証や解説のために引用する明確な理由があること。</li>
            <li><strong>④ 出所の明示:</strong> 著作者名・書名・発行年・URLなどを記載。</li>
            <li><strong>⑤ 改変禁止:</strong> 原作者の意図を歪めず原文のまま引用する。</li>
            <li><strong>第30条（私的使用）:</strong> 自分や家族など狭い範囲での複製はOKだが、鍵垢SNS投稿は公衆送信権侵害でNG！</li>
            <li><strong>第35条（学校教育）:</strong> 非営利の学校授業での必要限度の配布はOK（営利の学習塾・予備校は対象外）。</li>
        </ul>
    `,
    3: `
        <h4>🎨 クリエイティブ・コモンズ（CCライセンス）</h4>
        <table class="tora-table">
            <tr><th>記号</th><th>条件名</th><th>ルール解説</th></tr>
            <tr><td><strong>BY</strong>（表示）</td><td>クレジット必須</td><td>タイトルや作者名を表示すれば利用可能（CCの基本）</td></tr>
            <tr><td><strong>NC</strong>（非営利）</td><td>非営利のみ</td><td>グッズ販売・広告収益化などの営利利用を禁止</td></tr>
            <tr><td><strong>ND</strong>（改変禁止）</td><td>元のまま使用</td><td>トリミング・翻訳・アレンジなど改変を禁止</td></tr>
            <tr><td><strong>SA</strong>（継承）</td><td>同一条件で公開</td><td>改変作品にも同じCCライセンスを付けて配布</td></tr>
        </table>
        <p>※<strong>「ND（改変禁止）」と「SA（継承）」は論理矛盾</strong>のため共存できない（『CC BY-ND-SA』は世界に存在しない）。</p>
    `,
    4: `
        <h4>⏳ 著作権（無方式主義・人格権・死後70年）と著作隣接権</h4>
        <ul style="padding-left:20px; line-height:1.8;">
            <li><strong>無方式主義:</strong> 出願・登録不要で、創作した瞬間に自動発生。</li>
            <li><strong>著作者人格権:</strong> 公表権・氏名表示権・同一性保持権。<strong>他人に譲渡できない</strong>。</li>
            <li><strong>保護期間:</strong> 原則として著作者の<strong>死後70年</strong>。満了後はパブリックドメイン（PD）。</li>
            <li><strong>著作隣接権の二重ロック:</strong> 原曲著作権が切れていても、現代の市販CD音源には演奏家・レコード会社の<strong>著作隣接権（発行後70年）</strong>が残る！</li>
        </ul>
    `,
    5: `
        <h4>🤖 生成AIと著作権（第30条の4・類似性と依拠性）</h4>
        <ul style="padding-left:20px; line-height:1.8;">
            <li><strong>① 開発・学習段階（第30条の4）:</strong> 鑑賞目的ではないAIの情報解析利用は原則として許諾不要で適法。</li>
            <li><strong>② 生成・利用段階（類似性＆依拠性）:</strong> 出力が既存著作物と類似し、既存作に依拠していれば著作権侵害となる。</li>
            <li><strong>③ 生成物自体の著作権:</strong> 簡単な1行指示だけでは「人間の創作的寄与」がなく著作権は発生しない。</li>
        </ul>
    `,
    6: `
        <h4>📸 肖像権・パブリシティ権（教科書 p.17）</h4>
        <ul style="padding-left:20px; line-height:1.8;">
            <li><strong>肖像権（プライバシー権の一部）:</strong> 誰にでも認められる権利。無断で顔写真・動画を撮影されたり、SNSへ公開されない権利（友達との写真も投稿前に必ず本人の許可をとる！）。</li>
            <li><strong>パブリシティ権:</strong> 有名人・芸能人・アスリートなどの氏名や肖像が持つ<strong>「顧客吸引力（経済的価値）」</strong>を独占的に利用できる権利。有名人の写真を勝手にグッズや広告に使って売ると侵害になる！</li>
        </ul>
    `
};

function openToraModal() {
    sound.playClick();
    const m = document.getElementById('modal-tora');
    if (m) m.classList.add('active');
    switchToraTab(1);
}

function closeToraModal(event) {
    const m = document.getElementById('modal-tora');
    if (event && event.target !== m && !event.target.classList.contains('btn-close') && !event.target.classList.contains('btn-secondary')) return;
    sound.playClick();
    if (m) m.classList.remove('active');
}

function switchToraTab(tabNum) {
    sound.playClick();
    const tabs = document.querySelectorAll('.tora-tab');
    tabs.forEach((t, idx) => t.classList.toggle('active', idx + 1 === tabNum));
    const body = document.getElementById('tora-content-body');
    if (body && TORA_TABS[tabNum]) body.innerHTML = TORA_TABS[tabNum];
}

window.addEventListener('DOMContentLoaded', () => {
    updateNav();
    updateArcadeHud();
});
