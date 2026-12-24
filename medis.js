'use strict';
// Programos ekranai: medis žemėje, kasimas, žmonės, lapo skaitymas, nustatymai.

const app = document.getElementById('app');
const juosta = document.getElementById('juosta');
const sluoksnis = document.getElementById('sluoksnis');
const ikona = (d) => piktograma(`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`);
const IK = {
  kasti: '<path d="M12 3v12M8 3h8M7 12h10c0 5-2.500 8-5 9-2.500-1-5-4-5-9z"/>', medis: '<path d="M12 3v7M12 10c0 5-6 4-7 11M12 10c0 5 6 4 7 11M12 12v9"/>',
  zmones: '<circle cx="9" cy="8" r="3.200"/><path d="M3 19c.8-3.400 3.200-5 6-5s5.200 1.600 6 5M16 5.500a3 3 0 0 1 0 5.600M17.500 14.300c1.900.6 3 2.200 3.500 4.700"/>',
  skaityti: '<path d="M4 5c3-1 6-.5 8 1.500C14 4.500 17 4 20 5v13c-3-1-6-.5-8 1.500C10 17.500 7 17 4 18zM12 6.500v13"/>', nustatymai: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
};

// ---------- slaptažodis: tik kai tikrai reikia skaityti knygas ----------
function prasytiSlaptazodzio(po) {
  if (window.STATINE) { // viešas puslapis be skaitymo kompiuterio
    const { uzdaryti } = langas([h('h2', {}, 'Knygų skaitymas dar neprijungtas'), h('p', {}, 'Tikras bažnyčių knygas skaito atskiras kompiuteris, o šiame puslapyje jo dar nėra. Medį gali kurti ir taisyti jau dabar: jis išsaugomas šiame įrenginyje.'), h('p', {}, 'Kaip vyksta paieška, gali pamatyti su pavyzdine šeima.'),
      h('div', { class: 'eile' }, h('button', { class: 'myg pagrindinis', type: 'button', onclick: () => uzdaryti() }, 'Supratau'))], { tamsus: true });
    return;
  }
  const kl = h('p', { class: 'klaida', role: 'alert' }, S.prisijungimoZinute || ''), iv = h('input', { type: 'password', autocomplete: 'current-password', id: 'slaptazodis' }), mg = h('button', { class: 'myg pagrindinis', type: 'submit' }, 'Tęsti');
  const { uzdaryti } = langas([h('h2', {}, 'Reikia kvietimo'), h('p', {}, 'Kol kas tikrose knygose ieško tik pakviesti žmonės. Įvesk slaptažodį, kurį gavai. Tavo medis jau išsaugotas šiame įrenginyje.'),
    h('form', { class: 'forma', onsubmit: async (e) => {
      e.preventDefault(); if (!iv.value.trim()) { iv.focus(); return; }
      mg.disabled = true; kl.textContent = '';
      try { await prisijungti(iv.value); uzdaryti(); V.patikrinti(); render(); if (po) po(); } catch (er) { kl.textContent = er.message; mg.disabled = false; iv.select(); }
    } }, h('label', { class: 'formos-laukas' }, h('span', {}, 'Slaptažodis'), iv), kl, h('div', { class: 'eile' }, h('button', { class: 'myg', type: 'button', onclick: () => uzdaryti() }, 'Vėliau'), mg))], { tamsus: true });
}
// knygos užrašas akyse virsta lietuvišku vardu
const virsta = (x) => { const e = h('div', { class: 'didelis' }, parasyta(x)); setTimeout(() => isversti(e, parasyta(x), lietuviskai(x), 1100), 900); return e; };
const mazesni = (b) => { const v = b.karta > 0 && S.seima.asmenys[`${b.karta - 1}-${b.nr >> 1}`]; return !!(v && v.metai != null && b.metai != null && b.metai > v.metai - 12); };

function zenklas(lygis) {
  const l = lygis || 'hipotezė';
  return h('span', { class: 'zenklas ' + ({ tikra: 'l-tikra', tikėtina: 'l-tiketina' }[l] || 'l-hipoteze') }, h('i', {}), l);
}
// iškarpa iš lapo pagal ribas 0…1
function iskarpa(url, ribos) {
  const vieta = h('div', { class: 'iskarpos-vieta' });
  if (!url) return vieta;
  const im = new Image();
  im.onload = () => {
    const W = im.naturalWidth, H = im.naturalHeight, r = ribos || [0, 0, 1, 1];
    const x0 = Math.max(0, r[0] - 0.02), y0 = Math.max(0, r[1] - 0.015), x1 = Math.min(1, r[2] + 0.02), y1 = Math.min(1, r[3] + 0.015);
    const w = Math.max(0.05, x1 - x0) * W, hh = Math.max(0.03, y1 - y0) * H;
    const cv = h('canvas', { class: 'iskarpa', role: 'img', 'aria-label': 'Įrašas lape' });
    cv.width = Math.max(1, Math.round(w)); cv.height = Math.max(1, Math.round(hh));
    cv.getContext('2d').drawImage(im, x0 * W, y0 * H, w, hh, 0, 0, cv.width, cv.height);
    vieta.append(cv);
  };
  im.src = url;
  return vieta;
}

// lapas, kurį AI dabar skaito: šviesos juosta ir gyvai atsirandantys įrašų rėmeliai
class LapoRodinys {
  constructor() { this.el = h('div', { class: 'lapas' }); this.url = undefined; this.sl = h('div', { class: 'lapas-sluoksnis' }); this.n = 0; }
  atnaujinti(url, irasai, skaitoma) {
    if (url !== this.url) {
      this.url = url; this.n = 0; rc(this.sl, );
      rc(this.el, url ? h('img', { src: url, alt: 'Skaitomas lapas' }) : h('div', { class: 'lapas-laukia' }, h('div', { class: 'suktukas' })), this.sl);
    }
    if (!url) return;
    if (irasai.length < this.n) { rc(this.sl, ); this.n = 0; }
    const sk = this.sl.querySelector('.skenas');
    if (sk) sk.remove();
    this.sl.querySelectorAll('.naujas').forEach((x) => x.classList.remove('naujas'));
    for (let i = this.n; i < irasai.length; i++) {
      const r = irasai[i].ribos;
      if (!r) continue;
      this.sl.append(h('div', { class: 'remelis naujas' + (irasai[i].tinka ? ' tinka' : ''), style: { left: r[0] * 100 + '%', top: r[1] * 100 + '%', width: (r[2] - r[0]) * 100 + '%', height: (r[3] - r[1]) * 100 + '%' } }));
    }
    this.n = irasai.length;
    if (skaitoma) {
      const nuo = Math.max(0.03, ...irasai.map((x) => (x.ribos ? x.ribos[3] : 0)));
      const s = h('div', { class: 'skenas' });
      s.style.setProperty('--nuo', nuo * 100 + '%');
      s.style.setProperty('--iki', Math.min(100, (nuo + 0.3) * 100) + '%');
      this.sl.append(s);
    }
  }
}

function irasoEilute(ir, naujas) {
  const p = pagrindinis(ir);
  const lt = p ? lietuviskai(p) : '', ori = p ? parasyta(p) : '';
  return h('div', { class: 'irasas' + (ir.tinka ? ' tinka' : '') + (naujas ? ' naujas' : '') },
    h('div', { class: 'juostele' }),
    h('div', {},
      h('div', { class: 'v' }, lt || 'Neįskaitoma'),
      ori && ori !== lt ? h('div', { class: 'p' }, ori) : null,
      h('div', { class: 'd' }, [ir.tipas, ir.data_iso, ir.vieta].filter(Boolean).join(' · '))),
    ir.tinka ? h('span', { class: 'zv' }, 'Radau!') : null);
}
class IrasuSarasas {
  constructor(pilnai) { this.el = h('div', { class: 'irasai' }); this.n = 0; this.pilnai = pilnai; }
  atnaujinti(irasai) {
    if (irasai.length < this.n) { rc(this.el, ); this.n = 0; }
    for (let i = this.n; i < irasai.length; i++) this.el.append(this.pilnai ? pilnasIrasas(irasai[i]) : irasoEilute(irasai[i], true));
    this.n = irasai.length;
  }
}
function pilnasIrasas(ir) {
  return h('div', { class: 'blokas irasas-blokas' },
    irasoEilute(ir, false),
    h('div', { class: 'asmenys' }, (ir.asmenys || []).filter((a) => parasyta(a)).map((a) =>
      h('div', {}, h('small', {}, a.vaidmuo), h('span', {}, lietuviskai(a)), h('i', { title: a.pasitikejimas, class: a.pasitikejimas === 'tikra' ? 'l-tikra' : a.pasitikejimas === 'tikėtina' ? 'l-tiketina' : 'l-hipoteze' })))),
    ir.tekstas ? h('details', {}, h('summary', {}, 'Perrašytas tekstas'), h('div', { class: 'perrasas' }, ir.tekstas)) : null);
}


// ---------- langai ----------
function langas(turinys, { tamsus = false, uzdaroma = true } = {}) {
  const l = h('div', { class: 'langas ' + (tamsus ? 'tamsus' : 'popierius'), role: 'dialog', 'aria-modal': 'true' }, turinys);
  const u = h('div', { class: 'uzdanga' }, l);
  const buves = document.activeElement;
  const uzdaryti = () => { if (!u.isConnected) return; u.classList.add('iseina'); setTimeout(() => u.remove(), ramiai.matches ? 0 : 220); document.removeEventListener('keydown', esc); if (buves && buves.isConnected) buves.focus({ preventScroll: true }); };
  u.addEventListener('uzdaryti', uzdaryti);
  const esc = (e) => { if (e.key === 'Escape' && uzdaroma) uzdaryti(); };
  if (uzdaroma) { u.addEventListener('click', (e) => { if (e.target === u) uzdaryti(); }); document.addEventListener('keydown', esc); }
  sluoksnis.append(u);
  setTimeout(() => { const f = l.querySelector('input:not([type=checkbox]),button'); if (f && l.isConnected) f.focus({ preventScroll: true }); }, 60);
  return { u, uzdaryti };
}
function klausti(tekstas, mygtukas) {
  return new Promise((ok) => {
    const { uzdaryti } = langas([
      h('h2', {}, tekstas),
      h('div', { class: 'eile' },
        h('button', { class: 'myg', onclick: () => { uzdaryti(); ok(false); } }, 'Atšaukti'),
        h('button', { class: 'myg pavojus', onclick: () => { uzdaryti(); ok(true); } }, mygtukas)),
    ], { tamsus: true, uzdaroma: false });
  });
}
function asmensForma(a0) {
  const a = { ...a0 };
  let apie = a.paklaida > 3;
  const laukas = (pav, k, tipas) => {
    const i = h('input', { type: tipas || 'text', value: a[k] == null ? '' : String(a[k]), autocomplete: 'off', inputmode: tipas === 'number' ? 'numeric' : null, oninput: (e) => { a[k] = e.target.value; tikrinti(); } });
    return h('label', { class: 'formos-laukas' }, h('span', {}, pav), i);
  };
  const saugoti = h('button', { class: 'myg pagrindinis', onclick: () => {
    const m = parseInt(a.metai, 10);
    const b = { ...a, vardas: String(a.vardas || '').trim(), pavarde: String(a.pavarde || '').trim(), vieta: String(a.vieta || '').trim(), parapija: String(a.parapija || '').trim(), prisiminimas: String(a.prisiminimas || '').trim().slice(0, 600), metai: m >= 1400 && m <= 2100 ? m : null, paklaida: apie ? 14 : 3, nerasta: false };
    uzdaryti(); if (mazesni(b)) { S.pranesimas = 'Patikrink metus: tėvai turėtų būti vyresni už vaikus.'; } else S.pranesimas = null; irasyti(b);
  } }, 'Išsaugoti');
  const tikrinti = () => { saugoti.disabled = !String(a.vardas || '').trim() || !String(a.pavarde || '').trim(); };
  const pav = kartaNuoTaves(a) === 0 ? 'Apie tave' : kasTau(a);
  const { uzdaryti } = langas([
    h('h2', {}, pav),
    laukas('Vardas', 'vardas'), laukas('Pavardė (moters – mergautinė)', 'pavarde'), laukas('Gimimo metai', 'metai', 'number'),
    h('label', { class: 'jungiklis' }, h('input', { type: 'checkbox', checked: apie, onchange: (e) => { apie = e.target.checked; } }), 'Metai apytiksliai'),
    laukas('Kaimas', 'vieta'), laukas('Parapija', 'parapija'),
    h('label', { class: 'formos-laukas' }, h('span', {}, 'Ką prisimeni'), h('textarea', { rows: 3, oninput: (e) => { a.prisiminimas = e.target.value; } }, a.prisiminimas || '')),
    h('div', { class: 'eile', style: { justifyContent: 'space-between' } }, h('button', { class: 'myg', onclick: () => uzdaryti() }, 'Atšaukti'), saugoti),
  ], { tamsus: true });
  tikrinti();
}
function naujasProtevis(v, lytis) {
  return naujasAsmuo({ karta: v.karta + 1, nr: v.nr * 2 + (lytis === 'm' ? 1 : 0), pavarde: lytis === 'v' && v.lytis === 'v' ? v.pavarde : '', lytis, metai: v.metai != null ? v.metai - 28 : null, paklaida: 14, vieta: v.vieta, parapija: v.parapija });
}

let radinioLangas = null;
function rodytiRadini(r) {
  const metai = h('div', { class: 'metai' }, String(new Date().getFullYear()));
  const zmogus = (k, x) => h('div', { class: 'zmogus' },
    h('div', { class: 'k' }, k), virsta(x),
    parasyta(x) !== lietuviskai(x) ? h('div', { class: 'p' }, 'Knygoje parašyta: ' + parasyta(x)) : null,
    x.pasitikejimas !== 'tikra' ? h('div', { class: 'neaisku' }, 'Perskaityta ne iki galo aiškiai') : null);
  const auto = S.patsToliau && r.lygis === 'tikra';
  const { u } = langas([
    h('div', { class: 'radome' }, h('div', {}, h('div', { class: 'k' }, 'Radome'), metai), zenklas(r.lygis)),
    S.radinioVaizdas ? h('div', { class: 'radinio-iskarpa' }, iskarpa(S.radinioVaizdas, r.ribos)) : null,
    r.asmuo ? zmogus('Krikštytas vaikas', r.asmuo) : null,
    r.tevas || r.motina ? h('div', { class: 'tevai' }, r.tevas ? zmogus('Tėvas', r.tevas) : null, r.motina ? zmogus('Motina', r.motina) : null) : h('div', {}, 'Tėvų šiame įraše neįskaičiau.'),
    h('div', {}, h('div', { class: 'mazas', style: { fontWeight: 600, opacity: 0.65, marginBottom: '6px' } }, 'Kodėl manau, kad tai tas žmogus'),
      h('ul', { class: 'priezastys' }, (r.priezastys || []).map((p) => h('li', { class: String(p).includes('sutampa') ? 'gera' : '' }, p)))),
    h('div', { class: 'mazas', style: { opacity: 0.65 } }, `${r.knyga}, ${r.puslapis} lapas` + (r.pavyzdys ? ', pavyzdinis lapas' : '')),
    h('div', { class: 'radinio-mygtukai' },
      h('button', { class: 'myg pagrindinis', onclick: () => priimti() }, 'Taip, tai mano giminė'),
      h('button', { class: 'myg tamsus', onclick: () => atmestiRadini() }, 'Ne tas žmogus, kask toliau'),
      auto ? h('div', { class: 'mazas', style: { textAlign: 'center', opacity: 0.65 } }, 'Įrašas aiškus, priimsiu pats po kelių sekundžių.') : null),
  ], { uzdaroma: false });
  u.classList.add('radinio');
  const iki = r.metai, nuo = new Date().getFullYear(), t0 = performance.now();
  if (iki != null) {
    const zingsnis = (t) => {
      const q = Math.min(1, (t - t0) / 1600), e = 1 - Math.pow(1 - q, 3);
      metai.textContent = String(Math.round(nuo + (iki - nuo) * e));
      if (q < 1 && u.isConnected) requestAnimationFrame(zingsnis);
    };
    requestAnimationFrame(ramiai.matches ? () => { metai.textContent = String(iki); } : zingsnis);
  }
  return u;
}

// ---------- medis žemėje ----------
const M = { root: null, skydas: null, mazgai: null, el: new Map(), v: new Map(), tikslas: new Map(), gimimai: new Map(), juda: false, kp: null, sig: '', GY: 236, kadras: null, sek: 0 };
const NW = () => M.nw || 206;
const tarpoZodis = (g) => { if (g === 0) return 'Tu'; const b = tarpoBitas(g); return b == null ? ['', 'Tėtis arba mama', 'Senelis arba močiutė', 'Prosenelis arba prosenelė', 'Proprosenelis arba proprosenelė'][g] || `Protėvis prieš ${g} kartas` : didzioji(kartosZodis(g, b === 1)); };
const pradine = () => { const v = LS.get('saknys.vardas'); return v ? `${saukinys(v)}, čia tavo medis` : 'Tavo medis'; };

function isdestyti() {
  const A = S.seima.asmenys, sk = saknis(), t = new Map(), w = new Map(), n = NW();
  const plotis = (id) => { const a = A[id]; if (!a) return 0; if (!w.has(id)) w.set(id, Math.max(n, plotis(tevoId(a)) + plotis(motinosId(a)))); return w.get(id); };
  const deti = (id, x) => {
    const a = A[id]; t.set(id, { x, y: (sk.karta + a.karta) * M.GY + (sk.karta + a.karta === 0 ? 46 : 0) + ((a.nr % 2) * 26 - 13) * (a.karta > 0 ? 1 : 0) });
    const f = tevoId(a), m = motinosId(a), wf = plotis(f), wm = plotis(m), viso = wf + wm;
    if (wf && wm) { deti(f, x - viso / 2 + wf / 2); deti(m, x + viso / 2 - wm / 2); } else if (wf) deti(f, x - n * 0.3); else if (wm) deti(m, x + n * 0.3);
  };
  if (A['0-0']) deti('0-0', 0);
  for (let g = 0; g < sk.karta; g++) t.set('t' + g, { x: g === 0 ? 0 : (tarpoBitas(g) === 1 ? 34 : -34), y: g === 0 ? 46 : g * M.GY });
  M.tikslas = t;
}
function perpiesti() {
  const br = [{ taskai: [{ x: 0, y: -16 }, { x: 1, y: 8 }, { x: 0, y: 26 }, { x: 0, y: 50 }], r0: 25, r1: 15, gimsta: -99, trunka: 1, sek: 1 }], mz = [], sk = saknis(), A = S.seima.asmenys;
  const st = (g) => Math.max(3, 15 * 0.83 ** g);
  M.taskai = new Map();
  const jungti = (id, a, b, g, is) => {
    if (!a || !b) return;
    const tt = M.taskai.get(is); if (tt) a = tt[tt.length - 1 - Math.max(1, Math.round(tt.length * 0.07))];
    const s = g * 131 + (id.charCodeAt(0) * 7 + parseInt(id.split('-')[1] || id.slice(1), 10)) * 17, tk = Pasaulis.kreive(a, b, s, 0.8), gm = M.gimimai.get(id) ?? -99;
    M.taskai.set(id, tk); br.push({ taskai: tk, r0: st(g - 1), r1: st(g), gimsta: gm, trunka: 1.7, sek: s, plauku: 7 }); mz.push(b.x, b.y, 5, gm + 1.6);
  };
  for (let g = 1; g < sk.karta; g++) jungti('t' + g, M.v.get('t' + (g - 1)), M.v.get('t' + g), g, 't' + (g - 1));
  if (sk.karta) jungti('0-0', M.v.get('t' + (sk.karta - 1)), M.v.get('0-0'), sk.karta, 't' + (sk.karta - 1));
  for (const a of Object.values(A).sort((x, y) => x.karta - y.karta)) {
    const id = aid(a), p = M.v.get(id), g = sk.karta + a.karta; if (!p) continue;
    if (a.karta) jungti(id, M.v.get(`${a.karta - 1}-${a.nr >> 1}`), p, g, `${a.karta - 1}-${a.nr >> 1}`);
    // neatrasti tėvai: plonos šaknelės į tamsą
    for (const [q, s] of [[tevoId(a), -1], [motinosId(a), 1]]) if (!A[q]) br.push({ taskai: Pasaulis.kreive(p, { x: p.x + s * (34 + (g * 7) % 20), y: p.y + M.GY * 0.62 }, g * 31 + a.nr * 3 + s, 1.2), r0: st(g) * 0.7, r1: 0.4, gimsta: (M.gimimai.get(id) ?? -99) + 1.5, trunka: 1.6, sek: g * 77 + a.nr + s, plauku: 4 });
  }
  Pasaulis.saknys(br); Pasaulis.mazgai(mz);
  if (Pasaulis.siulas) { // rašiklio rodyklės nuo tavęs iki pasirinkto žmogaus
    const [k, n] = (S.pasirinktas || '0-0').split('-').map(Number), ids = []; for (let g = 1; g < sk.karta; g++) ids.push('t' + g); if (sk.karta) ids.push('0-0'); for (let j = 1; j <= k; j++) ids.push(`${j}-${n >> (k - j)}`);
    const yra = ids.filter((i) => M.taskai.has(i)); 
    Pasaulis.siulas(Pasaulis.rasiklis(yra.map((i) => M.taskai.get(i)), yra.map((i) => (i[0] !== 't' && +i.split('-')[1] % 2 ? -1 : 1)), yra.map((i) => M.gimimai.get(i) ?? -99), 1.7, 44, null, 92, 50));
  }
}
const matomas = () => { // laisva ekrano dalis šalia skydo
  const W = innerWidth, H = innerHeight;
  if (W >= 820) return { x: (W - 420) / 2, y: H / 2, w: W - 420, h: H - 130 };
  const s = M.skydas ? M.skydas.getBoundingClientRect().top : H * 0.6; const vir = 74;
  return { x: W / 2, y: (vir + Math.max(vir + 120, s)) / 2, w: W, h: Math.max(120, s - vir) };
};
const kameraI = (x, y, z) => { const m = matomas(); return { x: x + (innerWidth / 2 - m.x) / z, y: y + (innerHeight / 2 - m.y) / z, z }; };
function ziuretiI(id, tr = 1.1, z) { const p = M.tikslas.get(id); if (p) { z = z || Math.max(0.8, Math.min(1.1, Pasaulis.kam.z)); M.greitis = null; skristi(kameraI(p.x, p.y + 34, z), tr); } }
function visas(tr = 1.2) {
  const v = [...M.tikslas.values()]; if (!v.length) return;
  const x0 = Math.min(...v.map((p) => p.x)) - 120, x1 = Math.max(...v.map((p) => p.x)) + 120, y0 = Math.min(...v.map((p) => p.y)) - 130, y1 = Math.max(...v.map((p) => p.y)) + 130, m = matomas();
  M.greitis = null; skristi(kameraI((x0 + x1) / 2, (y0 + y1) / 2, Math.max(0.22, Math.min(1.05, m.w / (x1 - x0), m.h / (y1 - y0)))), tr);
}

function rodytiMedi() {
  document.body.classList.remove('pradzioje');
  Object.assign(M, { el: new Map(), sig: '', kp: null, v: new Map(), greitis: null });
  M.mazgai = h('div', { class: 'mazgai' }); M.antraste = h('header', { class: 'antraste' });
  M.skydas = h('aside', { id: 'skydas', 'aria-live': 'polite' });
  M.vieta = h('div', { class: 'medis-vieta', tabindex: '-1' }, M.mazgai);
  M.root = h('section', { class: 'medis' }, M.vieta, M.antraste, h('div', { class: 'priartinimas' },
    h('button', { 'aria-label': 'Priartinti', onclick: () => artinti(1.35) }, '+'), h('button', { 'aria-label': 'Nutolinti', onclick: () => artinti(1 / 1.35) }, '−'), h('button', { class: 'visas', onclick: () => visas() }, 'Visas')), M.skydas);
  rc(app, M.root);
  Pasaulis.sluoksnis = M.GY; Pasaulis.aukstis = innerHeight; Pasaulis.kelias(null);
  isdestyti(); for (const [k, p] of M.tikslas) M.v.set(k, { ...p });
  M.gimimai = new Map(); const iv = S.ivedimas; S.ivedimas = false;
  if (iv && !ramiai.matches) { let i = 0; for (const k of M.tikslas.keys()) if (k !== 't0') M.gimimai.set(k, 0); const eil = [...M.tikslas.keys()].sort((a, b) => M.tikslas.get(a).y - M.tikslas.get(b).y); for (const k of eil) if (k !== 't0') M.gimimai.set(k, Pasaulis.t + 0.5 + i++ * 0.55); }
  perpiesti(); lietimai();
  const id = S.pasirinktas && M.tikslas.has(S.pasirinktas) ? S.pasirinktas : '0-0', p = M.tikslas.get(id) || { x: 0, y: 0 };
  kelione++;
  requestAnimationFrame(() => {
    if (iv) { Object.assign(Pasaulis.kam, kameraI(0, 0, 0.95)); setTimeout(() => ziuretiI(id, 2.6, 1), 300); } else { Object.assign(Pasaulis.kam, kameraI(p.x, p.y - 60, 0.92)); ziuretiI(id, 1.2, 1); }
  });
  if (M.kadras) Pasaulis.kadrai.delete(M.kadras);
  M.kadras = (dt) => {
    if (rodomas !== 'medis') return;
    Pasaulis.augimas = Pasaulis.t; const L = Pasaulis.lempa, K = Pasaulis.kam;
    L.jega += ((S.kasamas ? 0.55 : 0.95) - L.jega) * dt * 2; L.spind = 360 / Math.sqrt(K.z);
    if (M.greitis) { K.x -= M.greitis.x * dt / K.z; K.y -= M.greitis.y * dt / K.z; const s = 0.03 ** dt; M.greitis.x *= s; M.greitis.y *= s; if (Math.hypot(M.greitis.x, M.greitis.y) < 8) M.greitis = null; riboti(); }
    let juda = false;
    for (const [k, t] of M.tikslas) { let v = M.v.get(k); if (!v) { M.v.set(k, v = { ...t }); juda = true; } const dx = t.x - v.x, dy = t.y - v.y; if (Math.abs(dx) + Math.abs(dy) > 0.4) { const q = ramiai.matches ? 1 : 1 - 0.004 ** dt; v.x += dx * q; v.y += dy * q; juda = true; } }
    if (juda) perpiesti();
    const sv = [];
    const kas = S.kasamas || S.pasirinktas, pv = kas && M.v.get(kas);
    if (pv) sv.push({ x: pv.x, y: pv.y + (S.kasamas ? 60 : 10), r: S.kasamas ? 300 + Math.sin(Pasaulis.t * 4) * 40 : 210, a: S.kasamas ? 1.25 : 0.7 });
    let nr = 0; for (const a of Object.values(S.seima.asmenys)) { if (nr > 3) break; const q = M.v.get(aid(a)); if (a.krikstas && q && aid(a) !== kas) { const e = Pasaulis.iEkrana(q.x, q.y); if (e.x > -200 && e.x < innerWidth + 200 && e.y > -200 && e.y < innerHeight + 200) { sv.push({ x: q.x, y: q.y, r: 170, a: 0.5, sp: [1.1, 0.8, 0.45] }); nr++; } } }
    Pasaulis.sviesos = sv;
    if (S.kasamas && pv && Pasaulis.t > M.sek && !ramiai.matches) { M.sek = Pasaulis.t + 0.85; Pasaulis.sproga(pv.x + (Math.random() - 0.5) * 60, pv.y + 70, 0.28); }
    M.mazgai.style.transform = `translate(${(innerWidth / 2 - K.x * K.z).toFixed(2)}px,${(innerHeight / 2 - K.y * K.z).toFixed(2)}px) scale(${K.z.toFixed(4)})`;
    M.mazgai.style.setProperty('--s', Math.max(1, Math.min(1.08, 0.72 / K.z)).toFixed(3));
    M.mazgai.classList.toggle('toli', K.z < 0.62);
    for (const [k, e] of M.el) { const v = M.v.get(k); if (v) { const s = `translate(${v.x.toFixed(1)}px,${v.y.toFixed(1)}px)`; if (e.tr !== s) { e.style.transform = s; e.tr = s; } } }
  };
  Pasaulis.kadrai.add(M.kadras);
}
function riboti() {
  const v = [...M.tikslas.values()], K = Pasaulis.kam; if (!v.length) return;
  K.x = Math.max(Math.min(...v.map((p) => p.x)) - 700, Math.min(Math.max(...v.map((p) => p.x)) + 700, K.x)); K.y = Math.max(-380, Math.min(Math.max(...v.map((p) => p.y)) + 600, K.y));
}
function artinti(k, sx, sy) {
  kelione++; const K = Pasaulis.kam, m = matomas(); if (sx == null) { sx = m.x; sy = m.y; }
  const p = Pasaulis.iPasauli(sx, sy); K.z = Math.max(0.2, Math.min(2, K.z * k)); K.x = p.x - (sx - innerWidth / 2) / K.z; K.y = p.y - (sy - innerHeight / 2) / K.z; riboti();
}
function lietimai() {
  const e = M.vieta, R = new Map(); let ats = 0, judejo = 0, pt = 0;
  e.addEventListener('pointerdown', (ev) => { R.set(ev.pointerId, { x: ev.clientX, y: ev.clientY }); kelione++; M.greitis = null; ats = 0; if (R.size === 1) judejo = 0; pt = performance.now(); M.vg = { x: 0, y: 0 }; });
  addEventListener('pointermove', M.mv = (ev) => {
    const a = R.get(ev.pointerId); if (!a || !e.isConnected) return;
    const dx = ev.clientX - a.x, dy = ev.clientY - a.y, K = Pasaulis.kam;
    if (R.size === 1) {
      judejo += Math.abs(dx) + Math.abs(dy); if (judejo > 6) e.classList.add('tempia');
      K.x -= dx / K.z; K.y -= dy / K.z; riboti(); const t = performance.now(), d = Math.max(8, t - pt); pt = t; M.vg = { x: M.vg.x * 0.6 + (dx / d) * 400, y: M.vg.y * 0.6 + (dy / d) * 400 };
    }
    a.x = ev.clientX; a.y = ev.clientY;
    if (R.size === 2) { judejo = 99; const [p, q] = [...R.values()], d = Math.hypot(p.x - q.x, p.y - q.y); if (ats) artinti(d / ats, (p.x + q.x) / 2, (p.y + q.y) / 2); ats = d; }
  });
  const pab = (ev) => { if (!R.delete(ev.pointerId)) return; ats = 0; if (!R.size) { setTimeout(() => e.classList.remove('tempia'), 0); if (judejo > 6 && performance.now() - pt < 60 && !ramiai.matches) M.greitis = { ...M.vg }; } };
  addEventListener('pointerup', pab); addEventListener('pointercancel', pab);
  e.addEventListener('click', (ev) => { if (judejo > 6) { ev.stopPropagation(); ev.preventDefault(); } }, true);
  e.addEventListener('wheel', (ev) => { ev.preventDefault(); kelione++; const K = Pasaulis.kam; if (ev.ctrlKey || ev.metaKey) artinti(Math.exp(-ev.deltaY * 0.01), ev.clientX, ev.clientY); else if (Math.abs(ev.deltaY) >= 100 && !ev.deltaX) artinti(ev.deltaY > 0 ? 0.88 : 1.14, ev.clientX, ev.clientY); else { K.x += ev.deltaX / K.z; K.y += ev.deltaY / K.z; riboti(); } }, { passive: false });
}

function atnaujintiMedi() {
  const n = Object.keys(S.seima.asmenys).length, m = seniausi();
  M.root.classList.toggle('kasa', !!S.kasamas);
  rc(M.antraste, h('button', { class: 'vardas', title: 'Į pradžią', onclick: () => { if (!S.kasamas) { S.ekranas = 'pradzia'; render(); } } }, 'Šaknys'),
    h('p', {}, S.seima.pavyzdys ? 'Pavyzdinė šeima, žmonės išgalvoti' : pradine(), h('span', {}, `${n} ${zmoniu(n)}${m != null ? `, seniausias apie ${m} m.` : ''}`)));
  const pries = new Set(M.tikslas.keys()); isdestyti();
  let nauju = 0; for (const k of M.tikslas.keys()) if (!pries.has(k)) { const t = M.tikslas.get(k), kt = k.split('-'), v = M.v.get(`${kt[0] - 1}-${kt[1] >> 1}`); M.v.set(k, { ...t, ...(v ? { x: t.x } : {}) }); M.gimimai.set(k, ramiai.matches ? -99 : Pasaulis.t + 0.25 + nauju++ * 0.35); }
  for (const k of [...M.v.keys()]) if (!M.tikslas.has(k)) { M.v.delete(k); M.gimimai.delete(k); }
  perpiesti(); mazguElementai();
  if (nauju) { const p = M.tikslas.get(S.pasirinktas); setTimeout(() => { if (p) Pasaulis.sproga(p.x, p.y, 0.9); }, 1500); }
  if (S.kasamas) kasimoSkydas(); else asmensSkydas();
  const fok = S.kasamas || S.pasirinktas;
  if (fok && fok + !!S.kasamas !== M.fokusas) { const pirm = M.fokusas === undefined; M.fokusas = fok + !!S.kasamas; if (!pirm) requestAnimationFrame(() => ziuretiI(fok, nauju ? 2 : 1.1, S.kasamas ? 1.15 : undefined)); }
}
function mazguElementai() {
  const yra = new Set(), sk = saknis();
  const gauti = (id, kurti) => { yra.add(id); let e = M.el.get(id); if (!e) { e = h('div', { class: 'mz' }, ...kurti()); const g = (M.gimimai.get(id) ?? -99) - Pasaulis.t; if (g > -5) e.style.setProperty('--uz', Math.max(0, g + 1.3) + 's'); M.el.set(id, e); M.mazgai.append(e); } return e; };
  for (let g = 0; g < sk.karta; g++) {
    const id = 't' + g, x = (S.seima.tarp || {})[g] || {}, e = gauti(id, () => [h('button', { class: 'kortele tarp', onclick: () => tarpoForma(g) })]), k = e.firstChild, v = [x.vardas, x.pavarde].filter(Boolean).join(' ');
    const sig = v + x.metai + tarpoZodis(g); if (k.sig !== sig) { k.sig = sig; rc(k, h('small', {}, tarpoZodis(g)), h('b', {}, v || (g ? 'Įrašyti vardą' : LS.get('saknys.vardas') || (S.seima.pavyzdys ? 'Čia būtum tu' : 'Tavo vardas'))), x.metai ? h('span', {}, `${x.metai} m.`) : null); k.classList.toggle('tuscia', !v && g > 0); }
    e.classList.toggle('tu', g === 0);
  }
  const kt = kitasKasti();
  for (const a of Object.values(S.seima.asmenys)) {
    const id = aid(a), e = gauti(id, () => [h('button', { class: 'kortele', onclick: () => { if (!S.kasamas) { S.pasirinktas = id; S.pranesimas = null; garsas('tik'); if (M.skydas) M.skydas.classList.remove('nuleista'); render(); } } }), h('button', { class: 'kasti-cia', onclick: () => { if (!S.kasamas) kasti(id); } }, ikona(IK.kasti), h('span', {}, 'Kasti'))]), k = e.firstChild, b = e.lastChild;
    const sig = JSON.stringify([a.vardas, a.pavarde, a.metai, a.paklaida, a.lygis, !!a.krikstas, kasTau(a)]);
    if (k.sig !== sig) { k.sig = sig; rc(k, h('small', {}, kasTau(a)), h('b', {}, pilnas(a) || 'Įrašyti vardą'), h('span', {}, a.metai == null ? 'metai nežinomi' : a.krikstas ? `kr. ${String(a.krikstas.data || a.metai).slice(0, 4)}` : metuTekstas(a))); }
    const pas = S.pasirinktas === id;
    k.className = 'kortele' + (a.krikstas ? ' knygoje' : '') + (pas ? ' pas' : '') + (a.lygis === 'hipotezė' ? ' hipoteze' : '');
    k.setAttribute('aria-pressed', String(pas)); e.classList.toggle('kasama', S.kasamas === id);
    b.hidden = !galimaKasti(a) || a.nerasta || a.metai == null || !!S.kasamas; b.classList.toggle('kvieciu', id === kt); b.setAttribute('aria-label', `Kasti: ${pilnas(a)}`);
  }
  for (const [id, e] of M.el) if (!yra.has(id)) { e.remove(); M.el.delete(id); }
}
function tarpoForma(g) {
  if (S.kasamas) return;
  const x = { vardas: '', pavarde: '', metai: null, ...((S.seima.tarp || {})[g] || {}) }; if (g === 0 && !x.vardas) x.vardas = LS.get('saknys.vardas') || '';
  const l = (p, k, sk) => h('label', { class: 'formos-laukas' }, h('span', {}, p), h('input', { value: x[k] == null ? '' : x[k], inputmode: sk ? 'numeric' : null, maxlength: sk ? 4 : 120, autocomplete: 'off', oninput: (e) => { x[k] = e.target.value; } }));
  const { uzdaryti } = langas([h('h2', {}, tarpoZodis(g)), h('form', { class: 'forma', onsubmit: (e) => { e.preventDefault(); const m = parseInt(x.metai, 10); S.seima.tarp = { ...(S.seima.tarp || {}), [g]: { vardas: didzioji(x.vardas), pavarde: didzioji(x.pavarde), metai: m >= 1500 && m <= 2100 ? m : null } }; if (g === 0 && x.vardas.trim()) LS.set('saknys.vardas', didzioji(x.vardas).split(' ')[0]); issaugoti(); uzdaryti(); render(); } },
    l('Vardas', 'vardas'), l('Pavardė', 'pavarde'), l('Gimimo metai', 'metai', true), h('div', { class: 'eile' }, h('button', { class: 'myg', type: 'button', onclick: () => uzdaryti() }, 'Atšaukti'), h('button', { class: 'myg pagrindinis' }, 'Išsaugoti')))], { tamsus: true });
}
function kasZinoma(a) {
  const m = moteris(a), e = [], vaikas = a.karta > 0 && S.seima.asmenys[`${a.karta - 1}-${a.nr >> 1}`];
  if (a.krikstas) { const d = datosZodziais(a.krikstas.data); e.push(`${m ? 'Pakrikštyta' : 'Pakrikštytas'}${d ? ' ' + d : ''}`.replace(/\.?$/, '.')); } else {
    if (vaikas && vaikas.krikstas) e.push(`${m ? 'Minima' : 'Minimas'} ${moteris(vaikas) ? 'dukros' : 'sūnaus'} ${kilm(vaikas.vardas)} krikšto įraše, ${String(vaikas.krikstas.data || '').slice(0, 4)} m.`);
    e.push(a.metai == null ? 'Gimimo metų dar nežinome.' : vaikas && a.paklaida >= 10 ? `Gimė apie ${a.metai} m. (spėjame pagal vaiko metus).` : a.paklaida > 3 ? `Gimė apie ${a.metai} m.` : `Gimė ${a.metai} m.`);
  }
  if (a.vieta) e.push('Vieta: ' + a.vieta + '.');
  if (a.metai != null && laikmetis(a.metai)) e.push(laikmetis(a.metai));
  return e;
}
const rankenele = () => h('button', { class: 'rankenele', 'aria-label': 'Suskleisti arba išskleisti', onclick: () => { M.skydas.classList.toggle('nuleista'); setTimeout(() => ziuretiI(S.kasamas || S.pasirinktas, 0.7), 330); } });
function asmensSkydas() {
  M.kp = null; M.skydas.classList.remove('kasimo');
  const a = S.pasirinktas && S.seima.asmenys[S.pasirinktas], k = kitasKasti();
  const sig = JSON.stringify([a, S.pranesimas, k, a && !!S.seima.asmenys[tevoId(a)], a && !!S.seima.asmenys[motinosId(a)]]);
  if (sig === M.sig) return; M.sig = sig;
  if (!a) { rc(M.skydas, h('p', {}, 'Pasirink žmogų medyje.')); return; }
  const id = aid(a), b = k && S.seima.asmenys[k], kl = kelias(a), v = [rankenele(), h('div', { class: 'sk-galva' }, h('p', { class: 'rysys' }, kasTau(a), kl ? h('span', {}, kl) : null), h('h2', {}, pilnas(a) || 'Vardo dar nėra'), a.lygis && !a.krikstas ? zenklas(a.lygis) : null)];
  if (S.pranesimas) v.push(h('p', { class: 'zinute' }, S.pranesimas));
  if (galimaKasti(a) && a.metai != null) {
    v.push(h('button', { class: 'myg pagrindinis plotis', onclick: () => kasti(id) }, ikona(IK.kasti), a.nerasta ? 'Ieškoti dar kartą' : `Rasti ${moteris(a) ? 'jos' : 'jo'} tėvus`));
    if (k) v.push(h('button', { class: 'myg plotis', onclick: () => { S.patsToliau = true; kasti(a.nerasta ? (kitasKasti() || id) : id); } }, 'Kask, kol rasi'), h('p', { class: 'pastaba' }, 'Aiškius radinius priims pats, o prie abejotinų sustos ir paklaus.'));
  } else if (a.metai == null) v.push(h('p', { class: 'zinute' }, 'Kad galėtume kasti, įrašyk bent apytikslius gimimo metus.'));
  else if (b) v.push(h('button', { class: 'myg pagrindinis plotis', onclick: () => kasti(k) }, ikona(IK.kasti), 'Kasti toliau: ' + b.vardas));
  else if (S.seima.pavyzdys) v.push(h('p', { class: 'zinute' }, 'Pavyzdinėje šeimoje jau viskas iškasta. Dabar – tavo eilė.'), h('button', { class: 'myg pagrindinis plotis', onclick: () => isNaujo() }, 'Pradėti savo medį'));
  if (S.seima.pavyzdys && Object.keys(S.seima.asmenys).length > 2 && (b || galimaKasti(a))) v.push(h('button', { class: 'myg plotis', onclick: () => isNaujo() }, 'Pradėti savo medį'));
  if (a.prisiminimas) v.push(h('blockquote', {}, a.prisiminimas));
  v.push(h('ul', { class: 'zinoma' }, kasZinoma(a).map((t) => h('li', {}, t))));
  if (a.krikstas) v.push(saltinioKortele(a.krikstas));
  else if ((a.atmesti || []).length) v.push(h('button', { class: 'myg', onclick: () => { S.pranesimas = null; irasyti({ ...a, atmesti: [], nerasta: false }); } }, `Grąžinti atmestus radinius (${a.atmesti.length})`));
  v.push(h('div', { class: 'eile veiksmai' }, h('button', { class: 'myg', onclick: () => asmensForma(a) }, 'Taisyti'),
    !S.seima.asmenys[tevoId(a)] ? h('button', { class: 'myg', onclick: () => asmensForma(naujasProtevis(a, 'v')) }, 'Įrašyti tėtį') : null,
    !S.seima.asmenys[motinosId(a)] ? h('button', { class: 'myg', onclick: () => asmensForma(naujasProtevis(a, 'm')) }, 'Įrašyti mamą') : null,
    a.karta > 0 ? h('button', { class: 'myg', onclick: async () => { if (await klausti(`Pašalinti ${pilnas(a)} ir visus, kurie iš jo rasti?`, 'Pašalinti')) istrinti(id); } }, 'Pašalinti') : null));
  rc(M.skydas, ...v); M.skydas.scrollTop = 0;
}
function saltinioKortele(r) {
  const vieta = h('div', {}); V.vaizdas(r.lapas_id).then((u) => { if (u) rc(vieta, iskarpa(u, r.ribos)); });
  return h('div', { class: 'saltinis' }, vieta, h('div', { class: 'virsus-e' }, zenklas(r.lygis), h('span', {}, datosZodziais(r.data))), h('p', {}, `${r.knyga}, ${r.puslapis} lapas`),
    r.tekstas ? h('details', {}, h('summary', {}, 'Perrašytas tekstas'), h('div', { class: 'perrasas' }, r.tekstas)) : null,
    /^https:\/\//.test(r.nuoroda || '') ? h('a', { href: r.nuoroda, target: '_blank', rel: 'noopener noreferrer' }, 'Atverti originalą') : null);
}
function kasimoSkydas() {
  M.sig = ''; M.skydas.classList.add('kasimo'); M.skydas.classList.remove('nuleista');
  let kp = M.kp;
  if (!kp || kp.id !== S.kasamas) {
    const a = S.seima.asmenys[S.kasamas];
    kp = M.kp = { id: S.kasamas, lapas: new LapoRodinys(), sarasas: new IrasuSarasas(false), ant: h('p', { class: 'pastaba' }), mirga: h('p', { class: 'mirga' }), zing: h('p', { class: 'zingsnis' }), pz: '' };
    kp.dalis = h('div', { class: 'lapo-dalis' }, kp.lapas.el, kp.ant, kp.sarasas.el, kp.mirga);
    rc(M.skydas, h('div', { class: 'kasimo-virsus' }, h('div', {}, h('p', { class: 'rysys' }, 'Ieškau knygose'), h('h2', {}, a ? pilnas(a) : '')), h('button', { class: 'myg mazas', onclick: () => sustabdyti() }, 'Stabdyti')), kp.dalis, kp.zing);
  }
  kp.dalis.hidden = !S.lapas;
  if (S.lapas) { kp.lapas.atnaujinti(S.lapoVaizdas, S.irasai, S.skaitoma); kp.ant.textContent = `${S.lapas.knyga}, ${S.lapas.puslapis} lapas`; kp.sarasas.atnaujinti(S.irasai); kp.mirga.hidden = !S.skaitoma; kp.mirga.textContent = S.irasai.length ? 'Skaitau toliau…' : 'Žiūriu į raštą…'; }
  const z = S.zingsniai[S.zingsniai.length - 1] || '', rod = z && (!S.lapas || !S.skaitoma); kp.zing.hidden = !rod;
  if (rod && z !== kp.pz) { kp.pz = z; kp.zing.textContent = z; kp.zing.style.animation = 'none'; void kp.zing.offsetWidth; kp.zing.style.animation = ''; }
  if (S.irasai.length > 1) M.skydas.scrollTo({ top: M.skydas.scrollHeight, behavior: ramiai.matches ? 'auto' : 'smooth' });
}

// ---------- plakatas: medžio paveikslas, kurį gali nusiųsti šeimai ----------
async function plakatas() {
  const W = 1200, H = 1500, A = S.seima.asmenys, buv = { ...M }; const cv = h('canvas', { class: 'plakato-vaizdas' }); cv.width = W; cv.height = H;
  const PL = { fonas: '#2a1a0e', sriftas: 'Archivo', didysis: '', kortele: 'rgba(24,16,9,.86)', korteleT: '#F0EAD8', knygoje: '#F3EBD3', knygojeT: '#2b1c10', antraste: '#F3EBD3', zyma: 'rgba(240,234,216,.85)', kampas: 0.5, ...((window.STILIUS || {}).plakatas || {}) };
  const GY0 = M.GY; M.GY = 158; M.nw = 268;
  M.v = new Map(); isdestyti(); for (const [k, p] of M.tikslas) M.v.set(k, { ...p }); const gm = M.gimimai; M.gimimai = new Map();
  const v = [...M.v.values()], x0 = Math.min(...v.map((p) => p.x)) - 130, x1 = Math.max(...v.map((p) => p.x)) + 130, y1 = Math.max(...v.map((p) => p.y)) + 150, z = Math.min(0.9, W / (x1 - x0), (H * 0.57) / (y1 - 40));
  const sl = Pasaulis.sluoksnis, au = Pasaulis.augimas; perpiesti(); Pasaulis.sluoksnis = M.GY; Pasaulis.augimas = 1e6;
  const kam = { x: (x0 + x1) / 2, y: (H * 0.5 - H * 0.3) / z, z }, c = cv.getContext('2d');
  c.fillStyle = PL.fonas; c.fillRect(0, 0, W, H);
  if (Pasaulis.nuotrauka) Pasaulis.nuotrauka(W, H, kam, [...Object.values(A)].slice(0, 6).map((a) => ({ ...M.v.get(aid(a)), r: 330, a: 0.9, sp: [1.1, 0.85, 0.55] })), c);
  Pasaulis.sluoksnis = sl; Pasaulis.augimas = au;
  const E = (p) => ({ x: (p.x - kam.x) * z + W / 2, y: (p.y - kam.y) * z + H / 2 }), F = (s, d, w = 100) => { c.font = `${s} ${d}px ${PL.sriftas}, sans-serif`; c.fontStretch = w > 110 ? 'expanded' : 'normal'; };
  await Promise.all([document.fonts.load(`800 40px ${PL.sriftas}`, 'Šąž'), PL.didysis && document.fonts.load(PL.didysis, 'Mš')]); Pasaulis.medzio = Pasaulis.medzioTikslas = 1;
  const kort = (p, t, s, kn) => { const e = E(p), d = Math.max(17, Math.min(27, 21 * z)); F('700', d); const w = Math.max(c.measureText(t).width, 60) + d * 1.6, hh = d * 2.9; c.fillStyle = kn ? PL.knygoje : PL.kortele; c.beginPath(); c.roundRect(e.x - w / 2, e.y - hh / 2, w, hh, d * PL.kampas); c.fill(); c.textAlign = 'center'; c.fillStyle = kn ? PL.knygojeT : PL.korteleT; c.fillText(t, e.x, e.y - d * 0.02); F('500', d * 0.72); c.globalAlpha = 0.8; c.fillText(s, e.x, e.y + d * 0.92); c.globalAlpha = 1; };
  for (let g = 0; g < saknis().karta; g++) { const x = (S.seima.tarp || {})[g] || {}, n = [x.vardas, x.pavarde].filter(Boolean).join(' '); kort(M.v.get('t' + g), n || tarpoZodis(g), n ? tarpoZodis(g).toLowerCase() : ' ', false); }
  for (const a of Object.values(A)) kort(M.v.get(aid(a)), pilnas(a) || '?', [kasTau(a).toLowerCase(), a.metai].filter(Boolean).join(', '), !!a.krikstas);
  const m = seniausi(); c.textAlign = 'left'; c.fillStyle = PL.antraste; F('800', 84, 125); if (PL.didysis) c.font = PL.didysis; c.fillText('Mano šaknys', 52, H - 118); F('500', 32); c.fillStyle = PL.didysis ? PL.zyma : PL.antraste; c.fillText(m ? `siekia ${m} metus` : '', 56, H - 68);
  c.textAlign = 'right'; F('700', 26); c.fillStyle = PL.zyma; c.fillText('Šaknys', W - 50, H - 44); if (S.seima.pavyzdys) { c.textAlign = 'left'; F('500', 22); c.fillText('Pavyzdinė šeima, žmonės išgalvoti', 56, H - 30); }
  M.GY = GY0; M.nw = 0; M.gimimai = gm; M.v = buv.v; M.tikslas = buv.tikslas; if (rodomas === 'medis' || M.v.size) { isdestyti(); perpiesti(); }
  const blob = await new Promise((ok) => cv.toBlob(ok, 'image/png')), f = new File([blob], 'mano-saknys.png', { type: 'image/png' }), dal = navigator.canShare && navigator.canShare({ files: [f] });
  langas([h('h2', {}, 'Tavo medžio paveikslas'), cv, h('div', { class: 'eile' }, dal ? h('button', { class: 'myg pagrindinis', onclick: () => navigator.share({ files: [f], title: 'Mano šaknys' }).catch(() => {}) }, 'Siųsti šeimai') : null, h('button', { class: 'myg' + (dal ? '' : ' pagrindinis'), onclick: () => atsisiusti('mano-saknys.png', blob) }, 'Atsisiųsti'), h('button', { class: 'myg', onclick: (e) => e.target.closest('.uzdanga').dispatchEvent(new CustomEvent('uzdaryti')) }, 'Uždaryti'))], { tamsus: true });
}

// ---------- žmonės ----------
function rodytiZmones() {
  const rezultatai = h('div', { class: 'rezultatai' });
  let laikas = 0, eile = 0;
  const kartos = () => {
    const g = [];
    for (let k = 0; k <= gyliausia(); k++) {
      const zm = Object.values(S.seima.asmenys).filter((a) => a.karta === k).sort((x, y) => x.nr - y.nr);
      if (!zm.length) continue;
      g.push(h('div', { class: 'karta' },
        h('h2', {}, ['Tu', 'Tėvai', 'Seneliai', 'Proseneliai', 'Proproseneliai'][saknis().karta + k] || `Prieš ${saknis().karta + k} kartas`),
        h('div', { class: 'tinklelis' }, zm.map((a) => h('button', { class: 'zmogaus-kortele' + (a.krikstas ? ' knygoje' : ''), onclick: () => { S.pasirinktas = aid(a); S.ekranas = 'medis'; render(); } },
          h('span', { class: 'ap' }, inicialai(a)),
          h('span', {}, h('b', {}, pilnas(a)), h('span', {}, [metuTekstas(a), a.vieta].filter(Boolean).join(' · '))),
          a.krikstas ? h('span', { class: 'rasta-zyma' }, 'Rasta knygoje') : null)))));
    }
    rc(rezultatai, ...g);
  };
  const ivestis = h('input', { class: 'paieska', type: 'search', placeholder: 'Ieškoti perskaitytose knygose', 'aria-label': 'Ieškoti perskaitytose knygose', oninput: () => {
    clearTimeout(laikas);
    const q = ivestis.value.trim();
    if (q.length < 2) { kartos(); return; }
    laikas = setTimeout(async () => {
      const mano = ++eile;
      const rasti = await V.ieskoti(q);
      if (mano !== eile || rodomas !== 'zmones') return;
      rc(rezultatai, 
        h('div', { style: { opacity: 0.75 } }, rasti.length ? `Rasta knygose: ${rasti.length}` : 'Perskaitytose knygose nerasta.'),
        h('div', { class: 'tinklelis' }, rasti.map(rastoKortele)));
    }, 300);
  } });
  rc(app, h('section', { class: 'puslapis' }, h('h1', {}, 'Žmonės'), V.raktas && !S.seima.pavyzdys ? ivestis : null, rezultatai));
  kartos();
}
function rastoKortele(z) {
  const vieta = h('div', {});
  V.vaizdas(z.lapas_id).then((u) => { if (u) rc(vieta, iskarpa(u, z.ribos)); });
  return h('div', { class: 'rasto-kortele popierius' }, vieta,
    h('div', { class: 'didelis' }, [z.vardas_lt || lotyniskai(z.vardas || ''), z.pavarde_lt || lotyniskai(z.pavarde || '')].join(' ')),
    h('div', { class: 'p', style: { fontFamily: 'var(--serifas)', fontStyle: 'italic', opacity: 0.7, fontSize: '15px' } }, `${z.vardas} ${z.pavarde}`),
    h('div', { class: 'mazas' }, [z.vaidmuo, z.data, z.vieta].filter(Boolean).join(' · ')),
    h('div', {}, zenklas(z.pasitikejimas)));
}


// ---------- lapo skaitymas ----------
const SK = { url: null, irasai: [], skaitoma: false, klaida: null, ac: null };
const SKV = {};
function rodytiSkaityma() {
  SKV.lapas = new LapoRodinys(); SKV.sarasas = new IrasuSarasas(true);
  SKV.virsus = h('div', { class: 'eile', style: { alignItems: 'center' } });
  SKV.klaida = h('div', { class: 'zinute' });
  SKV.failas = h('input', { type: 'file', accept: 'image/*', hidden: true, onchange: (e) => { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (f) skaitytiFaila(f); } });
  SKV.ikelti = h('div', { class: 'ikelti' },
    h('p', {}, 'Turi seno lapo nuotrauką? Įkelk ją ir matysi, kaip AI skaito eilutė po eilutės.'),
    h('button', { class: 'myg pagrindinis', onclick: () => SKV.failas.click() }, 'Pasirinkti nuotrauką'), SKV.failas);
  SKV.ikelti.addEventListener('dragover', (e) => { e.preventDefault(); SKV.ikelti.classList.add('virs'); });
  SKV.ikelti.addEventListener('dragleave', () => SKV.ikelti.classList.remove('virs'));
  SKV.ikelti.addEventListener('drop', (e) => { e.preventDefault(); SKV.ikelti.classList.remove('virs'); const f = e.dataTransfer.files && e.dataTransfer.files[0]; if (f) skaitytiFaila(f); });
  SKV.darbas = h('div', { class: 'skaitymo-darbas' }, SKV.virsus, h('div', { class: 'skaitymas' }, SKV.lapas.el, SKV.sarasas.el));
  rc(app, h('section', { class: 'puslapis' }, h('h1', {}, 'Perskaityk man lapą'), SKV.ikelti, SKV.darbas, SKV.klaida));
  atnaujintiSkaityma();
}
function atnaujintiSkaityma() {
  SKV.ikelti.hidden = !!SK.url;
  SKV.darbas.hidden = !SK.url;
  SKV.klaida.hidden = !SK.klaida;
  SKV.klaida.textContent = SK.klaida || '';
  if (!SK.url) return;
  SKV.lapas.atnaujinti(SK.url, SK.irasai, SK.skaitoma);
  SKV.sarasas.atnaujinti(SK.irasai);
  rc(SKV.virsus, ...(SK.skaitoma
    ? [h('span', { class: 'mirga' }, SK.irasai.length ? 'Skaitau toliau…' : 'Žiūriu į raštą…'), h('button', { class: 'myg', onclick: () => { if (SK.ac) SK.ac.abort(); SK.ac = null; SK.skaitoma = false; render(); } }, 'Stabdyti')]
    : [h('b', {}, `Įrašų: ${SK.irasai.length}`), h('button', { class: 'myg', onclick: () => { if (SK.url) URL.revokeObjectURL(SK.url); Object.assign(SK, { url: null, irasai: [], klaida: null }); render(); } }, 'Kitas lapas')]));
}
function skaitytiFaila(f) {
  if (!V.raktas) { prasytiSlaptazodzio(() => skaitytiFaila(f)); return; }
  if (!/^image\//.test(f.type) && !/\.(jpe?g|png|heic|heif|tiff?|webp)$/i.test(f.name || '')) { SK.klaida = 'Čia ne nuotrauka.'; render(); return; }
  if (f.size > 40e6) { SK.klaida = 'Per didelis failas (daugiausia 40 MB).'; render(); return; }
  if (SK.ac) SK.ac.abort();
  if (SK.url) URL.revokeObjectURL(SK.url);
  const ac = new AbortController();
  Object.assign(SK, { url: URL.createObjectURL(f), irasai: [], klaida: null, skaitoma: true, ac });
  render();
  (async () => {
    try {
      for await (const iv of V.skaityti(f, ac.signal)) {
        if (SK.ac !== ac) return;
        if (iv.rusis === 'irasas' && iv.irasas) { SK.irasai.push(iv.irasas); render(); }
        if (iv.rusis === 'klaida') SK.klaida = iv.tekstas;
      }
    } catch (e) { if (!ac.signal.aborted && SK.ac === ac) SK.klaida = e instanceof Klaida ? e.message : 'Ryšys su Šaknų kompiuteriu nutrūko.'; }
    if (SK.ac !== ac) return;
    SK.skaitoma = false; SK.ac = null;
    if (!SK.irasai.length && !SK.klaida && !ac.signal.aborted) SK.klaida = 'Įrašų šiame lape neradau.';
    render();
  })();
}

// ---------- nustatymai ----------
function rodytiNustatymus() {
  const du = (yra, a, b, keisti) => h('div', { class: 'perjungti', role: 'group' }, h('button', { 'aria-pressed': String(!yra), onclick: () => { keisti(false); rodytiNustatymus(); } }, a), h('button', { 'aria-pressed': String(yra), onclick: () => { keisti(true); rodytiNustatymus(); } }, b));
  const eil = (pav, t, v) => h('div', { class: 'nust' }, h('div', {}, h('h2', {}, pav), t ? h('p', {}, t) : null), v), busena = h('div', { class: 'eile' });
  const pb = () => { const b = V.busena; rc(busena, V.raktas ? [h('p', { class: 'busena ' + (V.veikia ? 'gerai' : '') }, V.veikia ? 'Šaknų kompiuteris veikia' : 'Šaknų kompiuteris neatsako', V.veikia && b ? h('span', {}, `Perskaityta lapų: ${b.perskaityta} iš ${b.lapu}. ${b.claude ? '' : 'AI skaitytojas nerastas. '}${b.archyvas ? 'Didysis archyvas prijungtas.' : 'Didysis archyvas dar neprijungtas.'}`) : null), h('button', { class: 'myg', onclick: async () => { await V.patikrinti(); pb(); } }, 'Patikrinti'), h('button', { class: 'myg', onclick: () => { atsijungti(''); rodytiNustatymus(); } }, 'Atsijungti')] : h('button', { class: 'myg', onclick: () => prasytiSlaptazodzio(() => rodytiNustatymus()) }, 'Įvesti slaptažodį')); };
  pb(); if (V.raktas) V.patikrinti().then(() => { if (rodomas === 'nustatymai') pb(); });
  const failas = h('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: async (e) => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    let d = null; try { if (f.size < 2e7) d = tikrintiSeima(JSON.parse(await f.text())); } catch { /* ne tas failas */ }
    if (!d || !d.asmenys['0-0']) { langas([h('h2', {}, 'Čia ne Šaknų failas'), h('p', {}, 'Pasirink failą, kurį anksčiau atsisiuntei iš Šaknų.'), h('button', { class: 'myg', onclick: (x) => x.target.closest('.uzdanga').dispatchEvent(new CustomEvent('uzdaryti')) }, 'Gerai')], { tamsus: true }); return; }
    if (!tuscia() && !(await klausti('Įkeltas medis pakeis dabartinį. Tęsti?', 'Pakeisti'))) return;
    sustabdyti(true); S.seima = d; issaugoti(); S.pasirinktas = '0-0'; S.ekranas = 'medis'; render();
  } });
  rc(app, h('section', { class: 'puslapis siauras' }, h('h1', {}, 'Nustatymai'),
    eil('Raidės', null, du(LS.get('saknys.raides') === '1', 'Įprastos', 'Didelės', (t) => { LS.set('saknys.raides', t ? '1' : null); document.documentElement.classList.toggle('dideles', t); })),
    eil('Garsas', 'Tylus žemės ir radinio garsas.', du(garsasYra(), 'Išjungtas', 'Įjungtas', (t) => { LS.set('saknys.garsas', t ? '1' : null); if (t) garsas('rasta'); })),
    eil('Judesiai', 'Jei nuo judesių svaigsta galva, pasirink ramesnius.', du(ramiai.matches, 'Visi', 'Ramesni', (t) => { LS.set('saknys.ramiai', t ? '1' : null); document.body.classList.toggle('ramiai', t); Pasaulis.ramiai = t; })),
    eil('Medžio paveikslas', 'Atsisiųsk arba nusiųsk šeimai.', h('div', { class: 'eile' }, h('button', { class: 'myg pagrindinis', onclick: () => plakatas() }, 'Sukurti paveikslą'))),
    eil('Atsarginė kopija', 'Medis saugomas tik šiame įrenginyje. Atsisiųsk kopiją, kad jo neprarastum arba perkeltum į kitą.', h('div', { class: 'eile' }, h('button', { class: 'myg', onclick: () => atsisiusti('saknys-medis.json', JSON.stringify(S.seima, null, 1), 'application/json') }, 'Atsisiųsti kopiją'), h('button', { class: 'myg', onclick: () => failas.click() }, 'Įkelti kopiją'), h('button', { class: 'myg', onclick: () => atsisiusti('saknys.ged', gedcom(), 'text/plain') }, 'GEDCOM kitoms programoms'), failas)),
    eil('Skaitymas', S.seima.pavyzdys && !V.raktas ? 'Pavyzdinei šeimai slaptažodžio nereikia.' : null, busena),
    eil('Naujas medis', 'Dabartinis bus ištrintas iš šio įrenginio.', h('div', { class: 'eile' }, h('button', { class: 'myg', onclick: async () => { if (await klausti('Ištrinti dabartinį medį ir pradėti iš naujo?', 'Ištrinti ir pradėti')) isNaujo(); } }, 'Pradėti naują medį'))),
    h('button', { class: 'nuoroda', onclick: () => privatumas() }, 'Privatumas')));
}

// ---------- apatinė juosta ir ekranų keitimas ----------
juosta.append(...[['medis', 'Medis'], ['zmones', 'Žmonės'], ['skaityti', 'Skaityti'], ['nustatymai', 'Nustatymai']].map(([k, t]) => h('button', { 'data-ekranas': k, onclick: () => { S.ekranas = k; garsas('tik'); render(); } }, ikona(IK[k]), h('span', {}, t))));
let rodomas = '';
function render() {
  const norimas = tuscia() ? 'pradzia' : S.ekranas;
  if (norimas !== rodomas) {
    if (rodomas === 'skaityti' && SK.ac) { SK.ac.abort(); SK.ac = null; SK.skaitoma = false; }
    rodomas = norimas; kelione++; if (norimas !== 'pradzia') Pasaulis.medzioTikslas = 1;
    M.fokusas = undefined; document.body.dataset.ekranas = norimas; document.body.classList.toggle('pradzioje', norimas === 'pradzia');
    document.documentElement.classList.toggle('slenka', norimas !== 'medis');
    if (norimas !== 'pradzia' && norimas !== 'medis') { Pasaulis.sviesos = []; Pasaulis.kelias(null); Pasaulis.lempa.jega = 0.55; skristi({ z: 1 }, 0.8); }
    scrollTo(0, 0);
    ({ pradzia: rodytiPradzia, medis: rodytiMedi, zmones: rodytiZmones, skaityti: rodytiSkaityma, nustatymai: rodytiNustatymus })[norimas]();
  }
  if (rodomas === 'medis') atnaujintiMedi();
  if (rodomas === 'skaityti') atnaujintiSkaityma();
  const rodytiR = rodomas === 'medis' && S.radinys;
  juosta.hidden = tuscia() || rodomas === 'pradzia';
  for (const b of juosta.children) { if (b.dataset.ekranas === S.ekranas) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); }
  const raktas = rodytiR ? `${S.kasamas}:${S.radinys.irasas_id}` : '';
  if (raktas !== (radinioLangas ? radinioLangas.raktas : '')) { if (radinioLangas) radinioLangas.u.remove(); radinioLangas = raktas ? { raktas, u: rodytiRadini(S.radinys) } : null; }
}
addEventListener('resize', () => { if (rodomas === 'medis') { Pasaulis.aukstis = innerHeight; isdestyti(); } });
Pasaulis.ramiai = ramiai.matches;
if (S.ekranas === 'medis' && tuscia()) S.ekranas = 'medis';
render();
if (V.raktas) V.patikrinti();
document.body.classList.add('paruosta');
