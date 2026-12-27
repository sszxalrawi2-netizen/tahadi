/* =====================================================================
   محرك المباريات: سحب الأسئلة، الأدوار، الوقت، النقاط، التحديات الخاصة،
   وسائل المساعدة، وكسر التعادل. ما بيه أي رسم، الشاشات بـui.js
   ===================================================================== */
const MCOL = ['#ff4d8d', '#27e0d0', '#ffc23c', '#8f6bff', '#35e08a', '#4b8dff'];
const TNAMES = ['الصقور', 'النسور', 'الفهود', 'الذئاب', 'الأسود', 'النمور'];
const PWS = {
  fifty:{n:'حذف خيارين', g:'50/50', d:'ينحذفون خيارين غلط'},
  time:{n:'وقت إضافي', g:'+10', d:'عشر ثواني زيادة على السؤال'},
  second:{n:'فرصة ثانية', g:'+1', d:'إذا غلطت تجاوب مرة ثانية، والنقاط تنزل للنص'},
  dbl:{n:'مضاعفة', g:'×2', d:'نقاط هذا السؤال تتضاعف'},
  skip:{n:'تخطي', g:'⇄', d:'يتبدل السؤال بلا خسارة'},
};
const EVS = {
  gold:{n:'السؤال الذهبي', d:'نقاط السؤال ×3', c:'#ffc23c', i:'star'},
  dbl:{n:'ضاعف رصيدك', d:'الجواب الصح يضاعف رصيدك، لحد 500 نقطة زيادة', c:'#35e08a', i:'up'},
  speed:{n:'جولة السرعة', d:'وقت قصير جداً، والنقاط مرة ونص', c:'#27e0d0', i:'bolt'},
  mystery:{n:'الجولة الغامضة', d:'قانون مفاجئ لهذا السؤال', c:'#8f6bff', i:'mask'},
  comeback:{n:'فرصة العودة', d:'نقاط ×2 وينحذف خيار غلط، لصاحب المركز الأخير', c:'#ff8a1f', i:'fire'},
  boss:{n:'الزعيم الأخير', d:'أصعب سؤال بالمباراة، والنقاط ×3', c:'#ff5468', i:'skull'},
  tie:{n:'السؤال الحاسم', d:'اللي يغلط يطلع، واللي يبقى هو البطل', c:'#ff5468', i:'swords'},
};
const MYST = {
  late:{n:'الخيارات تتأخر', d:'الخيارات تطلع بعد 4 ثواني، والنقاط ×2'},
  risk:{n:'ربح أو خسارة', d:'الصح ×2، والغلط ينقص نفس نقاط السؤال'},
  steal:{n:'السرقة', d:'إذا جاوبت صح تاخذ 100 نقطة من المتصدر'},
  half:{n:'نص الوقت', d:'الوقت للنص، والنقاط ×2'},
};
const MODES = {
  classic:{n:'الكلاسيكي', d:'لاعب واحد وأسئلة من اللي تختاره', i:'cap', c:'#ffc23c', min:1, max:1, def:{per:10, time:20, pu:1, ev:0}},
  duo:{n:'وجهاً لوجه', d:'لاعبين على نفس الجهاز، كل واحد بدوره', i:'swords', c:'#ff4d8d', min:2, max:2, def:{per:8, time:20, pu:1, ev:2}},
  teams:{n:'معركة الفرق', d:'من فريقين لستة، بأسماء اللاعبين وجولات وترتيب', i:'team', c:'#27e0d0', min:2, max:6, team:true, def:{per:3, rounds:3, time:30, pu:1, ev:2}},
  online:{n:'أونلاين', d:'كل لاعب من جهازه، برمز غرفة ونفس السؤال للكل', i:'globe', c:'#4b8dff', min:1, max:30, online:true, def:{per:10, time:20, ev:0}},
  speed:{n:'تحدي السرعة', d:'ثواني قليلة لكل سؤال، والأسرع ياخذ أكثر', i:'bolt', c:'#ff8a1f', min:1, max:4, auto:true, spd:1.5, def:{per:15, time:7, pu:0, ev:0}},
  survival:{n:'البقاء', d:'كمّل لحد ما تخلص أرواحك، والأسئلة تصعب', i:'heart', c:'#35e08a', min:1, max:4, endless:true, def:{time:20, lives:3, pu:1, ev:0}},
  expert:{n:'الخبراء', d:'أسئلة صعبة بس، وقت أقل ونقاط ×2', i:'brain', c:'#8f6bff', min:1, max:4, mult:2, lock:[3], def:{per:10, time:14, pu:0, ev:0, lvl:[3]}},
  sudden:{n:'الموت المفاجئ', d:'غلطة وحدة وتطلع. كل ما تتقدم يصعب ويقصر الوقت', i:'skull', c:'#ff5468', min:1, max:6, endless:true, sudden:true, def:{time:18, lives:1, pu:0, ev:0}},
};
const CFG_DEF = {per:10, rounds:1, time:20, lvl:[1, 2, 3], cats:[], pu:1, puOn:{fifty:true, time:true, second:true, dbl:true, skip:true}, ev:0, evOn:{gold:true, dbl:true, speed:true, mystery:true, comeback:true, boss:true}, bonus:true, streak:true, penalty:false, host:false, lives:3};
const cfgOf = m => { const d = Object.assign({}, CFG_DEF, MODES[m].def), s = HP.cfg[m] || {}; return Object.assign({}, d, s, {puOn:Object.assign({}, CFG_DEF.puOn, s.puOn), evOn:Object.assign({}, CFG_DEF.evOn, s.evOn)}, MODES[m].lock ? {lvl:MODES[m].lock.slice()} : {}); };
const cfgSet = (m, k, v) => { HP.cfg[m] = Object.assign({}, HP.cfg[m], {[k]:v}); savePrefs(); };

/* ---------- أي أسئلة تصلح هنا ---------- */
// السؤال لازم يكون بأربع خيارات. الباقي (رسم، وصف، مافيا...) يبقى بـ«سهرة الفقرات» لأن إله لعبته
const NO_HUB = new Set(['films', 'songs', 'goals', 'hex', 'safe', 'conquer', 'cipher', 'scale']);
const qOk = q => !!q.o && q.o.length === 4 && !NO_HUB.has(q.cat) && qType(q) === 'mcq';
const qMediaOf = q => q.scene ? 'scene' : q.zoom ? 'zoom' : q.flag || q.fig || q.swatch ? 'pic' : '';
const hubCats = () => { const c = {}; for (const q of Q) if (qOk(q)) { const x = c[q.cat] = c[q.cat] || {n:0, l:[0, 0, 0, 0]}; x.n++; x.l[q.lvl]++; } return c; };
// الفئات اللي فقراتها مخفية أو محذوفة بسهرة الفقرات: ما تطلع بـ«كل الفئات»، بس تنلعب إذا اختاروها بالاسم
const catHidden = () => { const off = new Set((P.hidden || []).concat(P.deleted || [])), own = {}; ROUNDS.forEach(r => { if (r.cats.length === 1) (own[r.cats[0]] = own[r.cats[0]] || []).push(r.id); }); return new Set(Object.keys(own).filter(c => own[c].every(id => off.has(id)))); };
const zoomReady = () => !!zoomPack || !!document.getElementById('zoomdata');

/* ---------- المباراة ---------- */
let M = null;          // المباراة الجارية
let mTick = null;      // عدّاد الوقت
const pools = {};      // أسئلة المباراة جاهزة: فئة ← مستوى ← قائمة

// نجهز القوائم: اللي ما طلع قبل يجي أول، والقديم يرجع من الأقدم
function buildPools(cfg, text){
  Object.keys(pools).forEach(k => delete pools[k]);
  const ids = store.get(SEEN) || [], at = new Map(ids.map((id, i) => [id, i])), bad = new Set(P.bad || []), used = new Set(M ? M.used : []);
  const want = cfg.cats && cfg.cats.length ? new Set(cfg.cats) : null;
  const hid = want ? new Set() : catHidden();
  for (const q of Q) {
    if (hid.has(q.cat)) continue;
    if (!qOk(q) || bad.has(q.id) || used.has(q.id) || (want && !want.has(q.cat))) continue;
    const md = qMediaOf(q);
    if (text && md) continue;                                   // الأونلاين: بس أسئلة تنقرا على الجوال
    if (!want && (md === 'scene' || q.cat === 'wiki')) continue; // المشاهد تنلعب إذا اختاروها هم
    if (md === 'zoom' && !zoomReady()) continue;
    if (q.cat === 'geomap' && !q.fig) continue;
    const c = pools[q.cat] = pools[q.cat] || {1:[], 2:[], 3:[]}; c[q.lvl].push(q.id);
  }
  for (const c in pools) for (const l of [1, 2, 3]) pools[c][l] = shuffle(pools[c][l].filter(id => !at.has(id))).concat(pools[c][l].filter(id => at.has(id)).sort((a, b) => at.get(a) - at.get(b)));
}
const poolSize = lv => Object.values(pools).reduce((s, c) => s + (lv || [1, 2, 3]).reduce((n, l) => n + c[l].length, 0), 0);
// سؤال جديد: نوزع على الفئات بالتساوي، وما يرجع نفس السؤال ولا نفس الجواب بالمباراة
function drawQ(lv){
  for (const levels of [lv, M.cfg.lvl, [1, 2, 3]]) {
    const cats = shuffle(Object.keys(pools).filter(c => levels.some(l => pools[c][l].length)));
    const last = M.lastCats || []; cats.sort((a, b) => last.indexOf(a) - last.indexOf(b));
    for (const c of cats) for (const l of shuffle(levels)) {
      const list = pools[c][l];
      for (let i = 0; i < Math.min(list.length, 12); i++) {
        const q = QBY[list[i]]; if (!q || M.ansKeys.includes(gnk(q.o[0]))) continue;
        list.splice(i, 1); M.lastCats = last.filter(x => x !== c).concat(c); return q;
      }
    }
    for (const c of cats) for (const l of levels) while (pools[c][l].length) { const q = QBY[pools[c][l].shift()]; if (q) return q; }
  }
  return null;
}
const freshP = (n, av, pid, col) => ({name:n, av, pid:pid || null, col, score:0, ok:0, q:0, run:0, best:0, fast:0, lives:0, out:0, pu:{}, cat:{}});

function startMatch(mode, players){
  const m = MODES[mode], cfg = JSON.parse(JSON.stringify(cfgOf(mode)));
  M = {v:1, id:Date.now(), mode, cfg, pl:players, used:[], ansKeys:[], lastCats:[], c:0, t:0, phase:'', ev:{}, cb:{}, log:[], ms:0, recorded:false, win:null, tie:null};
  buildPools(cfg, m.online);
  const levels = cfg.lvl, total = m.endless ? 10 : cfg.per * cfg.rounds * (m.online ? 1 : players.length);
  if (poolSize(levels) < Math.min(total, 5)) { M = null; toast('الأسئلة بهذا الاختيار قليلة. زيد فئات أو مستويات'); return false; }
  if (!m.endless) M.total = cfg.per * cfg.rounds;
  players.forEach(p => { p.lives = m.endless ? cfg.lives : 0; Object.keys(PWS).forEach(k => { p.pu[k] = cfg.puOn[k] ? cfg.pu : 0; }); });
  planEvents(); keepAwake();
  if (m.online) return true;
  beginTurn(); return true;
}
// التحديات الخاصة: نفس التحدي للكل بنفس الدورة، حتى ما يصير ظلم
function planEvents(){
  const m = MODES[M.mode], cfg = M.cfg; M.ev = {};
  if (!cfg.ev || m.endless) return;
  const n = M.total, kinds = ['gold', 'dbl', 'speed', 'mystery'].filter(k => cfg.evOn[k]);
  if (cfg.evOn.boss && n >= 4) M.ev[n - 1] = {k:'boss'};
  if (!kinds.length) return;
  const cnt = Math.max(n >= 4 ? 1 : 0, Math.round(n * [0, .12, .22, .35][cfg.ev]));
  const slots = shuffle(Array.from({length:n}, (_, i) => i).filter(i => i > 0 && !M.ev[i])).slice(0, cnt);
  let bag = [];
  slots.sort((a, b) => a - b).forEach(i => {
    if (!bag.length) bag = shuffle(kinds);
    const k = bag.shift(); M.ev[i] = {k};
    if (k === 'mystery') M.ev[i].r = shuffle(Object.keys(MYST).filter(r => r !== 'steal' || M.pl.length > 1))[0];
  });
}
const alive = () => M.pl.map((p, i) => i).filter(i => !M.pl[i].out);
const ranked = () => M.pl.map((p, i) => i).sort((a, b) => (M.pl[a].out && !M.pl[b].out ? 1 : 0) - (M.pl[b].out && !M.pl[a].out ? 1 : 0) || M.pl[b].score - M.pl[a].score || M.pl[b].ok - M.pl[a].ok);
const cur = () => M.pl[M.t];
// بالفرق: منو من الأعضاء دوره (يتوزع بالتساوي)
const curMem = () => { const p = cur(); return p && p.mem && p.mem.length ? p.mem[(p.mt || 0) % p.mem.length] : null; };

function levelNow(){
  const m = MODES[M.mode], e = M.cur && M.cur.ev;
  if (e && (e.k === 'boss' || e.k === 'tie')) return [3];
  if (m.endless) { const L = M.cfg.lvl, want = M.c < 4 ? 1 : M.c < 10 ? 2 : 3; return L.includes(want) ? [want] : L; }
  return M.cfg.lvl;
}
function evNow(){
  if (M.tie) return {k:'tie'};
  const e = M.ev[M.c]; if (e) return e;
  // فرصة العودة: للأخير بس، إذا الفرق كبير، ومو بكل دورة
  const m = MODES[M.mode], cfg = M.cfg;
  if (cfg.ev && cfg.evOn.comeback && !m.endless && M.pl.length > 1 && M.c >= 2) {
    const s = M.pl.map(p => p.score), me = s[M.t], min = Math.min(...s), top = Math.max(...s);
    if (me === min && s.filter(x => x === min).length === 1 && top - me >= 400 && M.c - (M.cb[M.t] == null ? -9 : M.cb[M.t]) >= 4) { M.cb[M.t] = M.c; return {k:'comeback'}; }
  }
  return null;
}
function beginTurn(){
  M.cur = {ev:evNow()};
  const q = drawQ(levelNow());
  if (!q) { M.dry = true; finish(); return; }
  setQ(q);
  const multi = M.pl.length > 1, e = M.cur.ev;
  // شاشة تسليم الدور أو التحدي، وبالفردي العادي ندخل على السؤال مباشرة
  M.phase = multi || e ? 'turn' : 'q';
  if (M.phase === 'turn') hsfx(e ? 'event' : 'turn'); else openQ();
  mSave(); draw();
}
function setQ(q){
  const c = M.cur, m = MODES[M.mode], e = c.ev, my = e && e.k === 'mystery' ? e.r : '';
  let s = M.cfg.time;
  if (m.sudden) s = Math.max(8, s - Math.floor(M.c / 2));
  if (e && e.k === 'speed') s = Math.max(5, Math.min(8, Math.round(s * .4)));
  if (e && e.k === 'boss') s += 10;
  if (my === 'half') s = Math.max(5, Math.round(s / 2));
  if (my === 'late') s += 4;
  if (q.clues && !(e && e.k === 'speed') && M.mode !== 'speed') s += 10;
  Object.assign(c, {id:q.id, ord:shuffle([0, 1, 2, 3]), gone:[], max:s * 1000, left:s * 1000, run:false, sel:null, pick:null, first:null, dbl:false, sc:false, used:[], open:my !== 'late', gain:0, res:null});
  if (e && e.k === 'comeback') c.gone = [1 + Math.floor(Math.random() * 3)];
  M.used.push(q.id); M.ansKeys.push(gnk(q.o[0])); markSeen(q.id);
}
// يفتح السؤال ويشغّل الوقت. أسئلة المشاهد: ينعرض المشهد أول وبعدها السؤال
function openQ(){
  const q = QBY[M.cur.id];
  if (q.scene && !M.cur.seen) { M.phase = 'watch'; M.cur.wleft = q.scene.ms; clockStart(); draw(); return; }
  M.phase = 'q'; hsfx('q'); clockStart(); mSave(); draw();
}
function clockStart(){
  const c = M && M.cur; if (!c) return;
  c.run = true; c.end = Date.now() + (M.phase === 'watch' ? c.wleft : c.left); M.sec = null; M.clk = Date.now();
  if (!mTick) mTick = setInterval(clock, 100);
}
function clockStop(){
  const c = M && M.cur;
  if (c && c.run) { const l = Math.max(0, c.end - Date.now()); if (M.phase === 'watch') c.wleft = l; else c.left = l; c.run = false; if (M.clk) M.ms += Date.now() - M.clk; M.clk = 0; }
  clearInterval(mTick); mTick = null; musStop();
}
function clock(){
  const c = M && M.cur; if (!c || !c.run) return;
  const l = Math.max(0, c.end - Date.now());
  if (M.phase === 'watch') { c.wleft = l; if (!l) { clockStop(); c.seen = true; openQ(); } return; }
  c.left = l;
  if (!c.open && c.max - l >= 4000) { c.open = true; hsfx('q'); draw(); }
  const s = Math.ceil(l / 1000); if (s !== M.sec) { M.sec = s; if (s > 0 && s <= 5) hsfx('tick'); }
  paintClock(); musTick({running:true, timeLeft:l, max:c.max, t:'mcq', stage:'answer'});
  if (!l) { if (MODES[M.mode].online) onlineTimeout(); else timeUp(); }
}
// كم تلميح ظاهر حسب الوقت اللي راح
function clueCount(q, c){ const n = q.zoom ? ZOOM_STEPS.length : q.clues ? q.clues.length : 0; if (!n) return 0; if (M.phase !== 'q') return n; return Math.min(n, 1 + Math.floor((1 - c.left / c.max) * (n + .6))); }

/* ---------- النقاط ---------- */
function multOf(c){
  let x = MODES[M.mode].mult || 1; const e = c.ev;
  if (e) { if (e.k === 'gold' || e.k === 'boss') x *= 3; if (e.k === 'speed') x *= 1.5; if (e.k === 'comeback') x *= 2; if (e.k === 'mystery' && e.r !== 'steal') x *= 2; }
  if (c.dbl) x *= 2; if (c.first != null) x *= .5;
  return x;
}
const r10 = n => Math.round(n / 10) * 10;
// نقاط السؤال = (نقاط المستوى + مكافأة السرعة) × المضاعفات + مكافأة السلسلة
function pointsFor(q, c, run, left){
  const base = LEVEL_POINTS[q.lvl], fr = Math.max(0, Math.min(1, left / c.max));
  const spd = M.cfg.bonus ? base * .5 * (MODES[M.mode].spd || 1) * fr : 0;
  const st = M.cfg.streak ? (run >= 10 ? 200 : run >= 5 ? 100 : run >= 3 ? 50 : 0) : 0;
  return {base:r10(base * multOf(c)), spd:r10(spd * multOf(c)), st};
}
function choose(i){
  const c = M && M.cur; if (!c || M.phase !== 'q' || !c.open || c.gone.includes(i)) return;
  if (M.paused) return;
  if (M.cfg.host) { c.sel = i; hsfx('tap'); mSave(); draw(); return; }   // المضيف: نثبّت الاختيار، والكشف بيده
  resolve(i);
}
const hostReveal = () => { const c = M.cur; if (M.phase === 'q') resolve(c.sel); };
function timeUp(){ clockStop(); hsfx('buzz'); resolve(M.cfg.host ? M.cur.sel : null, true); }
function resolve(i, late){
  const c = M.cur, q = QBY[c.id], p = cur(), mem = curMem(), m = MODES[M.mode];
  if (M.phase !== 'q') return;
  clockStop();
  // الفرصة الثانية: ننطيه جواب ثاني إذا باقي وقت
  if (i != null && i !== 0 && c.sc && c.first == null && c.left > 1000) {
    c.first = i; c.gone.push(i); c.sel = null; hsfx('wrong'); toast('غلط! عندك فرصة ثانية بنص النقاط'); clockStart(); mSave(); draw(); return;
  }
  c.pick = i; const ok = i === 0, who = [p].concat(mem ? [mem] : []), took = c.max - c.left;
  who.forEach(x => { x.q++; const k = x.cat[q.cat] = x.cat[q.cat] || [0, 0]; k[1]++; if (ok) { x.ok++; k[0]++; x.run++; x.best = Math.max(x.best, x.run); if (took <= 3000) x.fast++; } else x.run = 0; });
  c.res = ok ? 'ok' : i == null ? 'late' : 'no'; c.parts = null;
  const e = c.ev, my = e && e.k === 'mystery' ? e.r : '';
  if (M.tie) c.gain = 0;
  else if (ok) {
    const pt = pointsFor(q, c, p.run, c.left); let g = pt.base + pt.spd + pt.st;
    if (e && e.k === 'dbl') { const x = Math.max(200, Math.min(500, p.score)); pt.ev = x; g += x; }
    if (my === 'steal') { const top = ranked().find(x => x !== M.t && M.pl[x].score > 0); if (top != null) { const x = Math.min(100, M.pl[top].score); M.pl[top].score -= x; g += x; pt.ev = x; c.from = M.pl[top].name; } }
    c.gain = g; c.parts = pt;
  } else {
    if (my === 'risk') c.gain = -Math.min(p.score, r10(LEVEL_POINTS[q.lvl]));
    else if (M.cfg.penalty) c.gain = -Math.min(p.score, r10(LEVEL_POINTS[q.lvl] / 2));
    if (m.endless) { p.lives--; }
  }
  who.forEach(x => { x.score += c.gain; if (x !== p) x.score = Math.max(0, x.score); });
  M.log.push([M.t, c.id, i == null ? -1 : i, c.gain]);
  M.phase = 'reveal'; hsfx(ok ? (e ? 'big' : 'right') : 'wrong'); if (ok) flashFx('win'); else flashFx('lose');
  if (m.auto && !M.cfg.host) M.autoAt = Date.now() + (ok ? 1500 : 2600);
  mSave(); draw();
  if (m.auto && !M.cfg.host) { const id = c.id; setTimeout(() => { if (M && M.cur && M.cur.id === id && M.phase === 'reveal' && !M.paused) advance(); }, ok ? 1500 : 2600); }
}
/* ---------- الدور الجاي ---------- */
function advance(){
  if (!M || M.phase !== 'reveal') return;
  const m = MODES[M.mode], p = cur(); if (p.mem) p.mt = (p.mt || 0) + 1;
  if (M.tie) { M.tie.res[M.t] = M.cur.res === 'ok'; const n = M.tie.ids.find(i => !(i in M.tie.res)); if (n != null) { M.t = n; beginTurn(); return; } tieEnd(); return; }
  // الموت المفاجئ الفردي أو البقاء الفردي: خلصت الأرواح، خلصت المباراة
  if (m.endless && M.pl.length === 1 && p.lives <= 0) { p.out = 1; finish(); return; }
  const rest = alive().filter(i => i > M.t && (!m.endless || M.pl[i].lives > 0));
  if (rest.length) { M.t = rest[0]; beginTurn(); return; }
  cycleEnd();
}
function cycleEnd(){
  const m = MODES[M.mode];
  if (m.endless && M.pl.length > 1) {
    const on = alive(), dead = on.filter(i => M.pl[i].lives <= 0);
    if (dead.length && dead.length === on.length) { dead.forEach(i => { M.pl[i].lives = 1; }); M.note = 'كلكم غلطتوا! محد يطلع، نعيد'; }
    else dead.forEach(i => { M.pl[i].out = M.c + 1; });
    if (alive().length <= 1) { M.c++; finish(); return; }
  }
  M.c++;
  if (!m.endless) {
    if (M.c >= M.total) { finish(); return; }
    if (M.cfg.rounds > 1 && M.c % M.cfg.per === 0) { M.t = 0; M.phase = 'round'; hsfx('fanfare'); mSave(); draw(); return; }
  }
  M.t = alive()[0]; beginTurn();
}
function roundNext(){ if (M && M.phase === 'round') { M.t = alive()[0]; beginTurn(); } }
function finish(){
  clockStop(); const m = MODES[M.mode];
  if (M.pl.length > 1 && !M.dry) {
    if (m.endless) { const on = alive(); if (on.length === 1) { done(on); return; } }
    const r = ranked(), top = M.pl[r[0]].score, tied = r.filter(i => M.pl[i].score === top);
    // تعادل: سؤال حاسم بين المتعادلين بس
    if (tied.length > 1 && !m.online && (M.tieN || 0) < 8) { M.tie = {ids:tied.sort((a, b) => a - b), res:{}}; M.tieN = (M.tieN || 0) + 1; M.t = M.tie.ids[0]; beginTurn(); return; }
    done(tied); return;
  }
  const r = ranked(), top = M.pl[r[0]].score; done(M.pl.length > 1 ? r.filter(i => M.pl[i].score === top) : [0]);
}
function tieEnd(){
  const ids = M.tie.ids, ok = ids.filter(i => M.tie.res[i]);
  const left = ok.length ? ok : ids;                        // كلهم غلطوا: نعيد بينهم
  if (left.length === 1) { M.byTie = true; done(left); return; }
  if (M.tieN >= 8) { done(left); return; }
  M.tie = {ids:left, res:{}}; M.tieN++; M.t = left[0]; beginTurn();
}
function done(win){
  M.win = win; M.phase = 'end'; recordMatch(M); store.del(K_MATCH);
  const lose = M.pl.length === 1 && M.pl[0].q > 0 && M.pl[0].ok / M.pl[0].q < .4;
  hsfx(lose ? 'defeat' : 'victory'); draw(); if (!lose && HP.anim) confetti();
}
/* ---------- وسائل المساعدة ---------- */
function puCan(k){
  const c = M.cur, p = cur(); if (!c || M.phase !== 'q' || M.tie || !c.open || M.paused || !p.pu[k] || c.used.includes(k)) return false;
  if (k === 'fifty') return c.gone.length === 0;
  if (k === 'second') return c.first == null && !c.sc;
  if (k === 'skip') return c.first == null && !(c.ev && c.ev.k === 'boss');
  return true;
}
function usePu(k){
  if (!puCan(k)) return; const c = M.cur, p = cur();
  if (k === 'skip') {
    const keep = c.ev, q = drawQ(levelNow()); if (!q) { toast('ماكو سؤال بديل'); return; }
    clockStop(); p.pu.skip--; M.cur = {ev:keep}; setQ(q); M.cur.used = ['skip']; hsfx('swap'); openQ(); return;
  }
  p.pu[k]--; c.used.push(k); hsfx('power');
  if (k === 'fifty') c.gone = shuffle([1, 2, 3]).slice(0, 2);
  if (k === 'time') { c.end += 10000; c.left += 10000; c.max = Math.max(c.max, c.left); }
  if (k === 'second') c.sc = true;
  if (k === 'dbl') c.dbl = true;
  if (c.sel != null && c.gone.includes(c.sel)) c.sel = null;
  mSave(); draw();
}
function pauseM(on){ if (!M || M.phase === 'end') return; M.paused = on; const c = M.cur; if (on) { M.wasRun = !!(c && c.run); clockStop(); } else if (M.wasRun) clockStart(); else if (M.phase === 'reveal' && M.autoAt) advance(); mSave(); draw(); }
function swapBad(){   // «السؤال غلط»: ينشال من اللعبة ويجي بداله، بلا ما تنقص أي وسيلة
  const c = M.cur; if (!c || !['q', 'watch'].includes(M.phase)) return;
  const ev = c.ev, q = drawQ(levelNow()); if (!q) return toast('ماكو سؤال بديل');
  P.bad = [...new Set((P.bad || []).concat(c.id))]; savePrefs(); clockStop(); M.paused = false; M.cur = {ev}; setQ(q); toast('انشال السؤال، وجا واحد جديد'); openQ();
}
function endNow(){ if (!M) return; clockStop(); M.paused = false; if (M.mode === 'online') { onlineEnd(); return; } const played = M.pl.some(p => p.q); if (!played) { quitM(); return; } const r = ranked(), top = M.pl[r[0]].score; done(M.pl.length > 1 ? r.filter(i => M.pl[i].score === top) : [0]); }
function quitM(){ clockStop(); M = null; store.del(K_MATCH); }
/* ---------- حفظ المباراة واستكمالها ---------- */
function mSave(){ if (!M || M.mode === 'online' || M.phase === 'end') return; const c = M.cur; if (c && c.run && M.phase === 'q') c.left = Math.max(0, c.end - Date.now()); store.set(K_MATCH, M); }
function mLoad(){
  const s = store.get(K_MATCH); if (!s || s.v !== 1 || !MODES[s.mode] || !s.cur || !QBY[s.cur.id] || s.phase === 'end') return null; return s;
}
function mResume(){
  const s = mLoad(); if (!s) { store.del(K_MATCH); return false; }
  M = s; M.cur.run = false; M.paused = false; M.clk = 0; buildPools(M.cfg);
  if (M.phase === 'q' || M.phase === 'watch') { M.phase = 'turn'; M.back = true; }
  keepAwake(); draw(); return true;
}
addEventListener('pagehide', () => { if (M) { clockStop(); mSave(); } });
document.addEventListener('visibilitychange', () => { if (document.hidden && M && M.mode !== 'online' && M.cur && M.cur.run) pauseM(true); });
