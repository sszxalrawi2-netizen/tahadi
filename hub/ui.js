/* =====================================================================
   الواجهة الجديدة: الرئيسية، الأطوار، التجهيز، اللعب، النتائج، اللاعبين،
   المتصدرين، الإحصائيات والإعدادات.
   ترسم داخل نفس #app: إذا اللاعب بالرئيسية نرسم شاشات hub، وإذا بسهرة الفقرات ترسم اللعبة الأصلية
   ===================================================================== */
const NAV = {s:'home', a:null, st:[]};       // الشاشة الحالية، وطريق الرجوع
let SHT = null, hKey = '', hForce = false, fxSeen = {};
const nf = n => ltr(fmt(Math.round(n || 0)));
const H = {scr:{}, act:{}, sheet:{}};         // كل ملف يسجل شاشاته وأزراره هنا
const draw = () => { hForce = true; try { render(); } finally { hForce = false; } };
function goTo(s, a, keep){ if (!keep) NAV.st.push([NAV.s, NAV.a]); if (NAV.st.length > 30) NAV.st.shift(); NAV.s = s; NAV.a = a == null ? null : a; SHT = null; hsfx('nav'); draw(); scrollTo(0, 0); }
function goBack(){ const p = NAV.st.pop() || ['home', null]; NAV.s = p[0]; NAV.a = p[1]; SHT = null; hsfx('back'); draw(); scrollTo(0, 0); }
function goHome(){ NAV.st = []; NAV.s = 'home'; NAV.a = null; SHT = null; draw(); scrollTo(0, 0); }
const sheet = (k, a) => { SHT = k ? {k, a} : null; draw(); };
const hb = (act, label, {v = '', c = '', i = '', d = false, x = ''} = {}) => `<button type="button" class="hbtn ${c}" data-h="${act}" data-v="${esc(v)}"${d ? ' disabled' : ''} ${x}>${i ? ic(i) : ''}<span>${label}</span></button>`;
const topbar = (t, right = '') => `<header class="htop"><button type="button" class="hicon" data-h="back" aria-label="رجوع">${ic('back')}</button><h1>${t}</h1>${right || '<span class="hicon ghost"></span>'}</header>`;
const sw2 = (act, on, t, d = '', v = '') => `<button type="button" class="hsw" role="switch" aria-checked="${!!on}" data-h="${act}" data-v="${esc(v)}"><span class="tx"><b>${t}</b>${d ? `<small>${d}</small>` : ''}</span><i></i></button>`;
const segH = (act, vals, now) => `<div class="hseg">${vals.map(([v, n]) => `<button type="button" data-h="${act}" data-v="${esc(v)}" aria-pressed="${String(now) === String(v)}">${n}</button>`).join('')}</div>`;
const shield = (col, name) => `<svg class="av" viewBox="0 0 64 64" aria-hidden="true"><path d="M32 3 58 12v20c0 15-11 24-26 29C17 56 6 47 6 32V12z" fill="${col}"/><path d="M32 3 58 12v20c0 15-11 24-26 29z" fill="rgba(7,11,24,.18)"/><text x="32" y="43" text-anchor="middle" font-size="30" fill="#070b18" font-family="Lalezar,Tahoma">${esc(Array.from(String(name).replace(/^ال/, ''))[0] || '؟')}</text></svg>`;
const face = p => p.team ? shield(p.col, p.name) : avatar(p.av);
const ago = d => { const m = Math.round((Date.now() - d) / 6e4); return m < 2 ? 'هسه' : m < 60 ? `قبل ${m} دقيقة` : m < 1440 ? `قبل ${Math.round(m / 60)} ساعة` : m < 43200 ? `قبل ${Math.round(m / 1440)} يوم` : dayText(d); };
const dur = ms => { const s = Math.round(ms / 1000); return s < 60 ? `${s} ثانية` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')} دقيقة`; };
const achIc = (a, on = true) => `<span class="badge${on ? '' : ' off'}" style="--c:${a.c}">${ic(on ? a.i : 'lock')}</span>`;

/* ===================== الرئيسية ===================== */
const LOGO = `<div class="logo" role="img" aria-label="تحدي الخميس"><span class="l1">تحدي</span><span class="slash"></span><span class="l2">الخميس</span></div>`;
H.scr.home = () => {
  const me = meProf(), lv = me ? lvlOf(me.s.pts) : null, saved = mLoad(), showOn = S && S.phase !== 'end';
  const hi = Math.max(0, ...Object.values(RECS).map(r => r.score));
  const ach = PROF.flatMap(p => Object.entries(p.ach).map(([id, d]) => ({p, a:ACH.find(x => x.id === id), d}))).filter(x => x.a).sort((a, b) => b.d - a.d).slice(0, 4);
  const nav = [['cats', 'الفئات', 'grid'], ['board', 'المتصدرين', 'cup'], ['profiles', 'اللاعبين', 'user'], ['stats', 'الإحصائيات', 'chart'], ['hist', 'المباريات', 'clock'], ['settings', 'الإعدادات', 'gear']];
  return `<div class="home">
    <header class="hbar">
      <button type="button" class="mechip" data-h="${me ? 'go' : 'addProf'}" data-v="${me ? 'profile:' + me.id : ''}">${me ? avatar(me.av) + `<span><b>${esc(me.name)}</b><small>المستوى ${ltr(lv.l)}</small><i class="xp"><i style="width:${Math.round(lv.p * 100)}%"></i></i></span>` : `<span class="hicon">${ic('plus')}</span><span><b>سوّي ملفك</b><small>حتى تنحسب نقاطك</small></span>`}</button>
      <button type="button" class="hicon" data-h="mute" aria-label="${P.sound ? 'كتم الصوت' : 'تشغيل الصوت'}">${ic(P.sound ? 'sound' : 'mute')}</button>
    </header>
    <section class="hero2">
      <div class="beams" aria-hidden="true"><i></i><i></i><i></i></div>
      ${LOGO}
      <p class="tag">${nf(Q.length)} سؤال. منو يصعد على المسرح؟</p>
      <div class="cta">
        ${hb('go', 'سهرة الفقرات', {v:'show', c:'gold xl', i:'stage'})}
        ${hb('go', 'لعبة سريعة', {v:'modes', c:'line xl', i:'bolt'})}
      </div>
    </section>
    ${saved || showOn ? `<section class="resumes">
      ${saved ? `<div class="rcard" style="--mc:${MODES[saved.mode].c}"><span class="tx"><b>${MODES[saved.mode].n}</b><small>${saved.pl.map(p => `${esc(p.name)} ${ltr(p.score)}`).join(' · ')}</small></span>${hb('mResume', 'كمّل', {c:'sm solid'})}${hb('mDrop', '', {c:'sm ico', i:'x', x:'aria-label="حذف المباراة المحفوظة"'})}</div>` : ''}
      ${showOn ? `<div class="rcard" style="--mc:#ffc23c"><span class="tx"><b>سهرة الفقرات</b><small>${S.teams.map(t => `${esc(t.name)} ${ltr(t.score)}`).join(' · ')}</small></span><button type="button" class="hbtn sm solid" data-act="resume"><span>كمّل</span></button><button type="button" class="hbtn sm ico" data-act="discard" aria-label="حذف السهرة المحفوظة">${ic('x')}</button></div>` : ''}
    </section>` : ''}
    <p class="lead mid">${ltr(ROUNDS.filter(r => !(P.deleted || []).includes(r.id)).length)} فقرة ويه مضيف: من أنا، القنبلة، ارسمها، المافيا، الخزنة وغيرها.</p>
    <section><div class="sech"><h2>ألعاب سريعة</h2><button type="button" class="hlink" data-h="go" data-v="modes">كل الأطوار</button></div>
      <div class="mrow">${['duo', 'teams', 'online', 'speed', 'survival', 'sudden'].map(modeTile).join('')}</div></section>
    <nav class="dock" aria-label="القائمة">${nav.map(([s, n, i]) => `<button type="button" data-h="go" data-v="${s}">${ic(i)}<span>${n}</span></button>`).join('')}</nav>
    <section class="facts">
      <div><b data-n="${Q.length}">${nf(Q.length)}</b><small>سؤال ومادة</small></div>
      <div><b>${nf(Object.keys(MODES).length + 1)}</b><small>أطوار لعب</small></div>
      <div><b>${nf(hi)}</b><small>أعلى نتيجة</small></div>
      <div><b>${nf(hist().length)}</b><small>مباراة ملعوبة</small></div>
    </section>
    <section><div class="sech"><h2>آخر الإنجازات</h2></div>
      ${ach.length ? `<div class="achrow">${ach.map(x => `<div class="achc">${achIc(x.a)}<span class="tx"><b>${x.a.n}</b><small>${esc(x.p.name)} · ${ago(x.d)}</small></span></div>`).join('')}</div>` : '<p class="empty">بعد ماكو إنجازات. تنفتح من الألعاب السريعة إذا عندك ملف لاعب.</p>'}
    </section>
    <footer class="hfoot">${verLabel()}</footer>
  </div>`;
};
const modeTile = k => { const m = MODES[k]; return `<button type="button" class="mtile" style="--mc:${m.c}" data-h="go" data-v="${k === 'online' ? 'online' : 'setup:' + k}"><span class="mi">${ic(m.i)}</span><b>${m.n}</b><small>${m.d}</small></button>`; };
H.scr.modes = () => `<div class="page">${topbar('أطوار اللعب')}<div class="mogrid">${Object.keys(MODES).map(modeTile).join('')}
  <button type="button" class="mtile wide" style="--mc:#ffc23c" data-h="go" data-v="show"><span class="mi">${ic('stage')}</span><b>سهرة الفقرات</b><small>${ltr(ROUNDS.length)} فقرة لفريقين أو ثلاثة، ويه مضيف وبكرة فقرات ورهان ختام، ومن الجوالات إذا تريدون</small></button></div></div>`;
H.scr.multi = () => `<div class="page">${topbar('العب ويه الجماعة')}<div class="mogrid two">${['duo', 'teams', 'online', 'sudden'].map(modeTile).join('')}
  <button type="button" class="mtile wide" style="--mc:#ffc23c" data-h="go" data-v="show"><span class="mi">${ic('stage')}</span><b>سهرة الفقرات</b><small>ليلة كاملة ويه مضيف، فريقين أو ثلاثة</small></button></div>
  <div class="joinrow"><span class="tx"><b>عندك رمز غرفة؟</b><small>ادخل لمباراة مفتوحة على جهاز ثاني</small></span><input id="jcode" class="hin codein" inputmode="numeric" maxlength="7" placeholder="000 000" dir="ltr" autocomplete="off" aria-label="رمز الغرفة">${hb('joinRoom', 'ادخل', {c:'solid'})}</div></div>`;

/* ===================== الفئات ===================== */
H.scr.cats = () => {
  const C = hubCats(), seen = new Set(store.get(SEEN) || []), sn = {}; for (const q of Q) if (seen.has(q.id)) sn[q.cat] = (sn[q.cat] || 0) + 1;
  const rest = {}; for (const q of Q) if (!C[q.cat]) rest[q.cat] = (rest[q.cat] || 0) + 1;
  return `<div class="page">${topbar('الفئات')}<p class="lead">اضغط على فئة حتى تلعبها وحدها.</p>
    <div class="cgrid">${Object.keys(C).sort((a, b) => C[b].n - C[a].n).map(c => `<button type="button" class="ccard" data-h="playCat" data-v="${c}">${catIcon(c)}<b>${esc(CAT_NAMES[c] || c)}</b><small>${nf(C[c].n)} سؤال</small><span class="lv3">${[1, 2, 3].map(l => `<i style="flex:${C[c].l[l] || .001};--l:${l}"></i>`).join('')}</span><small class="mut">طلع منها ${nf(sn[c] || 0)}</small></button>`).join('')}</div>
    <p class="lvkey"><i style="--l:1"></i>سهل <i style="--l:2"></i>متوسط <i style="--l:3"></i>صعب</p>
    <div class="sech"><h2>فئات سهرة الفقرات</h2></div><p class="lead">هاي إلها لعبتها الخاصة (رسم، وصف، جوالات)، فتنلعب من السهرة بس.</p>
    <div class="chips">${Object.keys(rest).sort((a, b) => rest[b] - rest[a]).map(c => `<span class="hchip">${esc(CAT_NAMES[c] || c)} <b>${nf(rest[c])}</b></span>`).join('')}</div>
    ${hb('go', 'افتح سهرة الفقرات', {v:'show', c:'line', i:'stage'})}</div>`;
};

/* ===================== تجهيز المباراة ===================== */
// SU = اللاعبين المختارين لكل طور، تنحفظ للمرة الجاية
const SU = HP.su = HP.su || {};
function suOf(m){
  const d = MODES[m]; let s = SU[m];
  if (!s) { const me = meProf(); s = SU[m] = d.team ? {t:[0, 1].map(i => ({name:TNAMES[i], mem:''}))} : {p:Array.from({length:d.min}, (_, i) => i === 0 && me ? {pid:me.id} : {name:i ? 'ضيف ' + (i + 1) : 'ضيف', av:i + 2})}; }
  if (s.p) s.p = s.p.filter(x => !x.pid || prof(x.pid)); while (s.p && s.p.length < d.min) s.p.push({name:'ضيف ' + (s.p.length + 1), av:s.p.length + 2});
  return s;
}
const slotP = x => x.pid ? prof(x.pid) : x;
const memNames = t => String(t || '').split(/[،,\n]/).map(s => s.trim().slice(0, 16)).filter(Boolean).slice(0, 10);
H.scr.setup = mode => {
  const m = MODES[mode], cfg = cfgOf(mode), s = m.online ? null : suOf(mode), nc = cfg.cats.length, C = NAV.cc || (NAV.cc = hubCats());
  const cnt = m.team ? s.t.length : s ? s.p.length : 0, avail = Object.keys(C).filter(c => !nc || cfg.cats.includes(c)).reduce((n, c) => n + cfg.lvl.reduce((a, l) => a + C[c].l[l], 0), 0);
  const total = m.endless ? 0 : cfg.per * cfg.rounds * (m.online ? 1 : cnt);
  return `<div class="page setup" style="--mc:${m.c}">${topbar(m.n)}
    <div class="shead"><span class="mi">${ic(m.i)}</span><p>${m.d}</p></div>
    <div class="scols"><div>
    ${m.team ? `<section class="box"><h2>الفرق</h2>${s.t.map((t, i) => `<div class="trow2" style="--pc:${MCOL[i]}">${shield(MCOL[i], t.name)}<div class="tf"><input class="hin" data-hin="tn" data-i="${i}" maxlength="14" value="${esc(t.name)}" aria-label="اسم الفريق ${i + 1}" autocomplete="off"><input class="hin s" data-hin="tm" data-i="${i}" maxlength="150" value="${esc(t.mem)}" placeholder="اللاعبين: علي، زينب، حسن" aria-label="لاعبين الفريق ${i + 1}" autocomplete="off"></div>${s.t.length > 2 ? `<button type="button" class="hicon sm" data-h="tDel" data-v="${i}" aria-label="حذف الفريق">${ic('x')}</button>` : ''}</div>`).join('')}
      ${s.t.length < m.max ? hb('tAdd', 'زيد فريق', {c:'line sm', i:'plus'}) : ''}<p class="hint">اكتب الأسماء مفصولة بفاصلة، والأدوار تتوزع بينهم. إذا الاسم مطابق لملف لاعب، تنحسب إله إحصائياته.</p></section>`
      : `<section class="box"><h2>${m.max > 1 ? 'اللاعبين' : 'اللاعب'}</h2><div class="slots">${s.p.map((x, i) => { const p = slotP(x); return `<div class="slot" style="--pc:${MCOL[i]}"><button type="button" class="sl" data-h="pick" data-v="${i}">${avatar(p.av)}<b>${esc(p.name)}</b><small>${x.pid ? 'المستوى ' + ltr(lvlOf(p.s.pts).l) : 'ضيف، بلا إحصائيات'}</small></button>${s.p.length > m.min ? `<button type="button" class="hicon sm" data-h="pDel" data-v="${i}" aria-label="حذف">${ic('x')}</button>` : ''}</div>`; }).join('')}
      ${s.p.length < m.max ? `<button type="button" class="slot add" data-h="pAdd">${ic('plus')}<b>زيد لاعب</b></button>` : ''}</div></section>`}
    <section class="box"><h2>الأسئلة</h2>
      ${m.lock ? '<p class="hint">هذا الطور أسئلته كلها صعبة.</p>' : `<div class="fld"><span>المستوى</span><div class="hseg">${[[1, 'سهل'], [2, 'متوسط'], [3, 'صعب']].map(([v, n]) => `<button type="button" data-h="cLvl" data-v="${v}" aria-pressed="${cfg.lvl.includes(v)}">${n}</button>`).join('')}</div></div>`}
      <div class="fld"><span>الفئات</span><button type="button" class="hsel" data-h="cCats"><b>${nc ? `${ltr(nc)} ${nc === 1 ? 'فئة' : 'فئات'}: ${cfg.cats.slice(0, 3).map(c => esc(CAT_NAMES[c] || c)).join('، ')}${nc > 3 ? '…' : ''}` : 'كل الفئات'}</b>${ic('back', 'flip')}</button></div>
      <p class="hint">${nf(avail)} سؤال متوفر بهذا الاختيار.</p></section></div>
    <div><section class="box"><h2>القوانين</h2>
      ${m.team ? `<div class="fld"><span>عدد الجولات</span>${segH('cSet:rounds', [1, 2, 3, 4, 5].map(v => [v, v]), cfg.rounds)}</div>` : ''}
      ${m.endless ? '' : `<div class="fld"><span>${m.team ? 'أسئلة كل فريق بالجولة' : m.max > 1 && !m.online ? 'أسئلة كل لاعب' : 'عدد الأسئلة'}</span>${segH('cSet:per', (m.team ? [2, 3, 4, 5] : [5, 8, 10, 15, 20, 30]).map(v => [v, v]), cfg.per)}</div>`}
      <div class="fld"><span>وقت السؤال (ثانية)</span>${segH('cSet:time', (mode === 'speed' ? [5, 7, 10] : [10, 14, 20, 30, 45]).map(v => [v, v]), cfg.time)}</div>
      ${mode === 'survival' ? `<div class="fld"><span>عدد الأرواح</span>${segH('cSet:lives', [1, 2, 3, 5].map(v => [v, v]), cfg.lives)}</div>` : ''}
      ${m.online ? '' : `<div class="fld"><span>وسائل المساعدة، كم مرة لكل ${m.team ? 'فريق' : 'لاعب'}</span>${segH('cSet:pu', [[0, 'بلا'], [1, 1], [2, 2], [3, 3]], cfg.pu)}${cfg.pu ? `<div class="pgrid">${Object.entries(PWS).map(([k, p]) => `<button type="button" class="pchk" data-h="cPu" data-v="${k}" aria-pressed="${!!cfg.puOn[k]}"><b dir="ltr">${p.g}</b><span>${p.n}<small>${p.d}</small></span></button>`).join('')}</div>` : ''}</div>`}
      ${m.endless || m.online ? '' : `<div class="fld"><span>التحديات الخاصة</span>${segH('cSet:ev', [[0, 'بلا'], [1, 'قليلة'], [2, 'متوسطة'], [3, 'هواية']], cfg.ev)}${cfg.ev ? `<div class="pgrid">${Object.entries(EVS).filter(([k]) => k !== 'tie' && (k !== 'comeback' || m.max > 1)).map(([k, e]) => `<button type="button" class="pchk" style="--c:${e.c}" data-h="cEv" data-v="${k}" aria-pressed="${!!cfg.evOn[k]}">${ic(e.i)}<span>${e.n}<small>${e.d}</small></span></button>`).join('')}</div>` : ''}</div>`}
      ${sw2('cTog', cfg.bonus, 'مكافأة السرعة', 'كل ما تجاوب أسرع تاخذ نقاط أكثر', 'bonus')}
      ${sw2('cTog', cfg.streak, 'مكافأة السلسلة', '3 صح ورا بعض +50، وخمسة +100، وعشرة +200', 'streak')}
      ${m.endless || m.online ? '' : sw2('cTog', cfg.penalty, 'الغلط ينقص نقاط', 'ينقص نص نقاط السؤال، وما ينزل تحت الصفر', 'penalty')}
      ${m.online || m.auto ? '' : sw2('cTog', cfg.host, 'وضع المضيف', 'المضيف يمسك الجهاز: يختار جواب اللاعب ويكشف النتيجة وقت ما يريد', 'host')}
      ${hb('cReset', 'رجّع القوانين الأصلية', {c:'link'})}
    </section></div></div>
    <div class="gobar"><span class="tx"><b>${m.endless ? 'لحد ما تخلص الأرواح' : `${ltr(total)} سؤال`}</b><small>${m.endless ? 'الصعوبة تزيد كل ما تتقدم' : 'نحو ' + ltr(Math.max(1, Math.round(total * (cfg.time * .6 + 6) / 60))) + ' دقيقة'}</small></span>${hb(m.online ? 'olStart' : 'start', 'ابدأ المباراة', {v:mode, c:'gold xl', i:'play'})}</div></div>`;
};
H.sheet.cats = mode => {
  const cfg = cfgOf(mode), C = NAV.cc || hubCats(), ks = Object.keys(C).sort((a, b) => C[b].n - C[a].n), text = MODES[mode].online;
  return `<h2>الفئات</h2><p class="lead">بلا اختيار يعني كل الفئات.${text ? ' الأونلاين يستعمل الأسئلة المكتوبة بس، بلا صور.' : ''}</p><div class="cpick">${ks.map(c => `<button type="button" class="hchip pick" data-h="cCat" data-v="${c}" aria-pressed="${cfg.cats.includes(c)}">${esc(CAT_NAMES[c] || c)} <small>${nf(C[c].n)}</small></button>`).join('')}</div>
    <div class="joinrow"><span class="tx"><b>تدوّر على القنبلة أو ارسمها أو المافيا؟</b><small>هاي فقرات بسهرة الفقرات، مو فئات أسئلة.</small></span>${hb('go', 'روح للسهرة', {v:'show', c:'line sm'})}</div>
    <div class="shbtns">${hb('cCatAll', 'كل الفئات', {c:'line'})}${hb('sheetX', 'تم', {c:'solid'})}</div>`;
};
H.sheet.pick = i => { const s = suOf(NAV.a), taken = s.p.map(x => x.pid); return `<h2>اختار لاعب</h2><div class="plist2">${PROF.map(p => `<button type="button" class="prow" data-h="pSel" data-v="${p.id}" ${taken.includes(p.id) && s.p[i].pid !== p.id ? 'disabled' : ''}>${avatar(p.av)}<span class="tx"><b>${esc(p.name)}</b><small>${nf(p.s.pts)} نقطة</small></span></button>`).join('')}
    <button type="button" class="prow" data-h="pSel" data-v="">${avatar(i + 2)}<span class="tx"><b>ضيف</b><small>بلا ملف ولا إحصائيات</small></span></button></div><div class="shbtns">${hb('addProf', 'ملف جديد', {c:'line', i:'plus'})}${hb('sheetX', 'إلغاء', {c:'link'})}</div>`; };
H.sheet.prof = a => { const p = a && a.id ? prof(a.id) : null; if (a.av == null) a.av = p ? p.av : PROF.length % 12; return `<h2>${p ? 'تعديل الملف' : 'ملف لاعب جديد'}</h2><label class="fld"><span>الاسم</span><input class="hin" id="pfname" maxlength="16" value="${esc(a.name != null ? a.name : p ? p.name : '')}" autocomplete="off" placeholder="اكتب الاسم"></label>
    <div class="fld"><span>الشخصية</span><div class="avgrid">${AV_N.map((n, i) => `<button type="button" data-h="avSel" data-v="${i}" aria-pressed="${a.av === i}" aria-label="${n}">${avatar(i)}<small>${n}</small></button>`).join('')}</div></div><p class="err" id="pferr"></p><div class="shbtns">${hb('profSave', 'احفظ', {c:'gold'})}${hb('sheetX', 'إلغاء', {c:'link'})}</div>`; };
H.sheet.ask = a => `<h2>${a.t}</h2><p class="lead">${a.d || ''}</p><div class="shbtns">${hb('askYes', a.y || 'نعم', {c:a.danger ? 'red' : 'gold'})}${hb('sheetX', 'إلغاء', {c:'line'})}</div>`;
const ask = (t, d, y, fn, danger = true) => sheet('ask', {t, d, y, fn, danger});

/* ===================== شاشة اللعب ===================== */
function compStrip(){
  const m = MODES[M.mode], top = Math.max(...M.pl.map(p => p.score)), n = M.pl.length;
  return `<div class="comp n${Math.min(n, 6)}">${M.pl.map((p, i) => `<div class="cp${i === M.t && M.phase !== 'round' ? ' on' : ''}${p.out ? ' out' : ''}" style="--pc:${p.col}">${face(p)}<span class="tx"><b>${esc(p.name)}</b>${m.endless ? `<span class="hearts" aria-label="${p.lives} أرواح">${p.out ? 'طلع' : Array.from({length:M.cfg.lives}, (_, k) => `<i class="${k < p.lives ? 'f' : ''}">${ic('heart')}</i>`).join('')}</span>` : p.run >= 3 ? `<small class="run">${ic('fire')} ${ltr(p.run)} ورا بعض</small>` : n > 1 && p.score === top && top > 0 ? '<small>بالصدارة</small>' : ''}</span><b class="sc" data-pi="${i}">${ltr(fmt(p.score))}</b></div>`).join('')}</div>`;
}
const ringH = () => `<div class="clk" id="hclk" role="timer"><svg viewBox="0 0 64 64" aria-hidden="true"><circle class="a" cx="32" cy="32" r="27"/><circle class="b" cx="32" cy="32" r="27" pathLength="100"/></svg><b></b></div>`;
function paintClock(){
  const el = document.getElementById('hclk'), c = M && M.cur; if (!el || !c) return;
  const s = Math.ceil(c.left / 1000), f = Math.max(0, Math.min(1, c.left / c.max)); el.querySelector('b').textContent = s; el.querySelector('.b').style.strokeDashoffset = 100 - f * 100; el.classList.toggle('low', s <= 5 && M.phase === 'q');
  const cl = document.getElementById('hclues'); if (cl) { const q = QBY[c.id], n = clueCount(q, c); if (+cl.dataset.n !== n) { cl.dataset.n = n; cl.innerHTML = mediaIn(q, c, n); hsfx('tap'); } }
}
function mediaIn(q, c, n){
  if (q.zoom) return zoomBox(q, {stage:M.phase === 'reveal' ? 'done' : 'answer', clueN:n});
  return `<ol class="clues2">${q.clues.slice(0, n).map((t, i) => `<li${i === n - 1 && n > 1 ? ' class="new"' : ''}>${esc(t)}</li>`).join('')}</ol>`;
}
function qBlock(q, c, rev){
  const n = clueCount(q, c), e = c.ev, pt = pointsFor(q, c, 0, 0).base;
  return `<article class="qbox${q.fig || q.flag || q.zoom ? ' media' : ''}">
    <div class="qtags"><span class="hchip">${esc(CAT_NAMES[q.cat] || q.cat)}${q.topic ? ' · ' + esc(q.topic) : ''}</span><span class="hchip l${q.lvl}">${LEVEL_NAMES[q.lvl]}</span>${M.tie ? '' : `<span class="hchip gold">${nf(pt)} نقطة</span>`}${e ? `<span class="hchip ev" style="--c:${EVS[e.k].c}">${ic(EVS[e.k].i)}${e.r ? MYST[e.r].n : EVS[e.k].n}</span>` : ''}</div>
    <p class="qtx${q.q.length > 90 ? ' long' : ''}" dir="auto">${esc(q.q)}</p>
    ${q.fig ? `<div class="qfig${q.cat === 'geomap' ? ' map' : ''}">${q.fig}</div>` : ''}${q.flag ? `<div class="qflag">${flagSvg(q.flag)}</div>` : ''}
    ${n ? `<div id="hclues" data-n="${n}">${mediaIn(q, c, n)}</div>` : ''}</article>`;
}
function optsBlock(q, c, rev){
  if (!c.open && !rev) return `<div class="wait4"><span>الخيارات تطلع بعد لحظات…</span></div>`;
  return `<div class="ans2${q.o.some(o => String(o).length > 34) ? ' long' : ''}">${c.ord.map((oi, k) => {
    let s = ''; if (rev) s = oi === 0 ? 'right' : oi === c.pick || oi === c.first ? 'wrong' : 'dim'; else if (oi === c.first) s = 'wrong'; else if (c.gone.includes(oi)) s = 'gone'; else if (c.sel === oi) s = 'sel';
    return `<button type="button" class="op2 ${s}" style="--oc:var(--o${k});--k:${k}" data-h="opt" data-v="${oi}" ${rev || c.gone.includes(oi) ? 'disabled' : ''}><span class="lt">${s === 'right' ? ic('check') : s === 'wrong' ? ic('x') : LETTERS[k]}</span>${q.swatch ? `<span class="mini">${miniFlag(q.swatch[oi], q.dir)}</span>` : ''}<span class="ot" dir="auto">${esc(q.o[oi])}</span></button>`; }).join('')}</div>`;
}
function verdict(q, c){
  const p = cur(), ok = c.res === 'ok', pt = c.parts, e = c.ev, m = MODES[M.mode];
  const why = ok ? (M.tie ? 'باقي بالمنافسة' : [`${ltr(fmt(pt.base))} للجواب`, pt.spd ? `${ltr('+' + fmt(pt.spd))} سرعة` : '', pt.st ? `${ltr('+' + pt.st)} سلسلة` : '', pt.ev ? `${ltr('+' + fmt(pt.ev))} ${c.from ? 'من ' + esc(c.from) : EVS[e.k].n}` : ''].filter(Boolean).join(' · ')) : `الجواب الصحيح: <b dir="auto">${esc(q.o[0])}</b>`;
  return `<div class="vd ${ok ? 'ok' : 'no'}" role="status"><span class="vh">${ok ? shuffle(['صح!', 'ممتاز!', 'عاشت إيدك!', 'بطل!'])[0] : c.res === 'late' ? 'خلص الوقت!' : m.endless ? 'غلط! راحت روح' : 'غلط!'}</span><span class="vg">${c.gain ? ltr((c.gain > 0 ? '+' : '−') + fmt(Math.abs(c.gain))) : ''}</span><span class="vw">${why}</span>${q.note ? `<p class="vn">${esc(q.note)}</p>` : ''}</div>`;
}
H.play = () => {
  const m = MODES[M.mode], c = M.cur, q = c && QBY[c.id], rev = M.phase === 'reveal';
  if (M.phase === 'end') return H.result();
  if (M.mode === 'online') return H.onlinePlay();
  const prog = m.endless ? `<b>السؤال ${ltr(M.c + 1)}</b>` : `<b>${M.tie ? 'سؤال حاسم' : `سؤال ${ltr(Math.min(M.c + 1, M.total))} من ${ltr(M.total)}`}</b><i class="pg"><i style="width:${Math.round(M.c / M.total * 100)}%"></i></i>`;
  const head = `<header class="mbar"><button type="button" class="hicon" data-h="pause" aria-label="إيقاف مؤقت والقائمة">${ic('pause')}</button><div class="pp"><small>${m.n}${M.cfg.rounds > 1 && !M.tie ? ` · الجولة ${ltr(Math.min(M.cfg.rounds, Math.floor(M.c / M.cfg.per) + (M.phase === 'round' ? 0 : 1)))}` : ''}</small>${prog}</div>${M.phase === 'q' || M.phase === 'watch' || rev ? ringH() : '<span class="clk"></span>'}</header>`;
  if (M.phase === 'round') return `<div class="play" style="--mc:${m.c}">${head}<section class="stagec"><h2>نهاية الجولة ${ltr(M.c / M.cfg.per)}</h2>${rankBars()}${hb('roundNext', 'الجولة الجاية', {c:'gold xl', i:'play'})}</section></div>`;
  if (M.phase === 'turn') {
    const p = cur(), mem = curMem(), e = c.ev, ev = e && EVS[e.k];
    return `<div class="play turn" style="--mc:${ev ? ev.c : p.col};--pc:${p.col}">${head}${M.pl.length > 1 ? compStrip() : ''}<section class="stagec">
      ${M.note ? `<p class="note2">${M.note}</p>` : ''}
      ${ev ? `<div class="evb"><span class="evi">${ic(ev.i)}</span><h2>${e.r ? MYST[e.r].n : ev.n}</h2><p>${e.r ? MYST[e.r].d : ev.d}</p></div>` : ''}
      ${M.pl.length > 1 || !ev ? `<div class="who2">${face(p)}<div><small>الدور على</small><h2>${esc(p.name)}</h2>${mem ? `<p>يجاوب: <b>${esc(mem.name)}</b></p>` : ''}</div></div>` : ''}
      ${hb('ready', M.back ? 'كمّل السؤال' : 'جاهز، طلّع السؤال', {c:'gold xl', i:'play'})}</section></div>`;
  }
  if (M.phase === 'watch') return `<div class="play" style="--mc:${m.c}">${head}<section class="stagec"><p class="note2">ركّز زين، السؤال جاي</p><div class="watch">${sceneHtml(q.scene, true)}</div></section></div>`;
  const mem = curMem(), pus = Object.keys(PWS).filter(k => M.cfg.pu && M.cfg.puOn[k]);
  return `<div class="play${rev ? ' rev' : ''}" style="--mc:${m.c};--pc:${cur().col}">${head}${compStrip()}
    ${mem ? `<p class="memline">يجاوب: <b>${esc(mem.name)}</b></p>` : ''}
    <div class="qarea">${qBlock(q, c, rev)}<div class="aside">${optsBlock(q, c, rev)}
      ${rev ? verdict(q, c) + (m.auto && !M.cfg.host ? '' : hb('next', M.pl.length > 1 || !(m.endless && cur().lives <= 0) ? 'التالي' : 'النتيجة', {c:'gold xl', i:'play'}))
        : `${M.cfg.host ? hb('reveal', c.sel == null ? 'اختار جواب اللاعب أول' : 'اكشف الجواب', {c:'gold xl', d:c.sel == null}) : ''}${pus.length && !M.tie ? `<div class="pus" role="group" aria-label="وسائل المساعدة">${pus.map(k => `<button type="button" class="pu" data-h="pu" data-v="${k}" ${puCan(k) ? '' : 'disabled'} title="${PWS[k].d}"><b dir="ltr">${PWS[k].g}</b><small>${PWS[k].n}</small><i>${ltr(cur().pu[k])}</i></button>`).join('')}</div>` : ''}`}</div></div></div>`;
};
function rankBars(){ const r = ranked(), mx = Math.max(1, ...M.pl.map(p => p.score)); return `<ol class="ranks">${r.map((i, k) => { const p = M.pl[i]; return `<li style="--pc:${p.col};--w:${Math.max(6, p.score / mx * 100)}%;--k:${k}"><span class="rk">${ltr(k + 1)}</span>${face(p)}<b>${esc(p.name)}</b><span class="sc">${nf(p.score)}</span></li>`; }).join('')}</ol>`; }
H.sheet.pause = () => `<h2>المباراة واقفة</h2>
  ${M.cfg.host && M.pl ? `<div class="adj2">${M.pl.map((p, i) => `<div style="--pc:${p.col}">${face(p)}<b>${esc(p.name)}</b><span>${nf(p.score)}</span><button type="button" data-h="adjM" data-v="${i}:-50">${ltr('−50')}</button><button type="button" data-h="adjM" data-v="${i}:50">${ltr('+50')}</button></div>`).join('')}</div>` : ''}
  <div class="shcol">${hb('unpause', 'كمّل', {c:'gold', i:'play'})}${M.phase === 'q' ? hb('badQ2', 'السؤال غلط، شيله وبدّله', {c:'line', i:'trash'}) : ''}${hb('saveQuit', 'احفظ وارجع للرئيسية', {c:'line', i:'back'})}${hb('endM', 'أنهِ المباراة وطلّع النتيجة', {c:'line', i:'cup'})}${hb('mute', P.sound ? 'كتم الصوت' : 'شغّل الصوت', {c:'link', i:P.sound ? 'sound' : 'mute'})}</div>`;

/* ===================== النتيجة ===================== */
H.result = () => {
  const m = MODES[M.mode], multi = M.pl.length > 1, r = ranked().sort((a, b) => (M.win.includes(b) ? 1 : 0) - (M.win.includes(a) ? 1 : 0)), one = M.pl[r[0]], tie = multi && M.win.length > 1;
  const pc = p => p.q ? Math.round(p.ok / p.q * 100) : 0;
  const ttl = multi ? (tie ? 'تعادل!' : m.team ? `فاز فريق ${esc(one.name)}!` : `الفائز ${esc(one.name)}!`) : m.endless ? `وصلت للسؤال ${ltr(one.q)}` : pc(one) >= 90 ? 'خارق!' : pc(one) >= 70 ? 'نتيجة قوية!' : pc(one) >= 40 ? 'مو سيئة' : 'المرة الجاية أحسن';
  const un = (M.unlocked || []).map(([pid, a]) => [prof(pid), ACH.find(x => x.id === a)]).filter(x => x[0]);
  const byCat = {}; M.pl.forEach(p => Object.entries(p.cat).forEach(([c, [ok, q]]) => { const x = byCat[c] = byCat[c] || [0, 0]; x[0] += ok; x[1] += q; }));
  return `<div class="page result" style="--mc:${tie ? '#ffc23c' : one.col || m.c}"><section class="wstage"><div class="beams" aria-hidden="true"><i></i><i></i><i></i></div>
      <small>${m.n}${M.byTie ? ' · حسمها السؤال الأخير' : ''}</small>
      ${multi && !tie ? `<div class="podium">${[1, 0, 2].filter(k => r[k] != null).map(k => { const p = M.pl[r[k]]; return `<div class="pd p${k}" style="--pc:${p.col}">${k === 0 ? `<span class="crown">${ic('crown')}</span>` : ''}${face(p)}<b>${esc(p.name)}</b><span class="st">${ltr(k + 1)}<small>${nf(p.score)}</small></span></div>`; }).join('')}</div>` : `<div class="solo">${M.pl.filter((p, i) => !multi || M.win.includes(i)).map(face).join('')}</div>`}
      <h1>${ttl}</h1>${multi ? '' : `<p class="bigsc">${nf(one.score)}<small>نقطة</small></p>`}${M.newRec ? `<p class="rec">${ic('up')} رقم قياسي جديد لهذا الطور!</p>` : ''}</section>
    ${un.length ? `<section class="box un"><h2>إنجازات جديدة</h2><div class="achrow">${un.map(([p, a]) => `<div class="achc new">${achIc(a)}<span class="tx"><b>${a.n}</b><small>${esc(p.name)} · ${a.d}</small></span></div>`).join('')}</div></section>` : ''}
    <section class="box"><h2>ملخص الأداء</h2><div class="tblw"><table class="tb"><thead><tr><th>${m.team ? 'الفريق' : 'اللاعب'}</th><th>النقاط</th><th>صح</th><th>غلط</th><th>الدقة</th><th>أطول سلسلة</th></tr></thead><tbody>${r.map(i => { const p = M.pl[i]; return `<tr><td>${face(p)} ${esc(p.name)}</td><td>${nf(p.score)}</td><td>${ltr(p.ok)}</td><td>${ltr(p.q - p.ok)}</td><td>${ltr(pc(p) + '%')}</td><td>${ltr(p.best)}</td></tr>${(p.mem || []).filter(x => x.q).map(x => `<tr class="sub"><td>${esc(x.name)}</td><td>${nf(x.score)}</td><td>${ltr(x.ok)}</td><td>${ltr(x.q - x.ok)}</td><td>${ltr(pc(x) + '%')}</td><td>${ltr(x.best)}</td></tr>`).join('')}`; }).join('')}</tbody></table></div>
      <div class="catres">${Object.entries(byCat).sort((a, b) => b[1][1] - a[1][1]).slice(0, 8).map(([c, [ok, q]]) => `<div><span>${esc(CAT_NAMES[c] || c)}</span><i class="pg"><i style="width:${ok / q * 100}%"></i></i><small>${ltr(ok + '/' + q)}</small></div>`).join('')}</div><p class="hint">المدة ${dur(M.ms)}</p></section>
    <div class="shbtns end">${M.mode === 'online' ? hb('olAgain', 'مباراة ثانية بنفس الغرفة', {c:'gold xl', i:'play'}) : hb('again', multi ? 'جولة ثأر' : 'العب مرة ثانية', {c:'gold xl', i:'play'})}${M.mode === 'online' ? '' : hb('chg', 'غيّر الإعدادات', {c:'line'})}${hb('homeM', 'الرئيسية', {c:'line'})}</div></div>`;
};

/* ===================== اللاعبين والمتصدرين والإحصائيات ===================== */
H.scr.profiles = () => `<div class="page">${topbar('اللاعبين')}<div class="pgrid2">${PROF.slice().sort((a, b) => b.s.pts - a.s.pts).map(p => `<button type="button" class="pcard${HP.me === p.id ? ' me' : ''}" data-h="go" data-v="profile:${p.id}">${avatar(p.av)}<b>${esc(p.name)}</b><small>المستوى ${ltr(lvlOf(p.s.pts).l)} · ${nf(p.s.pts)} نقطة</small><span class="bdg">${ACH.filter(a => p.ach[a.id]).slice(0, 5).map(a => achIc(a)).join('')}</span></button>`).join('')}<button type="button" class="pcard add" data-h="addProf">${ic('plus')}<b>ملف جديد</b><small>اسم وشخصية، وتنحسب إحصائياته</small></button></div></div>`;
H.scr.profile = id => {
  const p = prof(id); if (!p) return H.scr.profiles(); const s = p.s, l = lvlOf(s.pts), cats = Object.entries(s.cat).filter(x => x[1][1] >= 3).map(([c, [ok, q]]) => [c, ok / q, q]).sort((a, b) => b[1] - a[1]);
  const games = hist().filter(h => h.p.some(x => x.pid === id || (x.mem || []).some(m => m.pid === id)));
  const pts = games.slice(-20).map(h => { const x = h.p.find(x => x.pid === id) || h.p.flatMap(x => x.mem || []).find(m => m.pid === id); return x && x.q ? x.ok / x.q * 100 : null; }).filter(x => x != null);
  return `<div class="page">${topbar('ملف اللاعب', `<button type="button" class="hicon" data-h="editProf" data-v="${id}" aria-label="تعديل">${ic('edit')}</button>`)}
    <section class="pfh">${avatar(p.av, 'big')}<div class="tx"><h2>${esc(p.name)}</h2><p>المستوى ${ltr(l.l)}</p><i class="pg"><i style="width:${l.p * 100}%"></i></i><small>باقي ${nf(l.left)} نقطة للمستوى الجاي</small></div></section>
    <div class="facts six">${[['المباريات', nf(s.m)], ['الانتصارات', nf(s.w)], ['الخسارات', nf(s.l)], ['مجموع النقاط', nf(s.pts)], ['الدقة', ltr(acc(s) + '%')], ['أعلى نتيجة', nf(s.hi)], ['أطول سلسلة صح', nf(s.st)], ['أطول سلسلة فوز', nf(s.wb)]].map(([n, v]) => `<div><b>${v}</b><small>${n}</small></div>`).join('')}</div>
    ${pts.length > 1 ? `<section class="box"><h2>التطور</h2>${lineChart(pts)}<p class="hint">نسبة الأجوبة الصح بآخر ${ltr(pts.length)} مباراة.</p></section>` : ''}
    ${cats.length ? `<section class="box"><h2>أقوى الفئات</h2><div class="catres">${cats.slice(0, 6).map(([c, a, q]) => `<div><span>${esc(CAT_NAMES[c] || c)}</span><i class="pg"><i style="width:${a * 100}%"></i></i><small>${ltr(Math.round(a * 100) + '%')}</small></div>`).join('')}</div></section>` : ''}
    <section class="box"><h2>الإنجازات ${ltr(Object.keys(p.ach).length + '/' + ACH.length)}</h2><div class="achgrid">${ACH.map(a => { const g = !p.ach[a.id] && a.g ? a.g(p) : null; return `<div class="achc${p.ach[a.id] ? '' : ' off'}">${achIc(a, !!p.ach[a.id])}<span class="tx"><b>${a.n}</b><small>${a.d}</small>${g ? `<i class="pg"><i style="width:${Math.min(100, g[0] / g[1] * 100)}%"></i></i>` : ''}</span></div>`; }).join('')}</div></section>
    <div class="shbtns">${HP.me === id ? '' : hb('setMe', 'هذا أنا', {v:id, c:'line', i:'user'})}${hb('delProf', 'احذف الملف', {v:id, c:'link red', i:'trash'})}</div></div>`;
};
function lineChart(v){ const W = 600, HH = 160, n = v.length, x = i => W - 20 - i * (W - 40) / (n - 1), y = a => 14 + (100 - a) * (HH - 34) / 100; const d = v.map((a, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(a).toFixed(1)}`).join(''); return `<svg class="chart" viewBox="0 0 ${W} ${HH}" role="img" aria-label="الدقة عبر المباريات">${[0, 50, 100].map(a => `<path d="M20 ${y(a)}H${W - 20}" class="gl"/><text x="${W - 2}" y="${y(a) - 3}" text-anchor="start">${a}%</text>`).join('')}<path d="${d}" class="ln"/>${v.map((a, i) => `<circle cx="${x(i)}" cy="${y(a)}" r="${i === n - 1 ? 6 : 3.5}"/>`).join('')}</svg>`; }
const BOARDS = {hi:['أعلى نتيجة', p => p.s.hi, nf], w:['الانتصارات', p => p.s.w, nf], acc:['الدقة', p => p.s.q >= 20 ? acc(p.s) : -1, v => ltr(v + '%')], ws:['سلسلة الفوز', p => p.s.wb, nf], m:['المباريات', p => p.s.m, nf], pts:['مجموع النقاط', p => p.s.pts, nf]};
H.scr.board = tab => { tab = BOARDS[tab] ? tab : 'hi'; const [, f, show] = BOARDS[tab], L = PROF.map(p => [p, f(p)]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]), lg = leagueTable(league());
  return `<div class="page">${topbar('المتصدرين')}<div class="tabs" role="tablist">${Object.entries(BOARDS).map(([k, [n]]) => `<button type="button" role="tab" aria-selected="${k === tab}" data-h="tab" data-v="${k}">${n}</button>`).join('')}</div>
    ${L.length ? `<div class="podium sm">${[1, 0, 2].filter(k => L[k]).map(k => { const [p, v] = L[k]; return `<div class="pd p${k}" style="--pc:${AV_BG[p.av % 12]}">${k === 0 ? `<span class="crown">${ic('crown')}</span>` : ''}${avatar(p.av)}<b>${esc(p.name)}</b><span class="st">${ltr(k + 1)}<small>${show(v)}</small></span></div>`; }).join('')}</div>
      <ol class="ranks flat">${L.slice(3).map(([p, v], k) => `<li><span class="rk">${ltr(k + 4)}</span>${avatar(p.av)}<b>${esc(p.name)}</b><span class="sc">${show(v)}</span></li>`).join('')}</ol>` : `<div class="empty big">${ic('cup')}<p>${tab === 'acc' ? 'الدقة تنحسب بعد 20 سؤال.' : 'اللوحة فارغة. العبوا مباراة بملفات لاعبين حتى يبدي الترتيب.'}</p>${hb('go', 'أطوار اللعب', {v:'modes', c:'gold'})}</div>`}
    ${Object.keys(RECS).length ? `<section class="box"><h2>الأرقام القياسية لكل طور</h2><div class="recs">${Object.entries(RECS).filter(([m]) => MODES[m]).map(([m, r]) => `<div style="--mc:${MODES[m].c}"><span class="mi">${ic(MODES[m].i)}</span><span class="tx"><b>${MODES[m].n}</b><small>${esc(r.name)}</small></span><b>${nf(r.score)}</b></div>`).join('')}</div></section>` : ''}
    ${lg.length ? `<section class="box"><h2>دوري سهرات الخميس</h2><ol class="ranks flat">${lg.slice(0, 8).map((r, k) => `<li><span class="rk">${ltr(k + 1)}</span><b>${esc(r.n)}</b><small>${ltr(r.w)} فوز من ${ltr(r.p)}</small><span class="sc">${ltr(r.pts)}</span></li>`).join('')}</ol></section>` : ''}
    <p class="hint">الترتيب لهذا الجهاز. بالأونلاين الترتيب يطلع مباشرة لكل اللاعبين بنفس الغرفة.</p></div>`; };
H.scr.stats = () => {
  const h = hist(), q = h.reduce((s, x) => s + x.p.reduce((a, p) => a + p.q, 0), 0), ok = h.reduce((s, x) => s + x.p.reduce((a, p) => a + p.ok, 0), 0), ms = h.reduce((s, x) => s + (x.ms || 0), 0), md = {}, cat = {};
  h.forEach(x => { md[x.mode] = (md[x.mode] || 0) + 1; }); PROF.forEach(p => Object.entries(p.s.cat).forEach(([c, [a, b]]) => { const x = cat[c] = cat[c] || [0, 0]; x[0] += a; x[1] += b; }));
  const mx = Math.max(1, ...Object.values(md)), cl = Object.entries(cat).filter(x => x[1][1] >= 3).sort((a, b) => b[1][0] / b[1][1] - a[1][0] / a[1][1]), seen = (store.get(SEEN) || []).filter(id => QBY[id]).length;
  return `<div class="page">${topbar('الإحصائيات')}<div class="facts six">${[['مباراة', nf(h.length)], ['سؤال انجاوب', nf(q)], ['جواب صح', nf(ok)], ['الدقة العامة', ltr((q ? Math.round(ok / q * 100) : 0) + '%')], ['وقت اللعب', dur(ms)], ['سؤال طلع من البنك', `${nf(seen)}`]].map(([n, v]) => `<div><b>${v}</b><small>${n}</small></div>`).join('')}</div>
    ${h.length ? `<section class="box"><h2>الأطوار الأكثر لعب</h2><div class="catres">${Object.entries(md).sort((a, b) => b[1] - a[1]).map(([m, n]) => `<div><span>${m === 'show' ? 'سهرة الفقرات' : MODES[m] ? MODES[m].n : m}</span><i class="pg"><i style="width:${n / mx * 100}%;background:${MODES[m] ? MODES[m].c : '#ffc23c'}"></i></i><small>${ltr(n)}</small></div>`).join('')}</div></section>` : ''}
    ${cl.length ? `<section class="box"><h2>الدقة حسب الفئة</h2><div class="catres">${cl.slice(0, 16).map(([c, [a, b]]) => `<div><span>${esc(CAT_NAMES[c] || c)}</span><i class="pg"><i style="width:${a / b * 100}%"></i></i><small>${ltr(Math.round(a / b * 100) + '%')}</small></div>`).join('')}</div></section>` : `<div class="empty big">${ic('chart')}<p>العب كم مباراة بملف لاعب، والأرقام تبدي تطلع هنا.</p></div>`}
    ${hb('go', 'سجل المباريات', {v:'hist', c:'line', i:'clock'})}</div>`;
};
H.scr.hist = () => { const h = hist().slice().reverse(); return `<div class="page">${topbar('سجل المباريات')}${h.length ? `<div class="hlist">${h.slice(0, 80).map(x => { const m = MODES[x.mode], q = x.p.reduce((a, p) => a + p.q, 0), ok = x.p.reduce((a, p) => a + p.ok, 0), best = x.p.slice().sort((a, b) => b.ok / (b.q || 1) - a.ok / (a.q || 1))[0];
  return `<details class="hrow" style="--mc:${m ? m.c : '#ffc23c'}"><summary><span class="mi">${ic(m ? m.i : 'stage')}</span><span class="tx"><b>${m ? m.n : 'سهرة الفقرات'}</b><small>${ago(x.d)}${x.ms ? ' · ' + dur(x.ms) : ''}</small></span><span class="win">${x.p.length > 1 ? (x.w.length === 1 ? ic('crown') + esc(x.p[x.w[0]].n) : 'تعادل') : nf(x.p[0].s)}</span></summary>
    <ol class="ranks flat">${x.p.slice().sort((a, b) => b.s - a.s).map((p, k) => `<li style="--pc:${p.c || 'var(--gold)'}"><span class="rk">${ltr(k + 1)}</span><b>${esc(p.n)}</b><small>${p.q ? `${ltr(p.ok)} صح، ${ltr(p.q - p.ok)} غلط` : `${ltr(p.ok)} صح`}</small><span class="sc">${nf(p.s)}</span></li>`).join('')}</ol>${q ? `<p class="hint">${ltr(ok)} جواب صح و${ltr(q - ok)} غلط. أحسن أداء: ${esc(best.n)} (${ltr(Math.round(best.ok / (best.q || 1) * 100) + '%')}).</p>` : ''}</details>`; }).join('')}</div>` : `<div class="empty big">${ic('clock')}<p>ماكو مباريات بعد.</p>${hb('go', 'العب أول مباراة', {v:'modes', c:'gold'})}</div>`}</div>`; };

/* ===================== الإعدادات ===================== */
H.scr.settings = () => `<div class="page">${topbar('الإعدادات')}<div class="scols"><div>
  <section class="box"><h2>الصوت</h2>${sw2('mute', P.sound, 'تشغيل الصوت')}
    <label class="fld"><span>المؤثرات <b id="vSn">${ltr(HP.vS + '%')}</b></span><input type="range" min="0" max="100" step="5" value="${HP.vS}" data-hin="vS"></label>
    <label class="fld"><span>الموسيقى <b id="vMn">${ltr(HP.vM + '%')}</b></span><input type="range" min="0" max="100" step="5" value="${HP.vM}" data-hin="vM"></label></section>
  <section class="box"><h2>الشاشة</h2>${sw2('anim', HP.anim, 'الحركات', 'طفّيها إذا الجهاز بطيء أو تتعب العين')}
    <div class="fld"><span>حجم الكتابة</span>${segH('fs', [['n', 'عادي'], ['l', 'كبير'], ['xl', 'كبير جداً']], P.fs || 'n')}</div>
    <div class="fld"><span>ألوان سهرة الفقرات</span><div class="thm">${THEMES.map(([k, n, cs]) => `<button type="button" data-h="theme" data-v="${k}" aria-pressed="${P.theme === k}"><span>${cs.map(c => `<i style="background:${c}"></i>`).join('')}</span>${n}</button>`).join('')}</div></div></section></div>
  <div><section class="box"><h2>الجوالات والأونلاين</h2>${sw2('vib', P.vib !== false, 'اهتزاز الجوالات', 'جوال اللاعب يهتز من يجي دوره')}${hb('go', 'إعدادات سهرة الفقرات', {v:'show', c:'line', i:'stage'})}</section>
  <section class="box"><h2>الأسئلة</h2><p class="hint">${nf(Q.length)} مادة. ${ltr((store.get(SEEN) || []).length)} طلعت قبل، وتجي بآخر الدور.</p>${hb('seen0', 'صفّر سجل الأسئلة اللي طلعت', {c:'line', i:'undo'})}${hb('go', 'لوحة إدارة الأسئلة', {v:'admin', c:'line', i:'lock'})}</section>
  <section class="box"><h2>البيانات</h2><p class="hint">كل شي محفوظ على هذا الجهاز: الملفات والسجل وتعديلات الأسئلة. النسخ الاحتياطي من لوحة الإدارة.</p>${hb('hist0', 'امسح سجل المباريات', {c:'link red', i:'trash'})}</section></div></div>${verLabel()}</div>`;

/* ===================== ربط الواجهة باللعبة الأصلية ===================== */
const showHome = viewHome;                    // تجهيز سهرة الفقرات الأصلي
viewHome = function(){
  let h;
  if (M) h = H.play();
  else if (NAV.s === 'show') return showSetup();
  else h = (H.scr[NAV.s] || H.scr.home)(NAV.a);
  const k = M ? ['m', M.id, M.phase === 'reveal' ? 'q' : M.phase, M.c, M.t, M.cur && M.cur.id, M.tieN || 0].join('|') : NAV.s + '|' + NAV.a;
  const fresh = k !== hKey; hKey = k;
  return `<div class="hub${fresh ? ' enter' : ''}">${h}</div>`;
};
const baseRender = render;
render = function(){
  const hubOn = onHome || !S, f = document.activeElement;
  // تحديثات الخلفية (سحب أسئلة من النت مثلاً) ما لازم تمسح اللي ينكتب هسه
  if (hubOn && !hForce && f && f.matches && f.matches('#app .hub input, #app .hub textarea, #hsheet input, #hsheet textarea') && NAV.s !== 'show') return;
  document.body.classList.toggle('hubon', hubOn); document.documentElement.classList.toggle('noanim', !HP.anim);
  if (!hubOn) { SHT = null; if (M) quitSoft(); }
  const keep = hubOn && f && f.id && f.matches && f.matches('input,textarea') ? [f.id, f.selectionStart] : null;
  baseRender();
  if (keep) { const e = document.getElementById(keep[0]); if (e) { e.focus(); try { e.setSelectionRange(keep[1], keep[1]); } catch(_){} } }
  sheetPaint(); if (hubOn) hubAfter(); ambient(hubOn && !M);
};
const quitSoft = () => { clockStop(); mSave(); M = null; };
function sheetPaint(){
  let el = document.getElementById('hsheet'); if (!el) { el = document.createElement('div'); el.id = 'hsheet'; document.body.appendChild(el); }
  const was = el.dataset.k || '', k = SHT ? SHT.k : ''; el.dataset.k = k;
  const top = el.querySelector('.sh') ? el.querySelector('.sh').scrollTop : 0;
  el.innerHTML = SHT ? `<div class="shbg${was === k ? '' : ' in'}" data-h="sheetBg"><div class="sh" role="dialog" aria-modal="true">${H.sheet[SHT.k](SHT.a)}</div></div>` : '';
  if (SHT && was === k) el.querySelector('.sh').scrollTop = top;
}
function hubAfter(){
  if (M && M.cur && document.getElementById('hclk')) paintClock();
  // النقاط تعدّ بدل ما تتبدل فجأة
  if (!M) { fxSeen = {}; return; }
  document.querySelectorAll('.sc[data-pi]').forEach(el => { const i = el.dataset.pi, to = M.pl[i].score, from = fxSeen[i] == null ? to : fxSeen[i]; fxSeen[i] = to; if (from === to || !HP.anim) return; const t0 = performance.now(); el.classList.add('pop'); (function st(){ const p = Math.min(1, (performance.now() - t0) / 700), v = Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3))); el.innerHTML = ltr(fmt(v)); if (p < 1 && el.isConnected) requestAnimationFrame(st); })(); });
}
// نهاية سهرة الفقرات تدخل بسجل المباريات هم
const baseLeagueRecord = leagueRecord;
leagueRecord = function(){ baseLeagueRecord(); if (!S) return; const w = winnerIdx(), top = Math.max(...S.teams.map(t => t.score)); histAdd({id:S.id, d:Date.now(), mode:'show', ms:Math.min(Date.now() - S.id, 8 * 36e5), w:w < 0 ? S.teams.map((t, i) => i).filter(i => S.teams[i].score === top) : [w], p:S.teams.map((t, i) => ({n:t.name, c:MCOL[i], s:t.score, ok:t.correct, q:0}))}); };
const baseConfetti = confetti; confetti = function(){ if (HP.anim) baseConfetti(); };

/* ===================== الأزرار ===================== */
const cfgMode = () => NAV.s === 'online' ? 'online' : NAV.a;
function startFrom(mode){
  const m = MODES[mode], s = suOf(mode); let pl;
  if (m.team) {
    const names = s.t.map((t, i) => t.name.trim() || TNAMES[i]); if (new Set(names.map(gnk)).size < names.length) { toast('أسماء الفرق لازم تكون مختلفة'); return; }
    pl = s.t.map((t, i) => Object.assign(freshP(names[i], 0, null, MCOL[i]), {team:true, mt:0, mem:memNames(t.mem).map(n => { const p = profByName(n); return freshP(p ? p.name : n, p ? p.av : 0, p && p.id, MCOL[i]); })}));
  } else pl = s.p.map((x, i) => { const p = slotP(x); return freshP(p.name, p.av, x.pid, MCOL[i]); });
  savePrefs(); ambient(false); SHT = null; if (startMatch(mode, pl)) scrollTo(0, 0);
}
Object.assign(H.act, {
  go(v){ const [s, a] = v.split(':'); NAV.cc = null; if (s === 'profile' && !prof(a)) return; goTo(s, a); },
  back(){ if (NAV.s === 'online' && olLeave()) return; goBack(); },
  mute(){ P.sound = !P.sound; savePrefs(); sndVol(); if (P.sound) hsfx('tap'); draw(); },
  anim(){ HP.anim = !HP.anim; savePrefs(); draw(); }, vib(){ P.vib = P.vib === false; savePrefs(); draw(); },
  fs(v){ P.fs = v; savePrefs(); draw(); }, theme(v){ P.theme = v; savePrefs(); draw(); },
  playCat(c){ cfgSet('classic', 'cats', [c]); goTo('setup', 'classic'); },
  tab(v){ NAV.a = v; hsfx('tap'); draw(); },
  // التجهيز
  cSet(v, k){ cfgSet(cfgMode(), k, isNaN(+v) ? v : +v); hsfx('tap'); draw(); },
  cLvl(v){ const m = cfgMode(), l = cfgOf(m).lvl.slice(), i = l.indexOf(+v); if (i >= 0) { if (l.length === 1) return toast('لازم مستوى واحد على الأقل'); l.splice(i, 1); } else l.push(+v); cfgSet(m, 'lvl', l.sort()); hsfx('tap'); draw(); },
  cTog(v){ const m = cfgMode(); cfgSet(m, v, !cfgOf(m)[v]); hsfx('tap'); draw(); },
  cPu(v){ const m = cfgMode(), o = cfgOf(m).puOn; cfgSet(m, 'puOn', Object.assign({}, o, {[v]:!o[v]})); hsfx('tap'); draw(); },
  cEv(v){ const m = cfgMode(), o = cfgOf(m).evOn; cfgSet(m, 'evOn', Object.assign({}, o, {[v]:!o[v]})); hsfx('tap'); draw(); },
  cReset(){ delete HP.cfg[cfgMode()]; savePrefs(); toast('رجعت القوانين الأصلية'); draw(); },
  cCats(){ sheet('cats', cfgMode()); }, cCatAll(){ cfgSet(SHT.a, 'cats', []); draw(); },
  cCat(v){ const m = SHT.a, c = cfgOf(m).cats.slice(), i = c.indexOf(v); if (i >= 0) c.splice(i, 1); else c.push(v); cfgSet(m, 'cats', c); hsfx('tap'); draw(); },
  pick(v){ sheet('pick', +v); },
  pSel(id){ const s = suOf(NAV.a), i = SHT.a; s.p[i] = id ? {pid:id} : {name:'ضيف ' + (i + 1), av:i + 2}; savePrefs(); hsfx('tap'); sheet(null); },
  pAdd(){ const s = suOf(NAV.a), free = PROF.find(p => !s.p.some(x => x.pid === p.id)); s.p.push(free ? {pid:free.id} : {name:'ضيف ' + (s.p.length + 1), av:s.p.length + 2}); savePrefs(); hsfx('tap'); draw(); },
  pDel(v){ suOf(NAV.a).p.splice(+v, 1); savePrefs(); draw(); },
  tAdd(){ const t = suOf(NAV.a).t; t.push({name:TNAMES.find(n => !t.some(x => x.name === n)) || 'فريق ' + (t.length + 1), mem:''}); savePrefs(); hsfx('tap'); draw(); },
  tDel(v){ suOf(NAV.a).t.splice(+v, 1); savePrefs(); draw(); },
  start(v){ const go = () => startFrom(v); if (mLoad()) ask('عندك مباراة محفوظة', 'إذا بديت مباراة جديدة تنمسح القديمة.', 'ابدأ جديدة', go, false); else go(); },
  // اللعب
  ready(){ if (!M || M.phase !== 'turn') return; M.note = ''; if (M.back) { M.back = false; M.phase = 'q'; clockStart(); draw(); return; } openQ(); },
  opt(v){ choose(+v); }, reveal(){ if (M.cur.sel != null) hostReveal(); }, next(){ advance(); }, roundNext(){ roundNext(); }, pu(k){ usePu(k); },
  pause(){ if (!M) return; if (M.mode !== 'online') pauseM(true); else olPause(true); sheet('pause'); },
  unpause(){ SHT = null; if (M.mode === 'online') olPause(false); else pauseM(false); draw(); },
  badQ2(){ SHT = null; if (M.mode === 'online') olSwap(); else swapBad(); },
  adjM(v){ const [i, d] = v.split(':').map(Number), p = M.pl[i]; p.score = Math.max(0, p.score + d); mSave(); if (M.mode === 'online') netSync(); draw(); },
  saveQuit(){ if (M.mode === 'online') { ask('تطلع من المباراة؟', 'مباراة الأونلاين ما تنحفظ، وتنتهي عند كل اللاعبين.', 'أنهيها واطلع', () => { onlineEnd(true); goHome(); }); return; } M.paused = false; quitSoft(); goHome(); },
  endM(){ ask('تنهي المباراة هسه؟', 'تطلع النتيجة حسب النقاط الحالية.', 'أنهِها', () => { SHT = null; endNow(); if (!M) goHome(); }); },
  mResume(){ mResume(); }, mDrop(){ ask('تحذف المباراة المحفوظة؟', '', 'احذفها', () => { store.del(K_MATCH); sheet(null); }); },
  again(){ const m = M.mode; M = null; startFrom(m); }, chg(){ const m = M.mode; M = null; NAV.st = [['home', null]]; NAV.s = 'setup'; NAV.a = m; draw(); scrollTo(0, 0); }, homeM(){ if (M.mode === 'online') olClose(); M = null; goHome(); },
  // الملفات
  addProf(){ sheet('prof', {ret:SHT && SHT.k === 'pick' ? SHT.a : null}); }, editProf(id){ sheet('prof', {id}); },
  avSel(v){ SHT.a.name = document.getElementById('pfname').value; SHT.a.av = +v; hsfx('tap'); draw(); },
  profSave(){ const n = document.getElementById('pfname').value.trim(), a = SHT.a, err = t => { document.getElementById('pferr').textContent = t; hsfx('wrong'); }; if (!n) return err('اكتب الاسم أول.'); const same = profByName(n); if (same && same.id !== a.id) return err('هذا الاسم موجود. اختار اسم ثاني.');
    if (a.id) { const p = prof(a.id); p.name = n.slice(0, 16); p.av = a.av; saveProf(); hsfx('power'); sheet(null); } else { const p = newProfile(n, a.av); hsfx('unlock'); if (a.ret != null) { suOf(NAV.a).p[a.ret] = {pid:p.id}; savePrefs(); } sheet(null); } },
  setMe(id){ HP.me = id; savePrefs(); toast('صار هذا ملفك'); draw(); },
  delProf(id){ const p = prof(id); ask(`تحذف ملف ${esc(p.name)}؟`, 'تروح نقاطه وإنجازاته، وما ترجع.', 'احذف الملف', () => { PROF = PROF.filter(x => x.id !== id); if (HP.me === id) HP.me = PROF[0] ? PROF[0].id : null; savePrefs(); saveProf(); SHT = null; goBack(); }); },
  seen0(){ ask('تصفّر سجل الأسئلة؟', 'الأسئلة اللي طلعت قبل ترجع تجي مثل الجديدة.', 'صفّر', () => { store.del(SEEN); sheet(null); toast('انصفّر السجل'); }, false); },
  hist0(){ ask('تمسح سجل المباريات؟', 'ملفات اللاعبين وإنجازاتهم تبقى.', 'امسح', () => { store.del(K_HIST); RECS = {}; store.del(K_REC); sheet(null); toast('انمسح السجل'); }); },
  joinRoom(){ const v = (document.getElementById('jcode').value || '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g, ''); if (v.length !== 6) { toast('الرمز 6 أرقام، يطلع على جهاز صاحب الغرفة'); return; } location.href = 'play.html?hub=1#' + v; },
  askYes(){ const f = SHT && SHT.a.fn; SHT = null; f && f(); }, sheetX(){ hsfx('back'); if (SHT && SHT.k === 'ask' && M && M.paused) sheet('pause'); else sheet(null); },
});
document.addEventListener('click', e => {
  const el = e.target.closest('[data-h]'); if (!el || el.disabled) return;
  let a = el.dataset.h, k; if (a === 'sheetBg') { if (e.target !== el || !SHT || SHT.k === 'pause' || SHT.a && SHT.a.hold) return; a = 'sheetX'; }
  if (a.includes(':')) [a, k] = a.split(':');
  if (H.act[a]) H.act[a](el.dataset.v || '', k, el);
});
document.addEventListener('input', e => {
  const t = e.target, k = t.dataset && t.dataset.hin; if (!k) return;
  if (k === 'vS' || k === 'vM') { HP[k] = +t.value; const n = document.getElementById(k + 'n'); if (n) n.innerHTML = ltr(t.value + '%'); sndVol(); savePrefs(); if (k === 'vS') hsfx('tap'); else ambient(true); }
  if (k === 'tn' || k === 'tm') { suOf(NAV.a).t[+t.dataset.i][k === 'tn' ? 'name' : 'mem'] = t.value; savePrefs(); }
  if (H.input && H.input[k]) H.input[k](t);
});
document.addEventListener('keydown', e => {   // كيبورد: أرقام للخيارات وEnter للتالي
  if (!M || !onHome || SHT || /INPUT|TEXTAREA/.test((document.activeElement || {}).tagName)) return;
  if (M.phase === 'q' && M.mode !== 'online' && '1234'.includes(e.key)) choose(M.cur.ord[+e.key - 1]);
  else if (e.key === 'Escape' && M.phase !== 'end') H.act.pause();
});
