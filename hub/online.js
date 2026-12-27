/* =====================================================================
   أونلاين فردي: كل لاعب من جهازه، نفس السؤال ونفس الوقت للكل.
   يستعمل نفس شبكة اللعبة (NET): غرفة برمز 6 أرقام عبر الإنترنت، أو نفس الواي فاي بتطبيق التابلت.
   جهاز صاحب الغرفة هو الحكم: يسحب الأسئلة ويحسب الوقت والنقاط، والجوالات ترسل الأجوبة بس
   ===================================================================== */
const OL = {started:false, play:true, h:null};
const olOn = () => (onHome || !S) && (NAV.s === 'online' || (M && M.mode === 'online'));
const olKeys = () => onlineKeys();
const olIdx = key => M && M.mode === 'online' ? M.pl.findIndex(p => p.key === key) : -1;
const olLive = p => p.key === 'host' || olKeys().includes(p.key);
// صورة لكل لاعب حسب ترتيب دخوله، حتى ما تتكرر
const OL_AV = [5, 2, 6, 10, 4, 8, 11, 9], olAv = key => OL_AV[Math.max(0, Object.keys(PL).indexOf(key)) % OL_AV.length];

H.scr.online = () => {
  const cfg = cfgOf('online'), keys = olKeys(), me = meProf(), url = NET.avail ? netUrl() : '', on = NET.mode === 'online';
  const conn = !NET.avail ? `<div class="empty big">${ic('globe')}<p>افتح غرفة، وكل لاعب يدخل من جواله أو جهازه برمز. يحتاج إنترنت على كل الأجهزة.</p>${canOnline() ? hb('olOpen', 'افتح غرفة', {c:'gold xl', i:'globe'}) : '<p class="err">هذا الجهاز ما يدعم الاتصال المطلوب.</p>'}</div>`
    : `${NET.lan ? segH('olMode', [['lan', 'نفس الواي فاي'], ['online', 'عبر الإنترنت']], NET.mode) : ''}
      <div class="room">${url ? `<div class="qr">${qrSvg(url)}</div>` : ''}<div class="tx">${on ? `<small>رمز الغرفة</small><b class="rcode" dir="ltr">${NET.room.slice(0, 3)} ${NET.room.slice(3)}</b>` : `<small>افتحوا هذا العنوان بمتصفح الجوال</small><b dir="ltr" class="rurl">${esc(url || '…')}</b>`}
        <span class="st ${NET.on ? 'ok' : ''}">${NET.on ? 'الغرفة مفتوحة، يكدرون يدخلون' : on && Date.now() - (NET.since || 0) > 12000 ? 'ما قدرنا نوصل للخدمة. تأكد من الإنترنت.' : 'نتصل…'}</span>
        <p class="hint">${on ? 'صوّروا الرمز بالكاميرا، أو من «العب ويه الجماعة» اكتبوا رمز الغرفة.' : 'لازم كل الجوالات على نفس الواي فاي.'}</p>${on ? hb('olFresh', 'رمز جديد', {c:'link', i:'undo'}) : ''}</div></div>`;
  return `<div class="page setup" style="--mc:#4b8dff">${topbar('أونلاين')}<div class="scols"><div><section class="box">${conn}</section>
    ${NET.avail ? `<section class="box"><h2>اللاعبين ${ltr(keys.length + (OL.play ? 1 : 0))}</h2><div class="olp">${OL.play ? `<div class="olc">${avatar(me ? me.av : 0)}<b>${esc(me ? me.name : 'المضيف')}</b><small>هذا الجهاز</small></div>` : ''}${keys.map(k => `<div class="olc">${avatar(olAv(k))}<b>${esc(pname(k))}</b><small class="ok">متصل</small><button type="button" class="hicon sm" data-h="olKick" data-v="${esc(k)}" aria-label="أخرج ${esc(pname(k))}">${ic('x')}</button></div>`).join('')}</div>${keys.length ? '' : '<p class="hint">ننتظر أول لاعب يدخل…</p>'}
      ${sw2('olPlay', OL.play, 'ألعب من هذا الجهاز هم', 'إذا طفيتها تصير مضيف بس، والشاشة للعرض')}</section>` : ''}</div>
    <div><section class="box"><h2>المباراة</h2>
      <div class="fld"><span>عدد الأسئلة</span>${segH('cSet:per', [5, 10, 15, 20, 30].map(v => [v, v]), cfg.per)}</div>
      <div class="fld"><span>وقت السؤال (ثانية)</span>${segH('cSet:time', [10, 15, 20, 30].map(v => [v, v]), cfg.time)}</div>
      <div class="fld"><span>المستوى</span><div class="hseg">${[[1, 'سهل'], [2, 'متوسط'], [3, 'صعب']].map(([v, n]) => `<button type="button" data-h="cLvl" data-v="${v}" aria-pressed="${cfg.lvl.includes(v)}">${n}</button>`).join('')}</div></div>
      <div class="fld"><span>الفئات</span><button type="button" class="hsel" data-h="cCats"><b>${cfg.cats.length ? cfg.cats.slice(0, 3).map(c => esc(CAT_NAMES[c] || c)).join('، ') + (cfg.cats.length > 3 ? '…' : '') : 'كل الفئات'}</b>${ic('back', 'flip')}</button></div>
      ${sw2('cTog', cfg.bonus, 'مكافأة السرعة', 'الأسرع ياخذ نقاط أكثر', 'bonus')}${sw2('cTog', cfg.streak, 'مكافأة السلسلة', '', 'streak')}${sw2('cTog', cfg.host, 'المضيف ينقل الأسئلة بيده', 'إذا طفيتها السؤال الجاي يجي وحده بعد 6 ثواني', 'host')}</section></div></div>
    ${NET.avail ? `<div class="gobar"><span class="tx"><b>${ltr(keys.length + (OL.play ? 1 : 0))} لاعب</b><small>${keys.length ? 'جاهزين' : 'لازم يدخل لاعب واحد على الأقل'}</small></span>${hb('olStart', 'ابدأ المباراة', {c:'gold xl', i:'play', d:!keys.length || !NET.on})}</div>` : ''}</div>`;
};
function olPlayer(key){ const me = meProf(), i = M ? M.pl.length : 0; const p = key === 'host' ? freshP(me ? me.name : 'المضيف', me ? me.av : 0, me && me.id, '') : freshP(pname(key), olAv(key), null, ''); p.key = key; p.col = MCOL[i % MCOL.length]; return p; }
function olStart(){
  const keys = olKeys(); if (!keys.length) return toast('لازم يدخل لاعب واحد على الأقل');
  const all = (OL.play ? ['host'] : []).concat(keys), pl = all.map(olPlayer); pl.forEach((p, i) => { p.col = MCOL[i % MCOL.length]; });
  SHT = null; if (!startMatch('online', pl)) return; ambient(false); olNext(); scrollTo(0, 0);
}
const olWait = (ms, fn) => { clearTimeout(OL.h); OL.due = Date.now() + ms; OL.fn = fn; OL.h = setTimeout(() => { OL.fn = null; if (M && M.mode === 'online' && !M.paused) fn(); }, ms); };
function olNext(){
  if (!M || M.mode !== 'online') return;
  if (M.c >= M.total) { onlineEnd(); return; }
  M.cur = {ev:null}; const q = drawQ(M.cfg.lvl); if (!q) { onlineEnd(); return; }
  setQ(q); M.cur.picks = {}; M.phase = 'count'; hsfx('count'); draw(); netSync(); olWait(2200, olOpen);
}
function olOpen(){ M.phase = 'q'; hsfx('q'); clockStart(); draw(); netSync(); }
function olPick(i, oi){
  const c = M.cur; if (M.phase !== 'q' || M.paused || i < 0 || c.picks[i] || ![0, 1, 2, 3].includes(oi)) return;
  c.picks[i] = {oi, left:Math.max(0, c.end - Date.now())}; hsfx('tap');
  if (M.pl.every((p, k) => c.picks[k] || !olLive(p))) olReveal(); else { draw(); netSync(); }
}
function onlineTimeout(){ clockStop(); hsfx('buzz'); olReveal(); }
function olReveal(){
  if (!M || M.phase !== 'q') return; clockStop(); const c = M.cur, q = QBY[c.id]; let any = 0;
  M.pl.forEach((p, i) => {
    const k = c.picks[i], ok = k && k.oi === 0; p.q++; const x = p.cat[q.cat] = p.cat[q.cat] || [0, 0]; x[1]++; p.gain = 0;
    if (ok) { any++; p.ok++; x[0]++; p.run++; p.best = Math.max(p.best, p.run); if (c.max - k.left <= 3000) p.fast++; const t = pointsFor(q, c, p.run, k.left); p.gain = t.base + t.spd + t.st; p.score += p.gain; } else p.run = 0;
  });
  M.phase = 'reveal'; hsfx(any ? 'right' : 'wrong'); draw(); netSync();
  if (!M.cfg.host) olWait(6000, olGo);
}
function olGo(){ if (!M || M.phase !== 'reveal') return; clearTimeout(OL.h); M.c++; olNext(); }
function onlineEnd(silent){ clearTimeout(OL.h); clockStop(); if (!M) return; const top = Math.max(...M.pl.map(p => p.score)), win = ranked().filter(i => M.pl[i].score === top); if (!M.pl.some(p => p.q)) { M = null; NAV.s = 'online'; netSync(); return; } M.paused = false; if (silent) { M.win = win; recordMatch(M); M = null; netSync(); return; } done(win); netSync(); }
function olPause(on){ if (!M || M.phase === 'end') return; M.paused = on; if (on) { M.wasRun = !!(M.cur && M.cur.run); clockStop(); clearTimeout(OL.h); OL.left = Math.max(300, (OL.due || 0) - Date.now()); } else if (M.wasRun) clockStart(); else if (OL.fn) olWait(OL.left, OL.fn); netSync(); }
function olSwap(){ if (!M || M.phase !== 'q') return; P.bad = [...new Set((P.bad || []).concat(M.cur.id))]; savePrefs(); clockStop(); M.paused = false; toast('انشال السؤال'); olNext(); }
function olClose(){ clearTimeout(OL.h); if (OL.started) { OL.started = false; M = null; netMode('off'); } }
// الرجوع من شاشة الغرفة يسكّرها إذا هي اللي فتحتها
function olLeave(){ if (!OL.started) return false; if (!olKeys().length) { olClose(); return false; } ask('تسكّر الغرفة؟', 'اللاعبين المتصلين راح ينقطعون.', 'سكّرها', () => { olClose(); goHome(); }); return true; }

H.onlinePlay = () => {
  const m = MODES.online, c = M.cur, q = QBY[c.id], rev = M.phase === 'reveal', hi = olIdx('host'), mine = hi >= 0 ? c.picks[hi] : null, done = M.pl.filter((p, i) => c.picks[i]).length, live = M.pl.filter(olLive).length;
  const head = `<header class="mbar"><button type="button" class="hicon" data-h="pause" aria-label="إيقاف مؤقت والقائمة">${ic('pause')}</button><div class="pp"><small>أونلاين${NET.mode === 'online' ? ' · غرفة ' + ltr(NET.room) : ''}</small><b>سؤال ${ltr(M.c + 1)} من ${ltr(M.total)}</b><i class="pg"><i style="width:${Math.round(M.c / M.total * 100)}%"></i></i></div>${M.phase === 'count' ? '<span class="clk"></span>' : ringH()}</header>`;
  const live10 = `<aside class="lb"><h2>الترتيب المباشر</h2><ol class="ranks flat">${ranked().slice(0, 12).map((i, k) => { const p = M.pl[i]; return `<li style="--pc:${p.col}" class="${olLive(p) ? '' : 'gone'}"><span class="rk">${ltr(k + 1)}</span>${avatar(p.av)}<b>${esc(p.name)}</b>${rev && p.gain ? `<small class="ok">${ltr('+' + fmt(p.gain))}</small>` : !olLive(p) ? '<small>انقطع</small>' : M.phase === 'q' && c.picks[i] ? `<small class="ok">${ic('check')}</small>` : ''}<span class="sc" data-pi="${i}">${ltr(fmt(p.score))}</span></li>`; }).join('')}</ol></aside>`;
  if (M.phase === 'count') return `<div class="play ol" style="--mc:${m.c}">${head}<div class="olgrid"><section class="stagec"><h2>استعدوا!</h2><p>${esc(CAT_NAMES[q.cat] || '')} · ${LEVEL_NAMES[q.lvl]}</p><span class="cnt" aria-hidden="true"></span></section>${live10}</div></div>`;
  const cc = Object.assign({}, c, {pick:rev ? (mine ? mine.oi : null) : null, sel:mine ? mine.oi : null});
  return `<div class="play ol${rev ? ' rev' : ''}" style="--mc:${m.c}">${head}<div class="olgrid"><div>${qBlock(q, c, rev)}${optsBlock(q, cc, rev).replace(/data-h="opt"/g, hi < 0 || mine ? 'disabled' : 'data-h="opt"')}
    ${rev ? `<div class="vd ${hi < 0 ? 'info' : mine && mine.oi === 0 ? 'ok' : 'no'}" role="status"><span class="vh">${hi < 0 ? 'الجواب' : mine ? (mine.oi === 0 ? 'صح!' : 'غلط!') : 'ما جاوبت'}</span><span class="vg">${hi >= 0 && M.pl[hi].gain ? ltr('+' + fmt(M.pl[hi].gain)) : ''}</span><span class="vw">الجواب الصحيح: <b dir="auto">${esc(q.o[0])}</b></span>${q.note ? `<p class="vn">${esc(q.note)}</p>` : ''}</div>${M.cfg.host || M.c + 1 >= M.total ? hb('olGo', M.c + 1 >= M.total ? 'النتيجة' : 'السؤال الجاي', {c:'gold xl', i:'play'}) : `<div class="autob"><i></i></div>`}` : `<p class="lead mid">جاوب ${ltr(done)} من ${ltr(live)}</p>`}</div>${live10}</div></div>`;
};

/* ---------- شاشة الجوال ---------- */
const basePhoneView = phoneView, basePhoneAct = phoneAct, baseViewFor = viewFor, baseNetChanged = netChanged, basePaintClock = paintClock;
viewFor = function(key){ const v = baseViewFor(key); if (olOn()) { v.ffa = 1; v.scores = null; if (M && M.cur && M.cur.run && M.phase === 'q') v.left = Math.max(0, Math.round(M.cur.end - Date.now())); const i = olIdx(key); if (i >= 0) v.me2 = {s:M.pl[i].score, r:ranked().indexOf(i) + 1, n:M.pl.length}; } return v; };
phoneView = function(key){
  if (!olOn()) return basePhoneView(key);
  if (!M) return {k:'lobby2', vid:'lobby2', names:(OL.play ? [meProf() ? meProf().name : 'المضيف'] : []).concat(olKeys().map(pname))};
  let i = olIdx(key);
  if (i < 0 && M.phase !== 'end') { M.pl.push(olPlayer(key)); i = M.pl.length - 1; setTimeout(() => { if (M) render(); }, 0); }   // دخل بنص المباراة: يبدي من الصفر
  const c = M.cur, vid = `ol${M.id}.${M.c}`;
  if (M.phase === 'end') { const r = ranked(), k = r.indexOf(i); return {k:'info', vid:vid + 'end', label:'انتهت المباراة', big:k === 0 ? 'فزت!' : 'مركزك ' + (k + 1), tone:k === 0 ? 'ok' : '', text:`${M.pl[i] ? M.pl[i].ok : 0} صح من ${M.pl[i] ? M.pl[i].q : 0}`, rank:r.slice(0, 10).map(x => ({n:M.pl[x].name, s:M.pl[x].score, me:x === i}))}; }
  if (M.paused) return {k:'wait', vid:vid + 'p' + M.phase, title:'المضيف وقّف المباراة', text:'لحظات وترجع'};
  if (M.phase === 'count') return {k:'wait', vid:vid + 'c', title:'استعد!', text:`سؤال ${M.c + 1} من ${M.total}`};
  const q = QBY[c.id], mine = c.picks[i], rev = M.phase === 'reveal', n = clueCount(q, c);
  return {k:'choice', vid:vid + '.' + c.id, prompt:q.q, clues:q.clues ? q.clues.slice(0, rev ? 9 : n) : null, opts:c.ord.map(oi => q.o[oi]), mine:mine ? c.ord.indexOf(mine.oi) : null, right:rev ? c.ord.indexOf(0) : null,
    head:`سؤال ${M.c + 1} من ${M.total} · ${CAT_NAMES[q.cat] || ''}`, note:rev ? (mine ? (mine.oi === 0 ? `صح! +${M.pl[i].gain}` : 'غلط') : 'ما جاوبت') : '', tone:rev ? (mine && mine.oi === 0 ? 'ok' : 'no') : ''};
};
phoneAct = function(key, d){
  if (!olOn()) return basePhoneAct(key, d);
  if (!M || d.t !== 'choice' || M.phase !== 'q' || d.vid !== `ol${M.id}.${M.c}.${M.cur.id}`) return;
  const oi = M.cur.ord[+d.v]; if (oi != null) olPick(olIdx(key), oi);
};
netChanged = function(){
  if (!olOn()) return baseNetChanged();
  // لاعب انقطع والباقين كلهم مجاوبين: ما ننتظره
  if (M && M.phase === 'q' && M.pl.some((p, i) => M.cur.picks[i]) && M.pl.every((p, i) => M.cur.picks[i] || !olLive(p))) { olReveal(); return; }
  if (!SHT || SHT.k === 'pause') draw(); netSync();
};
let olClue = 0;
paintClock = function(){ basePaintClock(); if (M && M.mode === 'online' && M.phase === 'q') { const n = clueCount(QBY[M.cur.id], M.cur); if (n !== olClue) { olClue = n; netSync(); } } };
Object.assign(H.act, {
  olOpen(){ OL.started = true; hsfx('nav'); netMode('online'); }, olMode(v){ OL.started = v === 'online'; netMode(v); }, olFresh(){ ask('رمز جديد؟', 'اللاعبين المتصلين لازم يدخلون من جديد.', 'سوّي رمز', () => { OL.started = true; netMode('online', true); }, false); },
  olPlay(){ OL.play = !OL.play; hsfx('tap'); draw(); netSync(); }, olStart(){ olStart(); }, olGo(){ olGo(); }, olAgain(){ M = null; NAV.s = 'online'; draw(); netSync(); scrollTo(0, 0); },
  olKick(k){ for (const id in NET.conn) if (NET.conn[id] === k) { netSend(id, {t:'kick'}); NET.conn[id] = null; NET.last[id] = null; } delete PL[k]; savePL(); draw(); netSync(); },
});
const baseOpt = H.act.opt; H.act.opt = v => { if (M && M.mode === 'online') olPick(olIdx('host'), +v); else baseOpt(v); };
