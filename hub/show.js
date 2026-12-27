/* =====================================================================
   سهرة الفقرات بالشكل الجديد: التجهيز، الافتتاح، تقديم الفقرة، شاشة السؤال، نهاية الجولة، والختام.
   القوانين والنقاط والأسئلة كلها من اللعبة الأصلية. هنا نعيد ترتيب العرض بس،
   والأزرار تبقى نفس أزرار اللعبة (data-act)، فكل فقرة تشتغل مثل ما كانت
   ===================================================================== */
const SW = {tab:'rounds', open:0, turn:'', edit:false, conf:null};
const TV = ['var(--team-a)', 'var(--team-b)', 'var(--team-c)'];
// أيقونة لكل فقرة: من أيقونات الفئات إذا موجودة، وإلا من هاي
const RIC = {board:'grid', pickfor:'mask', hex:'grid', rule:'lock', match:'fire', describe:'team', draw:'edit', memory:'brain', safe:'lock', mines:'skull', tower:'up', rope:'swords', conquer:'globe', zoom:'search', patient:'heart', witness:'search', buzz:'bolt', bomb:'fire', auction:'up', reverse:'undo', lead:'crown', hot:'fire', tchain:'chain', bankr:'cup', greed:'up', trust:'heart', allq:'phone', race:'bolt', mafia:'mask', duel:'swords', target:'star', letters:'edit', spy:'mask', liar:'mask', who:'user', alike:'team', wrote:'edit', pdraw:'edit', fast:'bolt', snum:'lock', iclock:'clock', tclock:'clock', truth:'mask', split:'grid', tmem:'brain', cipher:'lock', scale:'chart', escape:'lock', relay:'chain', maze:'grid', wordle:'edit', chain:'chain', tmap:'globe', secret:'user', react:'bolt', goals:'play', iraqfb:'cup', lineup:'team', lists:'chart', closest:'star', hard:'skull', geomap:'globe', abbr:'book', wiki:'book'};
const GCOL = {'ثقافة وذكاء':'#ffc23c', 'تحديات الذكاء':'#8f6bff', 'تحديات تفاعلية':'#ff4d8d', 'من الجوال':'#27e0d0', 'تعاون الفريق':'#4b8dff', 'كرة القدم':'#35e08a', 'الختام':'#ff5468'};
const roundIc = id => CAT_PATHS[id] ? `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${CAT_PATHS[id]}</svg>` : ic(RIC[id] || 'star');
const plain = s => String(s).replace(/[\u{1F000}-\u{1FAFF}\u2600-\u27BF\uFE0F\u20E3]/gu, '').replace(/\s+/g, ' ').trim();   // العناوين بلا إيموجي، لأن لكل فقرة أيقونتها
const tshield = (i, name) => `<span class="tsh" style="--tc:${TV[i]}"><svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 3 58 12v20c0 15-11 24-26 29C17 56 6 47 6 32V12z"/><path class="d" d="M32 3 58 12v20c0 15-11 24-26 29z"/></svg><b>${esc(Array.from(String(name).replace(/^ال/, ''))[0] || '؟')}</b></span>`;
const swBtn = (act, label, c = '', x = '') => `<button type="button" class="hbtn ${c}" data-act="${act}" ${x}><span>${label}</span></button>`;

/* ===================== تجهيز السهرة ===================== */
const shRounds = () => ROUNDS.filter(roundOk);
const shPicked = () => P.rounds.filter(id => roundOk(RD[id]));
function showSetup(){
  const vis = shPicked(), total = vis.reduce((s, id) => s + (RD[id].count ? Math.round(RD[id].count(P.perTeam) * NT() / 2) : P.perTeam * NT()), 0), mins = Math.max(5, Math.round(total * 1.3 / 5) * 5);
  const tabs = [['teams', 'الفرق', 'team'], ['rounds', `الفقرات ${ltr(vis.length)}`, 'grid'], ['rules', 'القوانين', 'gear'], ['league', 'الدوري', 'cup']];
  return `<div class="hub showtop"><div class="page">${topbar('سهرة الفقرات')}
    ${S && S.phase !== 'end' ? `<div class="rcard" style="--mc:#ffc23c"><span class="tx"><b>سهرة ما كملت</b><small>${S.teams.map(t => `${esc(t.name)} ${ltr(t.score)}`).join(' · ')} · الجولة ${ltr(S.r + 1)} من ${ltr(S.rounds.length)}</small></span>${swBtn('resume', 'كمّلها', 'sm solid')}${swBtn('discard', 'احذفها', 'sm link')}</div>` : ''}
    <div class="swtabs" role="tablist">${tabs.map(([k, n, i]) => `<button type="button" role="tab" aria-selected="${SW.tab === k}" data-h="swTab" data-v="${k}">${ic(i)}<span>${n}</span></button>`).join('')}</div>
    ${SW.tab === 'league' ? '' : SWT[SW.tab]()}</div></div>
    ${SW.tab === 'league' ? `<div class="showp">${leaguePanel() || '<section class="panel"><h2>دوري الخميس</h2><p class="muted">بعد أول سهرة تكمل، يطلع ترتيب الفرق هنا.</p></section>'}</div>` : ''}
    ${SW.tab === 'teams' ? `<div class="showp">${lobbyPanel()}</div>` : ''}
    <div class="hub showtop"><div class="gobar"><span class="tx"><b>${ltr(vis.length)} فقرة</b><small>${ltr(total)} سؤال، نحو ${ltr(mins)} دقيقة</small></span><button type="button" class="hbtn gold xl" data-act="start"${vis.length ? '' : ' disabled'}>${ic('play')}<span>ابدأ السهرة</span></button></div></div>`;
}
const pseg = (key, vals, labels) => `<div class="hseg">${vals.map((v, i) => `<button type="button" data-act="seg" data-key="${key}" data-val="${v}" aria-pressed="${P[key] == v}">${labels ? labels[i] : v}</button>`).join('')}</div>`;
const psw = (key, t, d) => `<button type="button" class="hsw" role="switch" aria-checked="${!!P[key]}" data-act="toggle" data-key="${key}"><span class="tx"><b>${t}</b>${d ? `<small>${d}</small>` : ''}</span><i></i></button>`;
const SWT = {
  teams(){ return `<div class="vsbox n${NT()}">${teamsIdx().map(i => `<div class="vst" style="--tc:${TV[i]}">${tshield(i, P.names[i] || DEFAULTS.names[i])}<input class="hin tnm" id="team${i}" data-name="${i}" maxlength="18" value="${esc(P.names[i])}" autocomplete="off" aria-label="اسم الفريق ${i + 1}"><input class="hin s" id="pl${i}" data-plist="${i}" maxlength="160" placeholder="اللاعبين: علي، حسن، زينب" value="${esc(((P.players || [])[i] || []).join('، '))}" autocomplete="off" aria-label="لاعبين الفريق ${i + 1}"></div>`).join('<span class="vs" aria-hidden="true">ضد</span>')}</div>
    <section class="box"><div class="fld"><span>عدد الفرق</span>${pseg('nteams', [2, 3], ['فريقين', '3 فرق'])}${P.nteams === 3 ? '<small class="hint">بعض الفقرات مبنية على فريقين بس، فتختفي ويه 3 فرق.</small>' : ''}</div>
      <div class="fld"><span>منو يجاوب بالفقرات الفردية</span>${pseg('who', ['auto', 'pick'], ['بالدور تلقائياً', 'الفريق يختار'])}<small class="hint">${P.who === 'pick' ? 'تطلع أسماء الفريق كأزرار، وتضغطون على اللي يجاوب.' : 'اللعبة تختار اللاعب الجاي بالدور وبالعدل. اكتبوا الأسماء مفصولة بفاصلة.'}</small></div></section>`; },
  rounds(){
    const gs = [...new Set(shRounds().map(r => r.group))], hid = ROUNDS.filter(r => (P.hidden || []).includes(r.id) && !(P.deleted || []).includes(r.id)), ph = ROUNDS.filter(phoneRound).filter(r => !(P.hidden || []).includes(r.id) && !(P.deleted || []).includes(r.id)).length;
    return `<div class="rtools"><div class="hseg">${[['tablet', 'بدون جوال', 'stage'], ['phone', 'ويه الجوالات', 'phone']].map(([v, n, i]) => `<button type="button" data-act="seg" data-key="play" data-val="${v}" aria-pressed="${P.play === v}">${ic(i)} ${n}</button>`).join('')}</div>
      <div class="rbt"><button type="button" class="hbtn sm line" data-h="swAll" data-v="1"><span>اختار الكل</span></button><button type="button" class="hbtn sm line" data-h="swAll" data-v="0"><span>شيل الكل</span></button><button type="button" class="hbtn sm ${SW.edit ? 'solid' : 'link'}" data-h="swEdit">${ic(SW.edit ? 'check' : 'trash')}<span>${SW.edit ? 'خلصت' : 'إخفاء فقرات'}</span></button></div></div>
      ${P.play !== 'phone' && ph ? `<p class="hint">${ltr(ph)} فقرة تحتاج جوالات، تطلع إذا اخترتوا «ويه الجوالات».</p>` : ''}${SW.edit ? '<p class="note2">اضغط على أي فقرة حتى تختفي. ترجعها من تحت بأي وقت.</p>' : ''}
      ${gs.map(g => { const L = shRounds().filter(r => r.group === g), on = L.filter(r => P.rounds.includes(r.id)).length; return `<section class="rgrp" style="--gc:${GCOL[g] || '#ffc23c'}"><div class="rgh"><h2>${g}</h2><small>${ltr(on)} من ${ltr(L.length)}</small><button type="button" class="hlink" data-h="swGrp" data-v="${esc(g)}">${on === L.length ? 'شيلها' : 'اختارها كلها'}</button></div>
        <div class="rgrid">${L.map(r => { const G = ROUND_GUIDE[r.id], sel = P.rounds.includes(r.id); return `<div class="rt${sel ? ' on' : ''}${SW.edit ? ' ed' : ''}"><button type="button" class="rtb" ${SW.edit ? `data-act="hideRound"` : `data-act="round"`} data-id="${r.id}" aria-pressed="${sel}"><span class="ri">${roundIc(r.id)}</span><b>${esc(plain(r.name))}</b><small>${r.mult > 1 ? `نقاط ${ltr('×' + r.mult)} · ` : ''}${G ? esc(G.t) : ''}${phoneRound(r) ? ' · جوال' : ''}</small><i class="ck">${ic(SW.edit ? 'x' : 'check')}</i></button><button type="button" class="rq" data-act="guide" data-id="${r.id}" aria-label="شرح ${esc(plain(r.name))}">؟</button></div>`; }).join('')}</div></section>`; }).join('')}
      ${hid.length ? `<section class="box"><h2>الفقرات المخفية ${ltr(hid.length)}</h2>${hid.map(r => `<div class="hidr"><b>${esc(plain(r.name))}</b>${swBtn('showRound', 'رجّعها', 'sm line', `data-id="${r.id}"`)}${swBtn('delRound', delAsk === r.id ? 'متأكد؟ اضغط مرة ثانية' : 'احذفها نهائياً', 'sm link red', `data-id="${r.id}"`)}</div>`).join('')}<p class="hint">الحذف النهائي ما يرجع.</p></section>` : ''}`; },
  rules(){ return `<div class="scols"><div><section class="box"><h2>الأسئلة والوقت</h2>
      <div class="fld"><span>مستوى الأسئلة (وحدة أو أكثر)</span><div class="hseg">${[[1, 'سهلة'], [2, 'متوسطة'], [3, 'صعبة'], [4, 'مستحيلة']].map(([v, n]) => `<button type="button" data-act="tier" data-val="${v}" aria-pressed="${TIERS().includes(v)}">${n}</button>`).join('')}</div><small class="hint">«مستحيلة»: بلا خيارات، والوقت أقصر، والنقاط مضاعفة.</small></div>
      <div class="fld"><span>أسئلة كل فريق بالجولة</span>${pseg('perTeam', [1, 2, 3, 4])}</div><div class="fld"><span>وقت الجواب بالثواني</span>${pseg('time', [30, 45, 60, 90])}</div>
      <div class="fld"><span>وسائل المساعدة</span>${pseg('llMode', ['game', 'round'], ['مرة بالسهرة كلها', 'تتجدد كل جولة'])}</div></section>
      <section class="box"><h2>الشاشة والصوت</h2><div class="fld"><span>حجم الكتابة</span>${pseg('fs', ['n', 'l', 'xl'], ['عادي', 'كبير', 'كبير جداً'])}</div>${psw('sound', 'الأصوات')}${psw('music', 'موسيقى الوقت', 'تتسرّع كل ما يقرب الوقت يخلص')}${psw('vib', 'اهتزاز الجوالات')}</section></div>
    <div><section class="box"><h2>قوانين اللعب</h2>${psw('direct', 'الخيارات مخفية بالبداية', 'الجواب المباشر بلا خيارات ياخذ ضعف النقاط')}${psw('steal', 'سرقة السؤال', 'إذا غلط الفريق يجاوب الثاني بنص النقاط')}${NT() === 2 ? psw('wager', 'رهان الختام', 'سؤال أخير يراهن بيه كل فريق سراً على نقاطه') : ''}${psw('wheel', 'بكرة الفقرات', 'كل فريق بدوره يسحب الذراع وتطلع الفقرة الجاية')}${psw('fun', 'مفاجآت', 'سؤال ذهبي بنقاط مضاعفة، ومكافأة لـ3 أجوبة صح ورا بعض')}${NET.avail || P.test ? psw('phoneQ', 'الأسئلة على جوالات الفريق', 'يجاوبون بتصويت الأغلبية') : ''}${psw('test', 'وضع التجربة', '4 لاعبين وهميين بدل الجوالات')}</section>
      <section class="box"><h2>أسئلة من النت</h2><p class="hint">${wdStatus()}<br>${geoStatus()}</p><button type="button" class="hbtn line" data-act="wdRefresh" ${WD.loading ? 'disabled' : ''}><span>${WD.loading ? 'جاري السحب…' : 'حدّث الأسئلة'}</span></button><p class="hint">الأسئلة اللي طلعت قبل تجي بآخر الدور.</p>${swBtn('resetSeen', 'صفّر سجل الأسئلة المستخدمة', 'link')}${(P.bad || []).length ? swBtn('badReset', `رجّع الأسئلة المبلّغ عنها (${ltr(P.bad.length)})`, 'link') : ''}</section></div></div>`; },
};

/* ===================== شريط الفرق ===================== */
const baseScorebar = scorebar;
scorebar = function(active, flat){
  const top = Math.max(...S.teams.map(t => t.score)), lead = winnerIdx();
  return `<div class="scorebar sb3${flat ? ' flat' : ''}" style="--nt:${S.teams.length}">${S.teams.map((t, i) => `<div class="tcard${active === i ? ' on' : ''}" style="--tc:${TV[i]}">${tshield(i, t.name)}<span class="nm"><b>${esc(t.name)}</b><small>${S.streak && S.streak[i] >= 2 ? `${ic('fire')} ${ltr(S.streak[i])} ورا بعض` : active === i ? 'دورهم' : lead === i && top > 0 ? 'بالصدارة' : ''}</small></span><span class="sc${bump === i || bump === 'both' ? ' bump' : ''}" data-ti="${i}">${ltr(t.score)}</span></div>`).join('')}</div>`;
};

/* ===================== الافتتاح وتقديم الفقرة ===================== */
const tpl = h => { const t = document.createElement('template'); t.innerHTML = h; return t.content; };   // template ما يحمّل صور ولا مقاطع
const beamsH = '<div class="beams" aria-hidden="true"><i></i><i></i><i></i></div>';
const homeLink = '<button type="button" class="hicon" data-act="home" aria-label="الرئيسية، السهرة محفوظة">' + ic('back') + '</button>';
const stTop = (small, big) => `<header class="sttop">${homeLink}<div><small>${small}</small><i class="pg"><i style="width:${Math.round((S.r + (S.phase === 'roundEnd' ? 1 : 0)) / S.rounds.length * 100)}%"></i></i></div>${big || `<button type="button" class="hicon" data-act="menu" aria-label="قائمة المضيف">${ic('gear')}</button>`}</header>`;
function viewOpening(){
  return `<div class="screen st3 opening">${beamsH}<small class="opk">سهرة الفقرات</small><div class="opvs n${S.teams.length}">${S.teams.map((t, i) => `<div class="opt3" style="--tc:${TV[i]};--k:${i}">${tshield(i, t.name)}<h2>${esc(t.name)}</h2><p>${((P.players || [])[i] || []).map(esc).join('، ')}</p></div>`).join('<span class="vs" aria-hidden="true">ضد</span>')}</div>
    <p class="opi">${ltr(S.rounds.length)} فقرة${S.settings.wager ? ' ورهان ختام' : ''}</p><button type="button" class="hbtn gold xl" data-h="swGo">${ic('play')}<span>يلا نبدي</span></button></div>`;
}
const baseIntro = viewIntro;
viewIntro = function(){
  if (SW.open === S.id) return viewOpening();
  const d = tpl(baseIntro()), def = roundDef(), pick = s => { const e = d.querySelector(s); return e ? e.outerHTML : ''; }, how = d.querySelector('.howround');
  const act = [...d.querySelectorAll('.lobbybox,.verdict,[data-act="beginRound"],[data-act="skipRound"]')].filter(e => !e.parentElement || !e.parentElement.closest('.lobbybox')).map(e => e.outerHTML).join('');
  return `<div class="screen st3" style="--gc:${GCOL[def.group] || '#ffc23c'}">${stTop(`الجولة ${ltr(S.r + 1)} من ${ltr(S.rounds.length)}`)}${scorebar(null, true)}
    <section class="intro3">${beamsH}<span class="ihex">${roundIc(def.id)}</span><small>${def.group}</small><h2>${esc(plain(def.name))}${def.mult > 1 ? ` <em>${ltr('×' + def.mult)}</em>` : ''}</h2><p>${def.desc}</p></section>
    ${pick('.rules')}${how ? `<div class="how3"><b>شلون تنلعب</b><div>${how.innerHTML.replace(/<b class="hrt">.*?<\/b>/, '')}</div></div>` : ''}${pick('.starter')}<div class="act3">${act}</div></div>`;
};
const baseWheel = viewWheel;
viewWheel = function(){
  if (SW.open === S.id) return viewOpening();
  const d = tpl(baseWheel()), t = S.wh.team, slot = d.querySelector('.slot'), st = S.wh.spun ? RD[S.wh.choice] : null;
  return `<div class="screen st3 whl" style="--tc:${TV[t]};--gc:${TV[t]}">${stTop(`الجولة ${ltr(S.r + 1)} من ${ltr(S.rounds.length)}`)}${scorebar(t, true)}
    <section class="wh3"><div class="whm">${slot.outerHTML}</div><div class="whs">${st ? `<div class="intro3 pick" style="--gc:${GCOL[st.group] || '#ffc23c'}"><span class="ihex">${roundIc(st.id)}</span><small>الفقرة الجاية</small><h2>${esc(plain(st.name))}</h2><p>${st.desc}</p></div><button type="button" class="hbtn gold xl" data-act="whGo">${ic('play')}<span>يلا نلعبها</span></button>`
      : `<h2>الدور على <b>${esc(S.teams[t].name)}</b></h2><p>اسحبوا الذراع والبكرة تختار الفقرة.</p><button type="button" class="hbtn gold xl" data-act="whSpin" ${S.wh.spinning ? 'disabled' : ''}>${ic('undo')}<span>${S.wh.spinning ? 'تدور…' : 'اسحب الذراع'}</span></button>`}
      <small>باقي بالبكرة ${ltr(S.wh.opts.length)} فقرة${S.rounds.includes('hard') ? '، والجولة الصعبة بالختام' : ''}</small></div></section></div>`;
};

/* ===================== شاشة السؤال ===================== */
const baseQuestion = viewQuestion;
viewQuestion = function(){
  const c = S.cur, def = roundDef(), d = tpl(baseQuestion()), root = d.querySelector('.screen'), top = root.querySelector('.topline'), main = root.querySelector('.qmain'), row = root.querySelector('.qrow'), side = root.querySelector('.tside'), dots = root.querySelector('.dots');
  const qn = top.querySelector('.qn'), tim = root.querySelector('#timer'), to = root.querySelector('.tobtn'), sw = top.querySelector('.swapbtn');
  // رأس واحد: القائمة، الفقرة ورقم السؤال، التبديل، والوقت بالنص
  const h = tpl(`<header class="qh3" style="--gc:${GCOL[def.group] || '#ffc23c'}"><button type="button" class="hicon" data-act="menu" aria-label="قائمة المضيف">${ic('pause')}</button><span class="ri">${roundIc(def.id)}</span><div class="qhn"><b>${esc(plain(def.name))}</b><small>${qn ? qn.innerHTML : ''}</small></div><span class="qhs"></span></header>`).firstElementChild, slot = h.querySelector('.qhs');
  if (sw) { sw.className = 'hbtn sm line'; sw.innerHTML = `${ic('undo')}<span>بدّل</span>`; slot.append(sw); }
  if (to) { to.innerHTML = `${ic('clock')}<span>وقت مستقطع</span>`; slot.append(to); }
  if (tim) slot.append(tim);
  top.replaceWith(h); if (side) side.remove(); row.classList.remove('timed'); if (dots) h.after(dots);
  root.classList.add('sq3', 't-' + c.t); h.before(root.querySelector('.scorebar')); root.prepend(h);
  // أسئلة الخيارات: السؤال بجهة والخيارات والنتيجة بالجهة الثانية (بالشاشة العريضة)
  const card = main.querySelector(':scope > .qcard'), opts = main.querySelector(':scope > .opts,:scope > .choose');
  if (card && opts) { const b = document.createElement('div'); b.className = 'q3side'; [...main.children].forEach(e => { if (e !== card && !e.matches('.goldban,.pickban')) b.append(e); }); main.append(b); main.classList.add('two3'); }
  const lh = main.querySelector('.lifehead'); if (lh) lh.remove();
  const wrap = document.createElement('div'); wrap.append(root); return wrap.innerHTML;
};
// لما ينتقل الدور لفريق ثاني تمر لوحة باسمه (ما توقف اللعب ولا تاخذ ضغطات)
function turnBanner(){
  const c = S && !onHome && S.phase === 'question' && S.cur, a = c ? activeTeam() : null, k = c && a != null ? `${S.id}.${S.r}.${S.i}.${a}.${c.stage === 'steal' ? 's' : ''}` : '';
  if (!k || k === SW.turn) return; SW.turn = k; if (!HP.anim || P.test) return;
  const el = document.createElement('div'); el.className = 'tban'; el.setAttribute('aria-hidden', 'true'); el.style.setProperty('--tc', TV[a]); el.innerHTML = `${tshield(a, S.teams[a].name)}<b>${c.stage === 'steal' ? 'سرقة' : 'دور'} ${esc(S.teams[a].name)}</b>`; document.body.append(el); setTimeout(() => el.remove(), 1500);
}

/* ===================== نهاية الجولة والختام ===================== */
const s3rank = () => S.teams.map((t, i) => i).sort((a, b) => S.teams[b].score - S.teams[a].score);
viewRoundEnd = function(){
  const def = roundDef(), wn = wheelNeeded(S.r + 1), nx = RD[S.rounds[S.r + 1]], nt = (S.r + 1) % S.teams.length, mx = Math.max(1, ...S.teams.map(t => t.score));
  return `<div class="screen st3">${stTop(`خلصت الجولة ${ltr(S.r + 1)} من ${ltr(S.rounds.length)}`)}
    <section class="re3"><small>${esc(plain(def.name))}</small><h2>${leaderLine()}</h2><ol class="rk3">${s3rank().map((i, k) => { const t = S.teams[i]; return `<li style="--tc:${TV[i]};--w:${Math.max(8, t.score / mx * 100)}%;--k:${k}"><span class="n">${ltr(k + 1)}</span>${tshield(i, t.name)}<span class="tx"><b>${esc(t.name)}</b><small>${ltr(t.correct)} جواب صح</small></span><span class="sc" data-ti="${i}">${ltr(t.score)}</span></li>`; }).join('')}</ol></section>
    ${wn ? `<div class="nx3" style="--gc:${TV[nt]}"><span class="ihex">${ic('undo')}</span><div><small>الجولة الجاية</small><h3>${esc(S.teams[nt].name)} يسحب البكرة</h3></div></div>` : `<div class="nx3" style="--gc:${GCOL[nx.group] || '#ffc23c'}"><span class="ihex">${roundIc(nx.id)}</span><div><small>الجولة الجاية</small><h3>${esc(plain(nx.name))}${nx.mult > 1 ? ` ${ltr('×' + nx.mult)}` : ''}</h3><p>${nx.desc}</p></div></div>`}
    <button type="button" class="hbtn gold xl" data-act="nextRound">${ic('play')}<span>${wn ? 'إلى البكرة' : 'الجولة الجاية'}</span></button></div>`;
};
viewEnd = function(){
  const w = winnerIdx(), tie = w < 0, r = s3rank(), gap = leadGap(S.teams.map(t => t.score)), lg = league().some(g => g.id === S.id) ? leagueLine(Date.now()).replace('🏆 ', '') : '', st = topStars();
  return `<div class="screen st3 end3" style="--gc:${tie ? '#ffc23c' : TV[w]};--tc:${tie ? '#ffc23c' : TV[w]}"><section class="fin3">${beamsH}<small>ختام السهرة</small>
      <div class="pod3">${(S.teams.length === 2 ? [0, 1] : [1, 0, 2]).map(k => { const i = r[k], t = S.teams[i], win = !tie && k === 0; return `<div class="pp3 p${tie ? 1 : k}" style="--tc:${TV[i]}">${win ? `<span class="crown">${ic('crown')}</span>` : ''}${tshield(i, t.name)}<b>${esc(t.name)}</b><span class="bl"><span class="sc" data-ti="${i}">${ltr(t.score)}</span><small>${ltr(t.correct)} صح</small></span></div>`; }).join('')}</div>
      <h2>${tie ? 'تعادل!' : `فاز ${esc(S.teams[w].name)}!`}</h2><p>${tie ? 'تحتاجون جولة ثأر.' : `بفارق ${ltr(fmt(gap))} نقطة`}</p></section>
    ${st.length ? `<section class="stars3"><h3>نجوم السهرة</h3>${st.map(([k, n], i) => `<div style="--tc:${TV[pteam(k)]}"><span class="n">${ltr(i + 1)}</span><b>${esc(pname(k))}</b><span>${ltr(n)} ${ic('star')}</span></div>`).join('')}</section>` : ''}
    ${lg ? `<p class="lg3">${ic('cup')} ${esc(lg)}</p>` : ''}
    <div class="act3 row"><button type="button" class="hbtn gold xl" data-act="again">${ic('undo')}<span>جولة ثأر</span></button><button type="button" class="hbtn line" data-act="card" data-id="${S.id}"><span>صورة النتيجة</span></button><button type="button" class="hbtn line" data-act="newSetup"><span>سهرة جديدة</span></button></div></div>`;
};

/* ===================== الأصوات والأزرار ===================== */
const baseSfx = sfx, SFX_MAP = {win:'right', lose:'wrong', fanfare:'fanfare', tap:'tap', life:'power', swap:'swap', reveal:'q', buzz:'buzz', bell:'count', tick:'tick'};
sfx = function(k){ if (k === 'win' || k === 'lose' || k === 'fanfare') flashFx(k); if (SFX_MAP[k]) hsfx(SFX_MAP[k]); else baseSfx(k); };
const baseEndConf = render;
render = function(){ baseEndConf(); const on = !onHome && !!S; document.body.classList.toggle('show3', on); if (on) turnBanner(); };
Object.assign(H.act, {
  swTab(v){ SW.tab = v; SW.edit = false; hsfx('nav'); draw(); }, swEdit(){ SW.edit = !SW.edit; hsfx('tap'); draw(); },
  swAll(v){ const ids = shRounds().map(r => r.id); P.rounds = ROUNDS.map(r => r.id).filter(id => ids.includes(id) ? v === '1' : P.rounds.includes(id)); savePrefs(); hsfx('tap'); draw(); },
  swGrp(g){ const ids = shRounds().filter(r => r.group === g).map(r => r.id), all = ids.every(id => P.rounds.includes(id)); P.rounds = ROUNDS.map(r => r.id).filter(id => ids.includes(id) ? !all : P.rounds.includes(id)); savePrefs(); hsfx('tap'); draw(); },
  swGo(){ SW.open = 0; hsfx('event'); render(); scrollTo(0, 0); },
});
// الافتتاح يطلع بس لما تبدي سهرة جديدة من الزر
const baseNewGame = newGame;
newGame = function(s, n){ const want = SW.click; SW.click = false; SW.turn = ''; baseNewGame(s, n); if (want) { SW.open = S.id; hsfx('fanfare'); render(); } };
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-act="start"],[data-act="again"]'); SW.click = !!b; }, true);
