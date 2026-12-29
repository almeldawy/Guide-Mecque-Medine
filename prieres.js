/* Horaires des prières de La Mecque et de Médine, calculés hors connexion
   Méthode Umm al-Qura (calendrier officiel saoudien) : fajr à 18,5° sous l'horizon,
   ʿichâ’ 90 minutes après le maghrib (120 minutes pendant le Ramadan), ʿasr à l'ombre simple. Fuseau UTC+3. */
window.PRIERES = (() => {
  const VILLES_P = { mecque: { nom: "La Mecque", lat: 21.4225, lng: 39.8262 }, medine: { nom: "Médine", lat: 24.4672, lng: 39.6111 } };
  const rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI;
  const sin = d => Math.sin(rad(d)), cos = d => Math.cos(rad(d)), tan = d => Math.tan(rad(d));
  const acos = x => deg(Math.acos(Math.max(-1, Math.min(1, x)))), atan2 = (y, x) => deg(Math.atan2(y, x)), asin = x => deg(Math.asin(x));
  const fix = (a, b) => { a = a - b * Math.floor(a / b); return a < 0 ? a + b : a; };
  function jour(y, m, d) { if (m <= 2) { y--; m += 12; } const A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4); return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5; }
  function soleil(jd) {
    const D = jd - 2451545.0, g = fix(357.529 + 0.98560028 * D, 360), q = fix(280.459 + 0.98564736 * D, 360);
    const L = fix(q + 1.915 * sin(g) + 0.020 * sin(2 * g), 360), e = 23.439 - 0.00000036 * D;
    const RA = fix(atan2(cos(e) * sin(L), cos(L)) / 15, 24);
    return { dec: asin(sin(e) * sin(L)), eqt: q / 15 - RA };
  }
  function calc(ville, date) {
    const v = VILLES_P[ville], tz = 3, y = date.getFullYear(), mo = date.getMonth() + 1, d = date.getDate();
    const jd = jour(y, mo, d) - v.lng / (15 * 24);
    const midi = t => fix(12 - soleil(jd + t).eqt, 24);
    const angle = (a, t, ccw) => { const s = soleil(jd + t), z = midi(t); const T = acos((-sin(a) - sin(s.dec) * sin(v.lat)) / (cos(s.dec) * cos(v.lat))) / 15; return z + (ccw ? -T : T); };
    const asr = t => { const s = soleil(jd + t); const a = -deg(Math.atan(1 / (1 + tan(Math.abs(v.lat - s.dec))))); return angle(a, t); };
    let T = { fajr: 5, lever: 6, dhuhr: 12, asr: 13, maghrib: 18, isha: 18 };
    for (let i = 0; i < 2; i++) {
      T = { fajr: angle(18.5, T.fajr / 24, true), lever: angle(0.833, T.lever / 24, true), dhuhr: midi(T.dhuhr / 24),
            asr: asr(T.asr / 24), maghrib: angle(0.833, T.maghrib / 24) };
    }
    const ram = ramadan(date);
    T.isha = T.maghrib + (ram ? 120 : 90) / 60;
    const res = {};
    for (const k in T) { const h = T[k] + tz - v.lng / 15; res[k] = Math.ceil(fix(h, 24) * 60 - 1e-6); }
    res.isha = res.maghrib + (ram ? 120 : 90);
    return res;
  }
  function ramadan(date) {
    try { const m = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", { month: "numeric" }).format(date); return parseInt(m, 10) === 9; } catch (e) { return false; }
  }
  /* noms des mois écrits ici : certains téléphones Android ne les connaissent pas (« 20 juillet 1448 av. J.-C. ») */
  const MOIS_H = ["muharram", "safar", "rabîʿ al-awwal", "rabîʿ ath-thânî", "jumâdâ al-ûlâ", "jumâdâ ath-thâniya", "rajab", "chaʿbân", "ramadan", "chawwâl", "dhû al-qaʿda", "dhû al-hijja"];
  function hijri(date) {
    try {
      const p = {}; new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", { day: "numeric", month: "numeric", year: "numeric" }).formatToParts(date).forEach(x => { p[x.type] = parseInt(x.value, 10); });
      return p.year > 1300 && p.year < 1700 && MOIS_H[p.month - 1] ? p.day + " " + MOIS_H[p.month - 1] + " " + p.year + " H" : "";
    } catch (e) { return ""; }
  }
  const hm = m => { m = Math.floor(((m % 1440) + 1440) % 1440); return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"); };
  /* heure actuelle en Arabie saoudite (UTC+3), en minutes depuis minuit, et date saoudienne */
  function maintenant() { const n = new Date(), u = n.getTime() + n.getTimezoneOffset() * 60000, s = new Date(u + 3 * 3600000); return { date: s, min: s.getHours() * 60 + s.getMinutes() + s.getSeconds() / 60 }; }
  return { VILLES_P, calc, hijri, hm, maintenant, ramadan };
})();
