/* الصوت: مؤثرات غنية وموسيقى قوائم، كلها تنعزف بالكود. مستوى المؤثرات والموسيقى منفصلين */
const SND = {fx:null, mu:null, noise:null, loop:null, next:0, step:0, amb:null};
function sndInit(){
  try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch(e) { return false; }
  if (!SND.fx) { SND.fx = ac.createGain(); SND.fx.connect(ac.destination); SND.mu = ac.createGain(); SND.mu.connect(ac.destination); sndVol(); }
  return true;
}
function sndVol(){ if (!SND.fx) return; SND.fx.gain.value = P.sound ? Math.pow(HP.vS / 100, 1.5) * 1.3 : 0; SND.mu.gain.value = P.sound && P.music !== false ? Math.pow(HP.vM / 100, 1.5) * 1.3 : 0; }
// المؤثرات والموسيقى القديمة تمر من هنا هم، فتتبع نفس المستوى
window.sfxBus = () => { sndInit(); return SND.fx || ac.destination; };
window.musBus = () => { sndInit(); return SND.mu || ac.destination; };
function tone(f, at, d, {type = 'triangle', v = .2, to = 0, out = SND.fx, a = .008} = {}){
  const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(out); o.start(t); o.stop(t + d + .03);
}
function hiss(at, d, {v = .15, f = 2000, to = 0, q = 1, type = 'bandpass', out = SND.fx} = {}){
  if (!SND.noise) { SND.noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const b = SND.noise.getChannelData(0); for (let i = 0; i < b.length; i++) b[i] = Math.random() * 2 - 1; }
  const t = ac.currentTime + at, s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = SND.noise; s.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + d);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + d * .3); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(b).connect(g).connect(out); s.start(t); s.stop(t + d + .05);
}
const chord = (fs, at, d, o) => fs.forEach(f => tone(f, at, d, o));
const FX = {
  tap(){ tone(620, 0, .07, {v:.14}); tone(930, .03, .07, {v:.1}); },
  nav(){ hiss(0, .16, {v:.07, f:900, to:3200}); tone(520, .02, .09, {v:.09}); },
  back(){ hiss(0, .14, {v:.06, f:2800, to:800}); },
  turn(){ hiss(0, .35, {v:.12, f:400, to:2600}); tone(392, .12, .18, {v:.18}); tone(587, .24, .28, {v:.2}); },
  q(){ hiss(0, .22, {v:.08, f:600, to:4000}); tone(784, .1, .16, {v:.13}); },
  event(){ hiss(0, .7, {v:.2, f:200, to:5000}); tone(110, 0, .7, {type:'sawtooth', v:.1, to:220}); [523, 659, 784, 1047].forEach((f, i) => tone(f, .5 + i * .07, .4, {v:.15})); hiss(.72, .5, {v:.12, f:7000, type:'highpass'}); },
  tick(){ tone(1150, 0, .05, {type:'square', v:.05}); tone(90, 0, .1, {type:'sine', v:.3, to:50}); },
  right(){ [659, 880, 1319].forEach((f, i) => tone(f, i * .075, .3, {v:.18})); tone(330, 0, .3, {type:'sine', v:.18}); },
  big(){ [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * .06, .5, {v:.17})); chord([262, 392], 0, .7, {type:'sine', v:.16}); hiss(.25, .7, {v:.1, f:6000, type:'highpass'}); },
  wrong(){ tone(220, 0, .26, {type:'sawtooth', v:.09, to:150}); tone(165, .14, .42, {type:'sawtooth', v:.09, to:98}); tone(70, 0, .3, {type:'sine', v:.3, to:40}); },
  buzz(){ tone(140, 0, .5, {type:'square', v:.09}); tone(147, 0, .5, {type:'sawtooth', v:.08}); },
  swap(){ hiss(0, .3, {v:.12, f:3500, to:700}); tone(440, .05, .1, {v:.12}); tone(660, .14, .14, {v:.12}); },
  power(){ tone(330, 0, .35, {type:'sine', v:.2, to:1320}); tone(1320, .2, .25, {v:.12}); hiss(.1, .3, {v:.07, f:5000}); },
  count(){ tone(440, 0, .16, {v:.22}); }, go(){ chord([880, 1109, 1319], 0, .5, {v:.14}); },
  fanfare(){ [[523, 0], [523, .14], [784, .28]].forEach(([f, t]) => chord([f, f * 1.25], t, .22, {v:.12})); chord([659, 784, 1047], .44, .8, {v:.13}); },
  victory(){ [[523, 0], [659, .13], [784, .26], [1047, .39]].forEach(([f, t]) => chord([f, f * 1.5], t, .22, {v:.12})); chord([523, 659, 784, 1047], .56, 1.6, {v:.12}); tone(131, .56, 1.6, {type:'sine', v:.25}); for (let i = 0; i < 6; i++) hiss(.56 + i * .11, .1, {v:.12, f:3000}); hiss(.56, 1.4, {v:.1, f:7000, type:'highpass'}); },
  defeat(){ [392, 349, 311, 262].forEach((f, i) => tone(f, i * .24, .42, {v:.16, type:i === 3 ? 'sawtooth' : 'triangle', to:i === 3 ? 196 : 0})); tone(65, .72, .9, {type:'sine', v:.3}); },
  unlock(){ [784, 988, 1175, 1568].forEach((f, i) => tone(f, i * .09, .5, {v:.14})); hiss(.2, .8, {v:.08, f:8000, type:'highpass'}); },
};
function hsfx(k){ if (!P.sound || !HP.vS) return; try { if (sndInit() && FX[k]) FX[k](); } catch(e){} }

/* موسيقى القوائم: إيقاع هادي بمقام حجاز، تسكت أول ما تبدي المباراة */
const AMB_B = [146.83, 146.83, 155.56, 130.81], AMB_L = [0, 4, 7, 5, 4, 1, 0, -1, 0, 4, 5, 7, 8, 7, 4, 1];
function ambStep(i){
  const at = Math.max(0, SND.next - ac.currentTime), bar = Math.floor(i / 16) % 4, k = i % 16, o = {out:SND.amb}, root = AMB_B[bar];
  if (k % 8 === 0) tone(root / 2, at, 1.5, {...o, type:'sine', v:.32, a:.05});
  if (k === 0) chord([root, root * 1.498, root * 2], at, 3.2, {...o, v:.05, a:.5, type:'sawtooth'});
  if (k === 0 || k === 6 || k === 10) tone(150, at, .16, {...o, type:'sine', v:.3, to:60});
  if (k === 4 || k === 12) hiss(at, .09, {out:SND.amb, v:.09, f:2400});
  if (k % 2 === 0) hiss(at, .04, {out:SND.amb, v:.03, f:8000, type:'highpass'});
  if (Math.floor(i / 16) % 8 >= 2 && k % 2 === 0 && (k * 7 + bar * 3) % 5 !== 0) { const n = AMB_L[(k + bar * 4) % 16]; if (n >= 0) tone(293.66 * Math.pow(2, n / 12), at, .42, {...o, v:.075}); }
}
function ambient(on){
  on = on && P.sound && P.music !== false && HP.vM > 0 && !document.hidden && ac && ac.state === 'running';
  if (!on) { if (SND.loop) { clearInterval(SND.loop); SND.loop = null; const g = SND.amb; if (g) { g.gain.setTargetAtTime(0, ac.currentTime, .15); setTimeout(() => { try { g.disconnect(); } catch(e){} }, 900); } } return; }
  if (SND.loop || !sndInit()) return;
  SND.amb = ac.createGain(); SND.amb.gain.value = .55; SND.amb.connect(SND.mu); SND.next = ac.currentTime + .1; SND.step = 0;
  SND.loop = setInterval(() => { if (SND.next < ac.currentTime - .5) SND.next = ac.currentTime + .05; while (SND.next < ac.currentTime + .6) { ambStep(SND.step++); SND.next += .2; } }, 250);
}
document.addEventListener('visibilitychange', () => ambient(!document.hidden && onHome && !M));
document.addEventListener('pointerdown', () => { if (sndInit()) setTimeout(() => ambient(onHome && !M), 60); }, {passive:true});
