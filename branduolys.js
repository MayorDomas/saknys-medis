'use strict';
// Šaknų branduolys: medis, ryšys su varikliu, kasimas. Medis saugomas tik šiame įrenginyje (localStorage).
// ---------- pagalbinės ----------
const h = (zyma, savybes, ...vaikai) => {
  const e = document.createElement(zyma);
  for (const [k, v] of Object.entries(savybes || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k === 'style') Object.assign(e.style, v);
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const v of vaikai.flat()) {
    if (v == null || v === false) continue;
    e.append(v instanceof Node ? v : document.createTextNode(String(v)));
  }
  return e;
};
const piktograma = (s) => { const t = document.createElement('template'); t.innerHTML = s.trim(); return t.content.firstChild; }; // tik mūsų pačių konstantos
const rc = (el, ...v) => el.replaceChildren(...v.flat().filter((x) => x != null && x !== false && x !== ''));
const miegoti = (ms) => new Promise((r) => setTimeout(r, ms));
const LS = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* privatus režimas */ } },
};
// Efektai rodomi visada. Kam nuo judesių svaigsta galva, gali įjungti „Ramesni“ nustatymuose.
const ramiai = { get matches() { return LS.get('saknys.ramiai') === '1'; } };
document.body.classList.toggle('ramiai', ramiai.matches);
document.documentElement.classList.toggle('dideles', LS.get('saknys.raides') === '1');
class Klaida extends Error {}
const frac = (x) => Math.abs(x - Math.trunc(x));

// kirilica lotyniškai, kad vardai būtų perskaitomi
const KIR = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'jo', ж: 'ž', з: 'z', и: 'i', і: 'i', й: 'j', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'ch', ц: 'c', ч: 'č', ш: 'š', щ: 'šč', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'ju', я: 'ja', ѣ: 'e', ѳ: 'f', ѵ: 'i' };
const lotyniskai = (s) => (/[Ѐ-ӿ]/.test(s) ? [...s].map((c) => {
  const m = c.toLowerCase();
  if (!(m in KIR)) return c;
  const l = KIR[m];
  return c === m ? l : l.charAt(0).toUpperCase() + l.slice(1);
}).join('') : s);

// įrašo žmonės
const parasyta = (a) => [a.vardas, a.pavarde].filter(Boolean).join(' ');
const vardasR = (a) => a.vardas_lt || lotyniskai(a.vardas || '');
const pavardeR = (a) => a.pavarde_lt || lotyniskai(a.pavarde || '');
const lietuviskai = (a) => [vardasR(a), pavardeR(a)].filter(Boolean).join(' ');
const pagrindinis = (ir) => {
  for (const v of ['krikštijamasis', 'mirusysis', 'jaunikis']) { const a = (ir.asmenys || []).find((x) => x.vaidmuo === v); if (a) return a; }
  return (ir.asmenys || []).find((x) => x.vaidmuo !== 'kunigas');
};

// medžio žmonės: karta 0 – tu; tėvas nr*2, motina nr*2+1
const aid = (a) => `${a.karta}-${a.nr}`;
const tevoId = (a) => `${a.karta + 1}-${a.nr * 2}`;
const motinosId = (a) => `${a.karta + 1}-${a.nr * 2 + 1}`;
const pilnas = (a) => [a.vardas, a.pavarde].filter(Boolean).join(' ');
const galimaKasti = (a) => !!a.vardas && !!a.pavarde && !a.krikstas;
const metuTekstas = (a) => (a.metai == null ? 'metai nežinomi' : a.paklaida > 3 ? `apie ${a.metai} m.` : `${a.metai} m.`);
const inicialai = (a) => (a.vardas || '').slice(0, 1) + (a.pavarde || '').slice(0, 1);
// Orbitos centras – seniausias giminaitis, kurį žmogus prisimena. seima.saknis sako, kas jis tau:
// karta (1 tėtis/mama, 2 senelis…) ir nr (bitai nuo tavęs: 0 tėčio pusė, 1 mamos), puse=false – pusė nežinoma.
const saknis = () => S.seima.saknis || { karta: 0, nr: 0, puse: true };
const kartaNuoTaves = (a) => saknis().karta + a.karta;
const nrNuoTaves = (a) => saknis().nr * 2 ** a.karta + a.nr;
const KARTOS = [null, ['tėtis', 'mama'], ['senelis', 'močiutė'], ['prosenelis', 'prosenelė'], ['proprosenelis', 'proprosenelė']];
const moteris = (a) => (a.karta > 0 ? a.nr % 2 === 1 : saknis().karta > 0 ? saknis().nr % 2 === 1 : a.lytis === 'm');
const kartosZodis = (g, m) => (KARTOS[g] ? KARTOS[g][m ? 1 : 0] : `${m ? 'protėvė' : 'protėvis'} prieš ${g} kartas`);
const rysys = (a) => {
  const g = kartaNuoTaves(a);
  if (a.karta === 0) return g === 0 ? 'nuo čia pradedam' : `${kartosZodis(g, moteris(a))} · nuo čia kasame`;
  return kartosZodis(g, moteris(a));
};
// „Kas jis tau?“ – paprastais žodžiais
const kasTau = (a) => (kartaNuoTaves(a) === 0 ? 'Tai tu' : 'Tavo ' + kartosZodis(kartaNuoTaves(a), moteris(a)));
// tėčio mamos tėtis: kiekvienas bitas nuo tavęs – 0 tėtis, 1 mama
const keliasZodziais = (g, n) => {
  const z = [];
  for (let i = g - 1; i >= 0; i--) z.push(Math.floor(n / 2 ** i) % 2);
  return z.map((b, i) => (i === z.length - 1 ? (b ? 'mama' : 'tėtis') : b ? 'mamos' : 'tėčio')).join(' ');
};
const kelias = (a) => {
  const g = kartaNuoTaves(a), sk = saknis();
  if (g < 2 || sk.puse === false) return '';
  if (sk.tikPuse) return (Math.floor(sk.nr / 2 ** (sk.karta - 1)) ? 'mamos' : 'tėčio') + ' pusė';
  return keliasZodziais(g, nrNuoTaves(a));
};
const kilm = (v) => {
  for (const [g, k] of [['ias', 'io'], ['ys', 'io'], ['is', 'io'], ['as', 'o'], ['us', 'aus'], ['ė', 'ės'], ['a', 'os']]) if (v && v.endsWith(g)) return v.slice(0, -g.length) + k;
  return v || '';
};
const MENESIU = ['sausio', 'vasario', 'kovo', 'balandžio', 'gegužės', 'birželio', 'liepos', 'rugpjūčio', 'rugsėjo', 'spalio', 'lapkričio', 'gruodžio'];
const datosZodziais = (d) => {
  const m = /^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?/.exec(d || '');
  if (!m) return '';
  let t = m[1] + ' m.';
  if (m[2] && +m[2] >= 1 && +m[2] <= 12) { t += ' ' + MENESIU[+m[2] - 1]; if (m[3] && +m[3] >= 1) t += ' ' + +m[3] + ' d.'; }
  return t;
};
const naujasAsmuo = (o) => ({ karta: 0, nr: 0, vardas: '', pavarde: '', lytis: 'v', metai: null, paklaida: 3, vieta: '', parapija: '', lygis: null, krikstas: null, atmesti: [], nerasta: false, ...o });
const zmoniu = (n) => (n % 10 === 1 && n % 100 !== 11 ? 'žmogus' : n % 10 === 0 || (n % 100 >= 11 && n % 100 <= 19) ? 'žmonių' : 'žmonės');

// spalvos
const SP = { kremas: '240,234,216', metu: '130,181,153', alyva: '132,132,227', alyvaSv: '184,184,250', molis: '178,166,103', rukas: '222,242,232' };
const lygioRGB = (l) => ({ tikra: SP.metu, tikėtina: SP.molis, hipotezė: SP.alyvaSv })[l] || SP.kremas;
const rgba = (c, a) => `rgba(${c},${a})`;

// ---------- būsena ----------
// Patikrina medį iš atminties arba iš atsarginės kopijos failo. Netinkamus žmones praleidžia.
const tikrintiSeima = (d) => {
  if (!d || typeof d !== 'object' || !d.asmenys || typeof d.asmenys !== 'object') return null;
  const t = (v, n) => String(v == null ? '' : v).slice(0, n), sv = (v) => (Number.isFinite(v) ? Math.round(v) : null), asm = {};
  for (const a of Object.values(d.asmenys).slice(0, 4000)) {
    if (!a || !Number.isInteger(a.karta) || !Number.isInteger(a.nr) || a.karta < 0 || a.karta > 30 || a.nr < 0 || a.nr >= 2 ** a.karta) continue;
    asm[`${a.karta}-${a.nr}`] = { ...naujasAsmuo({}), ...a, vardas: t(a.vardas, 120), pavarde: t(a.pavarde, 120), vieta: t(a.vieta, 160), parapija: t(a.parapija, 160), prisiminimas: t(a.prisiminimas, 600),
      metai: sv(a.metai), paklaida: sv(a.paklaida) || 3, lytis: a.lytis === 'm' ? 'm' : 'v', atmesti: Array.isArray(a.atmesti) ? a.atmesti.filter(Number.isInteger) : [], krikstas: a.krikstas && typeof a.krikstas === 'object' ? a.krikstas : null };
  }
  const s0 = d.saknis, sk = s0 && Number.isInteger(s0.karta) && Number.isInteger(s0.nr) && s0.karta >= 0 && s0.karta <= 6 && s0.nr >= 0 && s0.nr < 2 ** s0.karta ? { karta: s0.karta, nr: s0.nr, puse: s0.puse !== false, tikPuse: !!s0.tikPuse } : null;
  const tarp = {};
  if (d.tarp && typeof d.tarp === 'object') for (const [g, x] of Object.entries(d.tarp)) if (/^[0-6]$/.test(g) && x) tarp[g] = { vardas: t(x.vardas, 120), pavarde: t(x.pavarde, 120), metai: sv(x.metai) };
  return { asmenys: asm, pavyzdys: !!d.pavyzdys, tarp, ...(sk ? { saknis: sk } : {}) };
};
const ikeltiSeima = () => {
  try { return tikrintiSeima(JSON.parse(LS.get('saknys.seima') || 'null')) || { asmenys: {}, pavyzdys: false, tarp: {} }; } catch { return { asmenys: {}, pavyzdys: false, tarp: {} }; }
};
const S = {
  seima: ikeltiSeima(), pasirinktas: null, ekranas: 'medis',
  kasamas: null, zingsniai: [], lapas: null, lapoVaizdas: null, irasai: [], skaitoma: false,
  radinys: null, radinioVaizdas: null, pranesimas: null, patsToliau: false,
  blyksnis: 0, blyksnioId: null, darbas: null, prisijungimoZinute: '',
};
S.pasirinktas = S.seima.asmenys['0-0'] ? '0-0' : null;
const issaugoti = () => LS.set('saknys.seima', JSON.stringify(S.seima));
const tuscia = () => Object.keys(S.seima.asmenys).length === 0;
const gyliausia = () => Math.max(0, ...Object.values(S.seima.asmenys).map((a) => a.karta));
const seniausi = () => { const m = Object.values(S.seima.asmenys).map((a) => a.metai).filter((x) => x != null); return m.length ? Math.min(...m) : null; };

// ---------- ryšys su varikliu ----------
if (!LS.get('saknys.irenginys')) LS.set('saknys.irenginys', [...crypto.getRandomValues(new Uint8Array(16))].map((x) => x.toString(16).padStart(2, '0')).join(''));
const IRENGINYS = LS.get('saknys.irenginys') || '';
const V = {
  raktas: LS.get('saknys.raktas') || '',
  busena: null, veikia: false, talpykla: new Map(),
  async uzklausa(kelias, o = {}) {
    let r;
    try {
      r = await fetch(kelias, { ...o, headers: { ...(o.headers || {}), Authorization: 'Bearer ' + this.raktas, 'X-Irenginys': IRENGINYS } });
    } catch (e) {
      if (e && e.name === 'AbortError') throw e;
      throw new Klaida('Nepavyko susisiekti su Šaknų kompiuteriu. Gal jis išjungtas arba nėra interneto?');
    }
    if (r.status === 401) { atsijungti('Slaptažodis pasikeitė. Prisijunk iš naujo.'); throw new Klaida('Reikia prisijungti.'); }
    return r;
  },
  async patikrinti() {
    try {
      const r = await this.uzklausa('/busena', { signal: AbortSignal.timeout ? AbortSignal.timeout(8000) : undefined });
      this.veikia = r.ok;
      if (r.ok) this.busena = await r.json();
    } catch { this.veikia = false; }
    return this.veikia;
  },
  async *srautas(kelias, kunas, signal, failas) {
    const antr = failas ? { 'X-Failas': encodeURIComponent(failas) } : { 'Content-Type': 'application/json' };
    const r = await this.uzklausa(kelias, { method: 'POST', body: kunas, headers: antr, signal });
    if (r.status === 429) throw new Klaida('Šią valandą jau daug kasei. Pailsėk ir grįžk vėliau.');
    if (r.status === 413) throw new Klaida('Per didelis failas (daugiausia 40 MB).');
    if (!r.ok || !r.body) throw new Klaida('Šaknų kompiuteris atsisakė užduoties. Bandyk dar kartą.');
    const skaitytuvas = r.body.getReader();
    const dek = new TextDecoder();
    let buf = '';
    for (;;) {
      const { value, done } = await skaitytuvas.read();
      if (done) break;
      buf += dek.decode(value, { stream: true });
      let i;
      while ((i = buf.indexOf('\n')) >= 0) {
        const l = buf.slice(0, i).trim();
        buf = buf.slice(i + 1);
        if (l) { try { yield JSON.parse(l); } catch { /* neišbaigta eilutė */ } }
      }
    }
    if (buf.trim()) { try { yield JSON.parse(buf); } catch { /* nieko */ } }
  },
  kasti(a, pavyzdys, signal) {
    if (pavyzdys) return PVZ.kasti(a, signal);
    const d = { vardas: a.vardas, pavarde: a.pavarde, paklaida: a.paklaida, vieta: a.vieta, parapija: a.parapija, lytis: a.lytis, atmesti: a.atmesti || [], pavyzdys };
    if (a.metai != null) d.metai = a.metai;
    return this.srautas('/kasti', JSON.stringify(d), signal);
  },
  skaityti(failas, signal) { return this.srautas('/skaityti', failas, signal, failas.name || 'lapas.jpg'); },
  async vaizdas(id) {
    if (S.seima.pavyzdys && S.ekranas !== 'skaityti') return PVZ.vaizdas(id);
    if (this.talpykla.has(id)) return this.talpykla.get(id);
    try {
      const r = await this.uzklausa('/lapai/' + encodeURIComponent(id));
      if (!r.ok) return null;
      const u = URL.createObjectURL(await r.blob());
      this.talpykla.set(id, u);
      return u;
    } catch { return null; }
  },
  async ieskoti(q) {
    try { const r = await this.uzklausa('/zmones?pavyzdys=0&q=' + encodeURIComponent(q)); return r.ok ? ((await r.json()).zmones || []) : []; } catch { return []; }
  },
};

// Pavyzdinė šeima: lapai dirbtiniai, bet juos AI perskaitė iš tikrųjų. Čia paleidžiamas to skaitymo įrašas,
// todėl pavyzdį be slaptažodžio gali išbandyti kiekvienas.
const PVZ = {
  d: null,
  async duoti() {
    if (!this.d) {
      let r;
      try { r = await fetch('pavyzdys/pavyzdys.json'); } catch { throw new Klaida('Nepavyko atsisiųsti pavyzdžio. Patikrink internetą.'); }
      if (!r.ok) throw new Klaida('Nepavyko atsisiųsti pavyzdžio.');
      this.d = await r.json();
    }
    return this.d;
  },
  async vaizdas(id) { const l = (await this.duoti()).lapai.find((x) => x.id === id); return l ? l.vaizdas : null; },
  async *kasti(a, signal) {
    const d = await this.duoti();
    const lauk = async (ms) => { await miegoti(ramiai.matches ? ms / 3 : ms); if (signal && signal.aborted) throw new DOMException('', 'AbortError'); };
    yield { rusis: 'zingsnis', tekstas: 'Ieškau knygos pagal metus ir parapiją' };
    await lauk(1100);
    const r = d.radiniai[pilnas(a)], l = r && d.lapai.find((x) => x.id === r.lapas_id);
    if (!r || (a.atmesti || []).includes(r.irasas_id)) {
      yield { rusis: 'zingsnis', tekstas: 'Pavyzdinėse knygose tų metų lapų nebėra' };
      await lauk(1200);
      yield { rusis: 'baigta', rasta: false, lapu: 0 };
      return;
    }
    yield { rusis: 'lapas', lapas_id: l.id, knyga: l.knyga, puslapis: l.puslapis };
    await lauk(2000);
    for (const ir of l.irasai) {
      yield { rusis: 'irasas', irasas: ir, tinka: JSON.stringify(ir.ribos) === JSON.stringify(r.ribos) };
      await lauk(1500);
    }
    yield { rusis: 'perskaityta', lapas_id: l.id };
    await lauk(700);
    yield { rusis: 'radinys', radinys: r };
    yield { rusis: 'baigta', rasta: true, lapu: 1 };
  },
};

async function prisijungti(slaptazodis) {
  let r;
  try {
    r = await fetch('/prisijungti', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ slaptazodis }) });
  } catch { throw new Klaida('Nepavyko susisiekti su Šaknų kompiuteriu.'); }
  let d = {};
  try { d = await r.json(); } catch { /* ne JSON */ }
  if (!r.ok || !d.raktas) throw new Klaida(d.klaida || 'Nepavyko prisijungti.');
  V.raktas = d.raktas;
  LS.set('saknys.raktas', d.raktas);
  S.prisijungimoZinute = '';
}
function atsijungti(zinute) {
  V.raktas = '';
  LS.set('saknys.raktas', null);
  if (!S.seima.pavyzdys) sustabdyti(true);
  S.prisijungimoZinute = zinute || '';
  render();
}

// ---------- medžio veiksmai ----------
function pradeti(a, pavyzdys = false, sk = null, ivedimas = false) {
  const vardas = LS.get('saknys.vardas');
  S.seima = { asmenys: { '0-0': a }, pavyzdys, tarp: !pavyzdys && vardas && sk ? { 0: { vardas, pavarde: '', metai: null } } : {}, ...(sk ? { saknis: sk } : {}) };
  Object.assign(S, { pranesimas: null, patsToliau: false });
  S.ivedimas = ivedimas;
  issaugoti();
  S.pasirinktas = '0-0'; S.ekranas = 'medis';
  render();
}
// Pavyzdys: tarsi prisimeni prosenelį Kazimierą. Kasti pradeda iškart, kad matytum, kaip AI skaito knygą.
const pradetiPavyzdi = (ivedimas = false) => {
  pradeti(naujasAsmuo({ vardas: 'Kazimieras', pavarde: 'Kazlauskas', lytis: 'v', metai: 1880, paklaida: 2, vieta: 'Juodonys', parapija: 'Svėdasai',
    prisiminimas: 'Močiutė pasakojo, kad jis buvo stalius ir pats pasistatė trobą Juodonyse.' }), true, { karta: 3, nr: 0, puse: true }, ivedimas);
  setTimeout(() => { if (S.seima.pavyzdys && !S.kasamas && S.seima.asmenys['0-0'] && !S.seima.asmenys['0-0'].krikstas) kasti('0-0'); }, ivedimas ? 4200 : 1800);
};
function isNaujo() {
  sustabdyti(true);
  S.seima = { asmenys: {}, pavyzdys: false, tarp: {} };
  issaugoti();
  S.pasirinktas = null; S.ekranas = 'medis';
  render();
}
function irasyti(a) { S.seima.asmenys[aid(a)] = a; issaugoti(); S.pasirinktas = aid(a); render(); }
function istrinti(id) {
  const a = S.seima.asmenys[id];
  if (!a || a.karta === 0) return;
  const eile = [id];
  while (eile.length) {
    const x = eile.pop(); const p = S.seima.asmenys[x];
    if (!p) continue;
    eile.push(tevoId(p), motinosId(p));
    delete S.seima.asmenys[x];
  }
  issaugoti();
  S.pasirinktas = '0-0';
  render();
}
// kitas, kurio tėvų dar neieškojome: artimiausia karta, su metais
function kitasKasti() {
  const v = Object.values(S.seima.asmenys).filter((a) => galimaKasti(a) && !a.nerasta && a.metai != null)
    .sort((x, y) => x.karta - y.karta || x.nr - y.nr);
  return v.length ? aid(v[0]) : null;
}

function kasti(id) {
  const a = S.seima.asmenys[id];
  if (!a || S.kasamas) return;
  if (!S.seima.pavyzdys && !V.raktas) { S.patsToliau = false; prasytiSlaptazodzio(() => kasti(id)); return; }
  garsas('kasa');
  Object.assign(S, { pasirinktas: id, kasamas: id, ekranas: 'medis', zingsniai: [], lapas: null, lapoVaizdas: null, irasai: [], radinys: null, pranesimas: null, skaitoma: false });
  const ac = new AbortController();
  S.darbas = ac;
  render();
  (async () => {
    try {
      for await (const iv of V.kasti(a, S.seima.pavyzdys, ac.signal)) {
        if (S.darbas !== ac) break;
        await apdoroti(iv, a, ac);
      }
    } catch (e) {
      if (!ac.signal.aborted && S.darbas === ac) { S.pranesimas = e instanceof Klaida ? e.message : 'Ryšys su Šaknų kompiuteriu nutrūko.'; S.patsToliau = false; }
    }
    if (S.darbas !== ac) return;
    S.skaitoma = false;
    if (!S.radinys) { S.kasamas = null; S.darbas = null; }
    render();
    if (S.radinys && S.patsToliau && S.radinys.lygis === 'tikra') {
      await miegoti(3200);
      if (S.patsToliau && S.radinys && S.darbas === ac) priimti();
    }
  })();
}

async function apdoroti(iv, a, ac) {
  switch (iv.rusis) {
    case 'zingsnis': if (iv.tekstas) S.zingsniai.push(iv.tekstas); break;
    case 'lapas': {
      S.lapas = { id: iv.lapas_id, knyga: iv.knyga || '', puslapis: iv.puslapis || 0 };
      S.irasai = []; S.skaitoma = true; S.lapoVaizdas = null;
      S.zingsniai.push('Atverčiu: ' + (iv.knyga || ''));
      render();
      const u = await V.vaizdas(iv.lapas_id);
      if (S.darbas !== ac) return;
      S.lapoVaizdas = u;
      break;
    }
    case 'irasas': if (iv.irasas) { S.irasai.push({ ...iv.irasas, tinka: !!iv.tinka }); garsas(iv.tinka ? 'tinka' : 'lapas'); } break;
    case 'perskaityta': S.skaitoma = false; break;
    case 'radinys': {
      if (!iv.radinys) return;
      const u = await V.vaizdas(iv.radinys.lapas_id);
      if (S.darbas !== ac) return;
      S.radinioVaizdas = u; S.skaitoma = false;
      S.blyksnis = performance.now(); S.blyksnioId = aid(a);
      S.radinys = iv.radinys; garsas('rasta');
      break;
    }
    case 'baigta':
      if (iv.rasta !== true) {
        const b = S.seima.asmenys[aid(a)] || a;
        S.seima.asmenys[aid(a)] = { ...b, nerasta: true };
        issaugoti();
        S.pranesimas = (a.atmesti || []).length ? 'Kitų tinkamų įrašų kol kas neradau.'
          : (iv.lapu || 0) > 0 || S.irasai.length ? `Perskaičiau, kas tiko, bet ${a.vardas} ten nėra.`
            : `Kol kas neturiu knygų, kuriose galėtų būti ${pilnas(a)}.`;
        const k = S.patsToliau ? kitasKasti() : null;
        if (k) setTimeout(() => { if (S.patsToliau) kasti(k); }, 1600);
        else S.patsToliau = false;
      }
      break;
    case 'klaida': S.pranesimas = iv.tekstas || 'Įvyko klaida.'; S.patsToliau = false; break;
    default: return;
  }
  render();
}

function priimti() {
  const id = S.kasamas, r = S.radinys;
  const a0 = id && S.seima.asmenys[id];
  if (!a0 || !r) return;
  const a = { ...a0, krikstas: r };
  if (r.metai != null) { a.metai = r.metai; a.paklaida = 1; }
  if (!a.vieta) a.vieta = r.vieta || '';
  const as = { ...S.seima.asmenys, [id]: a };
  const protevis = (x, pid, karta, nr, lytis) => {
    if (!x || !lietuviskai(x) || as[pid]) return;
    as[pid] = naujasAsmuo({ karta, nr, vardas: vardasR(x), pavarde: pavardeR(x), lytis, metai: r.metai != null ? r.metai - 28 : null, paklaida: 14, vieta: lytis === 'v' ? (a.vieta || r.vieta || '') : '', parapija: a.parapija, lygis: r.lygis });
  };
  protevis(r.tevas, tevoId(a), a.karta + 1, a.nr * 2, 'v');
  protevis(r.motina, motinosId(a), a.karta + 1, a.nr * 2 + 1, 'm');
  S.blyksnis = performance.now();
  S.blyksnioId = as[tevoId(a)] ? tevoId(a) : id;
  S.seima = { ...S.seima, asmenys: as };
  issaugoti();
  Object.assign(S, { radinys: null, kasamas: null, darbas: null, lapoVaizdas: null, lapas: null, irasai: [], zingsniai: [] });
  S.pasirinktas = as[tevoId(a)] ? tevoId(a) : id;
  garsas('auga');
  render();
  if (S.patsToliau) {
    const k = kitasKasti();
    if (k) setTimeout(() => { if (S.patsToliau) kasti(k); }, 1800);
    else S.patsToliau = false;
  }
}
function atmestiRadini() {
  const id = S.kasamas, r = S.radinys;
  const a = id && S.seima.asmenys[id];
  if (!a || !r) return;
  S.seima.asmenys[id] = { ...a, atmesti: [...(a.atmesti || []), r.irasas_id] };
  issaugoti();
  Object.assign(S, { patsToliau: false, radinys: null, kasamas: null, darbas: null });
  kasti(id);
}
function sustabdyti(tyliai) {
  S.patsToliau = false;
  if (S.darbas) S.darbas.abort();
  Object.assign(S, { darbas: null, skaitoma: false, kasamas: null, radinys: null, lapoVaizdas: null, lapas: null, irasai: [], zingsniai: [] });
  if (!tyliai) render();
}

// ---------- garsas: tik jei žmogus įjungė; viskas sukuriama vietoje, be failų ----------
let garsoKontekstas = null;
const garsasYra = () => LS.get('saknys.garsas') === '1';
function garsas(koks) {
  if (!garsasYra()) return;
  try {
    const c = garsoKontekstas = garsoKontekstas || new AudioContext();
    if (c.state === 'suspended') c.resume();
    const t = c.currentTime, is = c.createGain(); is.gain.value = 0.22; is.connect(c.destination);
    const tonas = (f, nuo, il, st, tipas = 'sine') => { const o = c.createOscillator(), g = c.createGain(); o.type = tipas; o.frequency.value = f; g.gain.setValueAtTime(0, t + nuo); g.gain.linearRampToValueAtTime(st, t + nuo + 0.012); g.gain.exponentialRampToValueAtTime(0.0008, t + nuo + il); o.connect(g).connect(is); o.start(t + nuo); o.stop(t + nuo + il + 0.05); };
    const zeme = (nuo, il, f, st) => { const n = Math.floor(c.sampleRate * il), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); let p = 0; for (let i = 0; i < n; i++) { p = p * 0.86 + (Math.random() * 2 - 1) * 0.3; d[i] = p * (1 - i / n) ** 2 * (Math.random() < 0.985 ? 1 : 2.4); } const s = c.createBufferSource(), l = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; l.type = 'lowpass'; l.frequency.value = f; g.gain.value = st; s.connect(l).connect(g).connect(is); s.start(t + nuo); };
    if (koks === 'kasa') { zeme(0, 0.5, 900, 1.6); zeme(0.38, 0.6, 700, 1.4); }
    else if (koks === 'lapas') zeme(0, 0.16, 5200, 0.7);
    else if (koks === 'tinka') { tonas(660, 0, 0.7, 0.3); tonas(990, 0.09, 0.9, 0.22); }
    else if (koks === 'rasta') [392, 494, 587, 784].forEach((f, i) => { tonas(f, i * 0.13, 1.8, 0.32); tonas(f * 2.01, i * 0.13, 0.9, 0.07); });
    else if (koks === 'auga') { zeme(0, 1.1, 500, 1.2); tonas(196, 0.1, 1.6, 0.25); tonas(294, 0.3, 1.6, 0.18); }
    else if (koks === 'tik') tonas(520, 0, 0.16, 0.12, 'triangle');
  } catch { /* be garso */ }
}

// ---------- failai: atsarginė kopija ir GEDCOM (jį supranta visos giminės medžio programos) ----------
function atsisiusti(vardas, duom, tipas) {
  const u = URL.createObjectURL(duom instanceof Blob ? duom : new Blob([duom], { type: tipas }));
  const a = h('a', { href: u, download: vardas }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 20000);
}
function gedcom() {
  const sk = saknis(), sv = (t) => String(t || '').replace(/@/g, '@@').replace(/[\r\n]+/g, ' '), M = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const e = ['0 HEAD', '1 SOUR SAKNYS', '2 NAME Šaknys', '1 GEDC', '2 VERS 5.5.1', '2 FORM LINEAGE-LINKED', '1 CHAR UTF-8', '1 SUBM @U1@', '0 @U1@ SUBM', '1 NAME Šaknys'];
  const zm = [];
  for (let g = 0; g < sk.karta; g++) { const x = (S.seima.tarp || {})[g] || {}; zm.push({ id: `T${g}`, x: { vardas: x.vardas || '', pavarde: x.pavarde || '', metai: x.metai ?? null, paklaida: 9 }, lytis: g === 0 ? null : tarpoLytis(g), vaiko: g ? `F${g - 1}` : null, tevu: `F${g}` }); }
  const vid = (a) => 'I' + aid(a).replace('-', '_'), sm = (a) => 'G' + aid(a).replace('-', '_');
  for (const a of Object.values(S.seima.asmenys)) {
    const vaikas = a.karta ? S.seima.asmenys[`${a.karta - 1}-${a.nr >> 1}`] : null, turi = S.seima.asmenys[tevoId(a)] || S.seima.asmenys[motinosId(a)];
    zm.push({ id: vid(a), x: a, lytis: moteris(a) ? 'F' : 'M', vaiko: vaikas ? sm(vaikas) : sk.karta ? `F${sk.karta - 1}` : null, tevu: turi ? sm(a) : null });
  }
  for (const z of zm) {
    e.push(`0 @${z.id}@ INDI`, `1 NAME ${sv(z.x.vardas) || '?'} /${sv(z.x.pavarde)}/`); if (z.lytis) e.push('1 SEX ' + z.lytis);
    if (z.x.metai != null && !z.x.krikstas) e.push('1 BIRT', `2 DATE ${z.x.paklaida > 1 ? 'ABT ' : ''}${z.x.metai}`, ...(z.x.vieta ? ['2 PLAC ' + sv(z.x.vieta)] : []));
    const k = z.x.krikstas;
    if (k) { const m = /^(\d{4})(?:-(\d\d))?(?:-(\d\d))?/.exec(k.data || ''); e.push('1 BAPM', ...(m ? [`2 DATE ${m[3] ? +m[3] + ' ' : ''}${m[2] ? M[m[2] - 1] + ' ' : ''}${m[1]}`] : []), ...(k.vieta ? ['2 PLAC ' + sv(k.vieta)] : []), `2 NOTE ${sv(k.knyga)}, ${k.puslapis} lapas`); }
    if (z.x.prisiminimas) e.push('1 NOTE ' + sv(z.x.prisiminimas).slice(0, 200));
    if (z.vaiko) e.push(`1 FAMS @${z.vaiko}@`); if (z.tevu) e.push(`1 FAMC @${z.tevu}@`);
  }
  const seimos = new Map();
  for (const z of zm) { if (z.tevu) (seimos.get(z.tevu) || seimos.set(z.tevu, {}).get(z.tevu)).vaikas = z.id; if (z.vaiko) (seimos.get(z.vaiko) || seimos.set(z.vaiko, {}).get(z.vaiko))[z.lytis === 'F' ? 'WIFE' : 'HUSB'] = z.id; }
  for (const [id, s] of seimos) { e.push(`0 @${id}@ FAM`); for (const r of ['HUSB', 'WIFE']) if (s[r]) e.push(`1 ${r} @${s[r]}@`); if (s.vaikas) e.push(`1 CHIL @${s.vaikas}@`); }
  return [...e, '0 TRLR', ''].join('\r\n');
}
// žmonės tarp tavęs ir seniausio prisimenamo: lytis iš kelio (0 tėtis, 1 mama), jei jis žinomas
const tarpoBitas = (g) => { const s = saknis(); if (s.puse === false || (s.tikPuse && g > 1)) return null; return Math.floor(s.nr / 2 ** (s.karta - g)) % 2; };
const tarpoLytis = (g) => { const b = tarpoBitas(g); return b == null ? null : b ? 'F' : 'M'; };
