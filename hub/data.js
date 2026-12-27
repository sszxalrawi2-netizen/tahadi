/* =====================================================================
   طبقة البيانات: ملفات اللاعبين، الإنجازات، سجل المباريات، وتعديلات الأسئلة
   كل شي ينحفظ على الجهاز. بنك الأسئلة الأصلي (BANK) ما ينلمس أبداً:
   تعديلات المدير تنحفظ لوحدها وتنركّب فوق الأسئلة وقت التشغيل.
   ===================================================================== */
const K_PROF = 'tahadi.profiles.v1', K_HIST = 'tahadi.history.v1', K_MATCH = 'tahadi.match.v1', K_REC = 'tahadi.records.v1', K_QED = 'tahadi.qedit.v1';
const HIST_MAX = 300;
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
// حفظ يتأكد إنه انحفظ فعلاً (الذاكرة ممكن تمتلي)
function putSafe(k, v){
  try { localStorage.setItem(k, JSON.stringify(v)); return true; }
  catch(e) { if (typeof toast === 'function') toast('ذاكرة الجهاز ممتلئة، ما انحفظ التغيير'); return false; }
}

/* ---------- الإعدادات الجديدة (داخل P حتى تنحفظ ويه باقي الإعدادات) ---------- */
const HP_DEF = {vS:80, vM:55, anim:true, me:null, cfg:{}, pin:null, intro:false};
P.hub = Object.assign({}, HP_DEF, P.hub || {});
const HP = P.hub;

/* ---------- الصور الشخصية: 12 شخصية مرسومة بالكود ---------- */
const AV_BG = ['#ff4d8d','#27e0d0','#ffc23c','#8f6bff','#4b8dff','#35e08a','#ff8a1f','#ff5468','#5ad1ff','#c77dff','#a6e34b','#f78fb3'];
const AV_N = ['أبو العقال','السدارة','اللاعب','الحجاب','الملك','الدي جي','المجعّد','الطويلة','الروبوت','الصقر','النينجا','الرائد'];
const AV_TOP = [
  '<path d="M12 33C10 14 22 8 32 8s22 6 20 25l3 18-8-5-1-15c-4-6-24-6-28 0l-1 15-8 5z" fill="#fff"/><path d="M14 22c6-6 30-6 36 0" stroke="#d92b3a" stroke-width="2" stroke-dasharray="3 3" fill="none"/><path d="M15 18c7-6 27-6 34 0M15 22c7-6 27-6 34 0" stroke="#111" stroke-width="3" fill="none"/>',
  '<path d="M15 24 30 7l19 14-3 6c-8-4-22-4-28 0z" fill="#20242f"/><path d="M30 7l2 16" stroke="#444b60" stroke-width="1.6"/>',
  '<path d="M14 25C14 12 24 8 32 8s18 4 18 17z" fill="#e23b4e"/><path d="M14 25h42c0-4-6-6-10-6" fill="#b32436"/>',
  '<path d="M11 60C8 22 18 7 32 7s24 15 21 53c-6-4-6-12-7-24-2-10-26-10-28 0-1 12-1 20-7 24z" fill="#2b9c93"/><path d="M18 34c2-12 26-12 28 0" stroke="#1d6f69" stroke-width="2" fill="none"/>',
  '<path d="M15 23 13 7l10 8 9-11 9 11 10-8-2 16z" fill="#ffd23f" stroke="#c98f12" stroke-width="1.5"/><circle cx="32" cy="16" r="2.4" fill="#e23b4e"/>',
  '<path d="M16 24c0-14 32-14 32 0-6-5-26-5-32 0z" fill="#3b2415"/><path d="M12 34C12 8 52 8 52 34" stroke="#111827" stroke-width="4" fill="none"/><rect x="8" y="29" width="8" height="14" rx="4" fill="#27e0d0"/><rect x="48" y="29" width="8" height="14" rx="4" fill="#27e0d0"/>',
  '<g fill="#1c1410"><circle cx="18" cy="21" r="7"/><circle cx="26" cy="14" r="8"/><circle cx="38" cy="14" r="8"/><circle cx="46" cy="21" r="7"/><circle cx="32" cy="18" r="8"/></g>',
  '<path d="M13 58C8 20 20 8 32 8s24 12 19 50c-5 0-6-10-6-22-6-2-10-6-13-10-3 4-7 8-13 10 0 12-1 22-6 22z" fill="#6b3f1d"/>',
  '<rect x="15" y="16" width="34" height="34" rx="8" fill="#b9c6e4"/><path d="M32 16V8" stroke="#b9c6e4" stroke-width="3"/><circle cx="32" cy="7" r="3" fill="#ff5468"/>',
  '<path d="M14 30C14 12 26 8 34 8c12 0 17 10 16 22-8-6-28-6-36 0z" fill="#7a4a21"/><path d="M20 14c6-4 16-4 22 0" stroke="#c98f12" stroke-width="2" fill="none"/>',
  '<path d="M12 34C12 14 22 8 32 8s20 6 20 26v10H12z" fill="#151a2b"/><path d="M52 26l8-6-2 10z" fill="#e23b4e"/><path d="M12 24h40v4H12z" fill="#e23b4e"/>',
  '<circle cx="32" cy="32" r="25" fill="#eef3ff"/><circle cx="32" cy="34" r="19" fill="#0d1530"/><path d="M20 26c4-6 12-7 16-6" stroke="#8fb4ff" stroke-width="2.4" fill="none"/>'];
function avatar(n, cls = ''){
  n = ((+n || 0) % 12 + 12) % 12;
  const skin = ['#e8b48a','#d79a6b','#f0c49b','#f1caa4','#d08f5f','#8a5a3a','#b97a4b','#f3cfae','#b9c6e4','#e0a24e','#e2b48c','#e8b48a'][n];
  const face = n === 8 ? '' : `<ellipse cx="32" cy="36" rx="${n === 11 ? 13 : 15}" ry="${n === 11 ? 14 : 17}" fill="${skin}"/>`;
  const eyes = n === 8 ? '<circle cx="25" cy="31" r="4" fill="#27e0d0"/><circle cx="39" cy="31" r="4" fill="#27e0d0"/><path d="M24 42h16" stroke="#40507a" stroke-width="3"/>'
    : n === 9 ? '<circle cx="26" cy="34" r="3" fill="#111"/><circle cx="38" cy="34" r="3" fill="#111"/><path d="M27 39h10l-5 9z" fill="#ffb300"/>'
    : n === 10 ? '<rect x="17" y="29" width="30" height="10" rx="5" fill="' + skin + '"/><circle cx="26" cy="34" r="2.2" fill="#111"/><circle cx="38" cy="34" r="2.2" fill="#111"/>'
    : '<circle cx="26" cy="35" r="2.3" fill="#1b1b22"/><circle cx="38" cy="35" r="2.3" fill="#1b1b22"/><path d="M26 43c3 4 9 4 12 0" stroke="#7a2f22" stroke-width="2.4" stroke-linecap="round" fill="none"/>' + (n === 0 || n === 1 ? '<path d="M26 40.5c3-2 9-2 12 0" stroke="#2a1a10" stroke-width="2.6" stroke-linecap="round"/>' : '');
  // الشعر الطويل والحجاب والشماغ والخوذة خلف الوجه أو حواليه
  const under = [3, 7, 11].includes(n), top = AV_TOP[n];
  return `<svg class="av ${cls}" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="18" fill="${AV_BG[n]}"/><path d="M10 64c2-12 12-15 22-15s20 3 22 15z" fill="rgba(7,11,24,.55)"/>${under || n === 8 ? top + face : n === 10 ? face + top : face + top}${eyes}</svg>`;
}

/* ---------- ملفات اللاعبين ---------- */
const freshStats = () => ({m:0, w:0, l:0, pts:0, q:0, ok:0, hi:0, st:0, ws:0, wb:0, cat:{}, mode:{}});
let PROF = (store.get(K_PROF) || []).filter(p => p && p.id && p.name);
PROF.forEach(p => { p.s = Object.assign(freshStats(), p.s || {}); p.ach = p.ach || {}; });
const saveProf = () => putSafe(K_PROF, PROF);
const prof = id => PROF.find(p => p.id === id) || null;
const profByName = n => { const k = gnk(n); return k ? PROF.find(p => gnk(p.name) === k) || null : null; };
function newProfile(name, av){
  name = String(name || '').trim().slice(0, 16); if (!name) return null;
  if (profByName(name)) return null;
  const p = {id:'p' + uid(), name, av:+av || 0, d:Date.now(), s:freshStats(), ach:{}};
  PROF.push(p); if (!HP.me) { HP.me = p.id; savePrefs(); } saveProf(); return p;
}
const meProf = () => prof(HP.me) || PROF[0] || null;
const acc = s => s.q ? Math.round(s.ok / s.q * 100) : 0;
// المستوى يكبر ويه مجموع النقاط
const lvlOf = pts => { let l = 1, need = 1000, left = pts; while (left >= need) { left -= need; l++; need = 1000 + (l - 1) * 500; } return {l, p:left / need, left:need - left}; };

/* ---------- الإنجازات ---------- */
// c = ملخص مباراة اللاعب: {mode, win, multi, q, ok, fast, best, score, lives}
const ACH = [
  {id:'first', n:'أول انتصار', d:'اربح أول مباراة ضد منافس', c:'#ffc23c', i:'cup', t:(p, c) => p.s.w >= 1},
  {id:'ten', n:'عشر انتصارات', d:'اربح 10 مباريات', c:'#ff8a1f', i:'crown', t:p => p.s.w >= 10, g:p => [p.s.w, 10]},
  {id:'perfect', n:'جولة كاملة', d:'كل أجوبتك صح بمباراة من 8 أسئلة أو أكثر', c:'#35e08a', i:'star', t:(p, c) => c && c.q >= 8 && c.ok === c.q},
  {id:'speed', n:'أستاذ السرعة', d:'5 أجوبة صح بأقل من 3 ثواني بمباراة وحدة', c:'#27e0d0', i:'bolt', t:(p, c) => c && c.fast >= 5},
  {id:'know', n:'بطل المعرفة', d:'جاوب 500 سؤال صح', c:'#4b8dff', i:'book', t:p => p.s.ok >= 500, g:p => [p.s.ok, 500]},
  {id:'streak', n:'سلسلة انتصارات', d:'اربح 3 مباريات ورا بعض', c:'#ff4d8d', i:'fire', t:p => p.s.wb >= 3, g:p => [p.s.wb, 3]},
  {id:'expert', n:'لاعب خبير', d:'خلّص طور الخبراء بدقة 70% أو أكثر (10 أسئلة وفوق)', c:'#8f6bff', i:'brain', t:(p, c) => c && c.mode === 'expert' && c.q >= 10 && c.ok / c.q >= .7},
  {id:'combo', n:'ما يوقف', d:'10 أجوبة صح ورا بعض', c:'#ff5468', i:'chain', t:p => p.s.st >= 10, g:p => [p.s.st, 10]},
  {id:'surv', n:'الناجي', d:'جاوب 25 سؤال صح بطور البقاء', c:'#a6e34b', i:'heart', t:(p, c) => c && c.mode === 'survival' && c.ok >= 25},
  {id:'multi', n:'موسوعة', d:'جاوب صح من 15 فئة مختلفة', c:'#5ad1ff', i:'globe', t:p => Object.values(p.s.cat).filter(x => x[0] > 0).length >= 15, g:p => [Object.values(p.s.cat).filter(x => x[0] > 0).length, 15]},
  {id:'fifty', n:'ما يمل', d:'العب 50 مباراة', c:'#c77dff', i:'play', t:p => p.s.m >= 50, g:p => [p.s.m, 50]},
  {id:'big', n:'نقطة تحوّل', d:'اجمع 5000 نقطة أو أكثر بمباراة وحدة', c:'#f78fb3', i:'up', t:(p, c) => c && c.score >= 5000},
];

/* ---------- سجل المباريات والأرقام القياسية ---------- */
const hist = () => { const h = store.get(K_HIST); return Array.isArray(h) ? h : []; };
let RECS = store.get(K_REC) || {};       // {mode: {score, name, ok, d}}
function histAdd(e){ const h = hist(); if (h.some(x => x.id === e.id)) return; h.push(e); putSafe(K_HIST, h.slice(-HIST_MAX)); }

// يسجل نتيجة المباراة لكل لاعب إله ملف، ويرجع الإنجازات الجديدة
function recordMatch(M){
  if (M.recorded) return M.unlocked || [];
  M.recorded = true;
  const multi = M.pl.length > 1, unlocked = [], win = new Set(M.win || []);
  // بالفرق: كل عضو إله ملف ياخذ أرقام أجوبته هو، والفوز للفريق كله
  const rows = [];
  M.pl.forEach((p, i) => {
    const w = win.has(i) && win.size < M.pl.length;
    if (p.mem && p.mem.length) p.mem.forEach(m => { if (m.pid) rows.push([m.pid, m, w, p]); });
    else if (p.pid) rows.push([p.pid, p, w, p]);
  });
  rows.forEach(([pid, r, w]) => {
    const pf = prof(pid); if (!pf || !r.q && !multi) return;
    const s = pf.s; s.m++; s.pts += Math.max(0, r.score); s.q += r.q; s.ok += r.ok; s.hi = Math.max(s.hi, r.score); s.st = Math.max(s.st, r.best || 0);
    s.mode[M.mode] = (s.mode[M.mode] || 0) + 1;
    if (multi) { if (w) { s.w++; s.ws++; s.wb = Math.max(s.wb, s.ws); } else if (win.size < M.pl.length) { s.l++; s.ws = 0; } }
    Object.entries(r.cat || {}).forEach(([c, [ok, q]]) => { const x = s.cat[c] = s.cat[c] || [0, 0]; x[0] += ok; x[1] += q; });
    const c = {mode:M.mode, win:w, multi, q:r.q, ok:r.ok, fast:r.fast || 0, best:r.best || 0, score:r.score};
    ACH.forEach(a => { if (!pf.ach[a.id] && a.t(pf, c)) { pf.ach[a.id] = Date.now(); unlocked.push([pf.id, a.id]); } });
  });
  saveProf();
  const best = M.pl.slice().sort((a, b) => b.score - a.score)[0], rec = RECS[M.mode];
  if (best && best.q && (!rec || best.score > rec.score)) { M.newRec = !!rec; RECS[M.mode] = {score:best.score, name:best.name, ok:best.ok, d:Date.now()}; putSafe(K_REC, RECS); }
  histAdd({id:M.id, d:Date.now(), mode:M.mode, ms:M.ms || 0, w:M.win || [], p:M.pl.map(p => ({n:p.name, a:p.av, c:p.col, s:p.score, ok:p.ok, q:p.q, st:p.best || 0, pid:p.pid || null, mem:p.mem ? p.mem.map(m => ({n:m.name, ok:m.ok, q:m.q, pid:m.pid || null})) : undefined}))});
  M.unlocked = unlocked; return unlocked;
}

/* ---------- تعديلات الأسئلة (لوحة الإدارة) ---------- */
// {edits:{id:{q,o,hint,note,lvl,cat}}, added:[...], del:{id:وقت}, cats:{id:اسم}, names:{فئة أصلية: اسم معدّل}}
let QED = Object.assign({edits:{}, added:[], del:{}, cats:{}, names:{}}, store.get(K_QED) || {});
const Q_ORIG = {}, CAT_ORIG = Object.assign({}, CAT_NAMES);   // النسخة الأصلية من كل سؤال انعدّل، حتى يرجع مثل ما كان
const QF = ['q', 'o', 'hint', 'note', 'lvl', 'cat'];
const qSnap = q => { const s = {}; QF.forEach(k => { s[k] = Array.isArray(q[k]) ? q[k].slice() : q[k]; }); return s; };
function qedApply(){
  Object.assign(CAT_NAMES, QED.cats); Object.entries(QED.names).forEach(([c, n]) => { CAT_NAMES[c] = n; });
  Object.entries(QED.edits).forEach(([id, e]) => { const q = QBY[id]; if (!q) return; if (!Q_ORIG[id]) Q_ORIG[id] = qSnap(q); Object.assign(q, e, e.o ? {o:e.o.slice()} : {}); });
  QED.added.forEach(a => { if (QBY[a.id]) Object.assign(QBY[a.id], a); else { const q = Object.assign({hint:'', note:'', mine:true}, a); Q.push(q); QBY[q.id] = q; } });
  // المحذوف يطلع من القائمة اللي تسحب منها اللعبة، بس يبقى معروف بالرقم حتى المباريات المحفوظة ما تخرب
  for (let i = Q.length - 1; i >= 0; i--) if (QED.del[Q[i].id]) Q.splice(i, 1);
  qedFlush();
}
function qedFlush(){ HEXQ = null; try { CQ_IX = null; } catch(e){} GT.n = -1; }
const qedSave = () => putSafe(K_QED, QED);
function qedEdit(id, f){
  const q = QBY[id]; if (!q) return false;
  const mine = QED.added.find(a => a.id === id);
  if (mine) Object.assign(mine, f); else { if (!Q_ORIG[id]) Q_ORIG[id] = qSnap(q); QED.edits[id] = Object.assign({}, QED.edits[id], f); }
  Object.assign(q, f, f.o ? {o:f.o.slice()} : {}); qedFlush(); return qedSave();
}
function qedRestore(id){
  const q = QBY[id]; if (!q) return;
  if (Q_ORIG[id]) Object.assign(q, Q_ORIG[id], Q_ORIG[id].o ? {o:Q_ORIG[id].o.slice()} : {}); delete QED.edits[id];
  if (QED.del[id]) { delete QED.del[id]; Q.push(q); }
  qedFlush(); qedSave();
}
function qedAdd(f){
  const a = Object.assign({id:'my' + uid(), lvl:2, hint:'', note:''}, f);
  QED.added.push(a); const q = Object.assign({mine:true}, a, {o:a.o.slice()}); Q.push(q); QBY[a.id] = q; qedFlush(); return a.id;
}
function qedDelete(id){
  const i = Q.findIndex(q => q.id === id); if (i < 0) return;
  QED.del[id] = Date.now(); Q.splice(i, 1); qedFlush(); qedSave();
}
// نسخة احتياطية: كل بيانات اللعبة على الجهاز بملف نص واحد
const BK_KEYS = [K_PROF, K_HIST, K_REC, K_QED, PREFS, SEEN, KEY, K_MATCH, PKEY, 'tahadi.league.v1'];
function backupMake(){ const d = {}; BK_KEYS.forEach(k => { const v = store.get(k); if (v != null) d[k] = v; }); return JSON.stringify({app:'tahadi', kind:'backup', v:1, at:new Date().toISOString(), data:d}); }
function backupCheck(txt){
  let b; try { b = JSON.parse(txt); } catch(e) { return {err:'النص مو نسخة احتياطية صحيحة'}; }
  if (!b || b.app !== 'tahadi' || b.kind !== 'backup' || !b.data || typeof b.data !== 'object') return {err:'هذا الملف مو نسخة احتياطية من اللعبة'};
  const p = b.data[K_PROF] || [], h = b.data[K_HIST] || [], q = b.data[K_QED] || {};
  return {b, info:{at:b.at, prof:p.length, hist:h.length, edits:Object.keys(q.edits || {}).length, added:(q.added || []).length}};
}
function backupRestore(b){
  // نحفظ الحالي قبل لا نبدله، وإذا صار خطأ نرجعه كامل
  const old = {}; BK_KEYS.forEach(k => { old[k] = localStorage.getItem(k); });
  try { BK_KEYS.forEach(k => { if (b.data[k] != null) localStorage.setItem(k, JSON.stringify(b.data[k])); }); return true; }
  catch(e) { BK_KEYS.forEach(k => { try { if (old[k] == null) localStorage.removeItem(k); else localStorage.setItem(k, old[k]); } catch(_){} }); return false; }
}
