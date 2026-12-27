/* تشغيل الواجهة الجديدة: نركّب تعديلات الأسئلة، وننقل الستايل مرة وحدة، ونرسم */
THEMES.unshift(['arena', 'المسرح', ['#0b1126', '#ffc23c', '#ff4d8d', '#27e0d0']]);
if (P.v3 !== 2) { P.v3 = 2; P.theme = 'arena'; savePrefs(); }     // أول مرة بالنسخة الجديدة: السهرة تلبس ستايل المسرح. بعدها يتغير من الإعدادات
const baseWd = wdInstall, baseGeo = geoInstall;
wdInstall = function(l){ baseWd(l); qedApply(); }; geoInstall = function(g){ baseGeo(g); qedApply(); NAV.cc = null; };
qedApply();
if (!S) { try { boot({}); } catch(e) {} }                      // سهرة محفوظة بيها سؤال من إضافات المدير تنفتح هسه
draw();
