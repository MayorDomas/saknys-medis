'use strict';
// Pradžia: slenki gilyn po žeme, kiekviena karta – atskiras sluoksnis. Tada pokalbis, kurio atsakymai
// įsirašo į metrikų knygos eilutę, ir iš jos išauga tavo medis.
const PR = { root: null, briaunos: [], vieta: new Map(), D: 600, Z: 700, kadras: null, kiekis: 7 };

const STIL = window.STILIUS || {}, TT = (t) => (STIL.tekstai && STIL.tekstai[t]) || t;
const metuForma = (n) => (n % 10 === 0 || (n % 100 >= 11 && n % 100 <= 19) ? 'metų' : n % 10 === 1 ? 'metus' : 'metus');
const laikmetis = (m) => (m < 1569 ? '' : m < 1795 ? 'Tada dar gyvavo Abiejų Tautų Respublika.'
  : m < 1861 ? 'Tada Lietuvoje dar tebebuvo baudžiava.'
  : m < 1865 ? 'Tai sukilimo ir baudžiavos pabaigos metai.'
  : m < 1905 ? 'Tai spaudos draudimo laikai: lietuviškas knygas slapta nešė knygnešiai.'
  : m < 1918 ? 'Iki nepriklausomos Lietuvos liko vos keleri metai.'
  : m < 1941 ? 'Tai nepriklausomos tarpukario Lietuvos laikai.' : '');
const didzioji = (t) => String(t).trim().split(/\s+/).filter(Boolean).map((z) => z.charAt(0).toUpperCase() + z.slice(1)).join(' ');
const saukinys = (v) => {
  const t = didzioji(v).split(' ')[0] || '';
  for (const [g, k] of [['ius', 'iau'], ['us', 'au'], ['ys', 'y'], ['is', 'i'], ['as', 'ai'], ['ė', 'e']]) if (t.toLowerCase().endsWith(g)) return t.slice(0, -g.length) + k;
  return t;
};
// tekstas pakyla žodis po žodžio
const zodziais = (t, nuo = 0) => { let i = nuo; return t.split(' ').flatMap((z, k) => { const s = h('span', { class: 'zd' }, h('span', {}, z)); s.style.setProperty('--i', i++); return k ? [' ', s] : [s]; }); };
// antrame variante kai kurie tekstai sudėlioti eilutėmis ranka: [įtrauka raidėmis, eilutė]
function eilutes(t, nuo = 0) {
  const paruosta = STIL.eilutes && STIL.eilutes[t]; if (!paruosta) return zodziais(t, nuo);
  let i = nuo;
  return paruosta.flatMap(([x, z], k) => { const el = h('span', { class: 'eil' }, ...zodziais(z, i)); i += z.split(' ').length; el.style.setProperty('--x', x); return k ? [' ', el] : [el]; });
}
// senas užrašas raidė po raidės virsta lietuvišku
function isversti(el, nuo, iki, trukme = 1300) {
  if (ramiai.matches) { el.textContent = iki; return; }
  const n = Math.max(nuo.length, iki.length), t0 = performance.now(), Z = 'аеиоъѣжкszłąęœ';
  el.setAttribute('aria-label', iki);
  const k = (t) => {
    const u = Math.min(1, (t - t0) / trukme), r = u * (n + 4); let s = '';
    for (let i = 0; i < n; i++) s += i < r - 4 ? (iki[i] || '') : i < r ? Z[(Math.random() * Z.length) | 0] : (nuo[i] || '');
    el.textContent = u >= 1 ? iki : s;
    if (u < 1 && el.isConnected) requestAnimationFrame(k);
  };
  requestAnimationFrame(k);
}
// kameros kelionė
let kelione = 0;
function skristi(i, trukme = 1.6) {
  const n = ++kelione, k = Pasaulis.kam, a = { ...k }, t0 = Pasaulis.t, b = { ...a, ...i };
  if (ramiai.matches) trukme = 0.01;
  return new Promise((ok) => {
    const f = () => {
      if (n !== kelione) { Pasaulis.kadrai.delete(f); ok(false); return; }
      const u = Math.min(1, (Pasaulis.t - t0) / trukme), e = u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2;
      k.x = a.x + (b.x - a.x) * e; k.y = a.y + (b.y - a.y) * e; k.z = a.z * (b.z / a.z) ** e;
      if (u >= 1) { Pasaulis.kadrai.delete(f); ok(true); }
    };
    Pasaulis.kadrai.add(f);
  });
}

// ---------- didžiosios šaknys: 7 kartos, 254 protėviai ----------
// kelias (tik su kryptimis): pasirinkti protėviai. Kelias visada eina žemyn per vidurį, kitos šakos lieka šonuose. Be kelio – visas medis vienodai.
function saknuTinklas(kelias) {
  const W = innerWidth, H = innerHeight, D = PR.D = STIL.kryptys ? Math.max(480, H * 0.64) : Math.max(560, H * 0.86), m = W < 820 ? 0.6 : 1;
  Pasaulis.sluoksnis = D; Pasaulis.aukstis = H;
  const stulpu = STIL.kryptys && !!kelias, pora = W < 820 ? Math.min(184, (W - 24) / 2) : 250;
  const span = STIL.kryptys ? [0, 300, 640, 900, 1300, 1800, 2500, 3400] : [0, 330, 640, 1040, 1750, 2700, 3900, 5600];
  const tevas = [0]; for (let k = 1; k <= PR.kiekis; k++) tevas[k] = stulpu && kelias[k - 1] != null ? kelias[k - 1] : tevas[k - 1] * 2;
  PR.vieta = new Map([['0-0', { x: 0, y: D * 0.16 }]]);
  const vt = (k, n) => {
    const r = Pasaulis.seklas(k * 977 + n * 13);
    if (stulpu) {
      const b = tevas[k - 1] * 2, puse = pora * (k > 4 ? 0.3 : 0.5), zingsnis = pora * [0, 0, 0.8, 0.55, 0.4, 0.3, 0.22, 0.16][k];
      return { x: (n <= b ? -puse - (b - n) * zingsnis : puse + (n - b - 1) * zingsnis) + (k > 4 ? (r() - 0.5) * 30 : 0), y: k * D + (k > 4 || n < b || n > b + 1 ? (r() - 0.5) * D * 0.2 : 0) };
    }
    return { x: ((n + 0.5) / (1 << k) - 0.5) * span[k] * m + (r() - 0.5) * Math.min(80, span[k] / (1 << k) * 0.4), y: k * D + (r() - 0.5) * D * 0.2 };
  };
  const st = (k) => Math.max(1.6, 17 * 0.67 ** (k - 1)) * (W < 820 ? 0.8 : 1);
  PR.briaunos = [{ id: 'kamienas', taskai: [{ x: 0, y: -16 }, { x: 1, y: 12 }, { x: 0, y: 40 }, { x: -1, y: D * 0.09 }, { x: 0, y: D * 0.17 }], r0: 25, r1: 5, storiai: [34, 30, 20.5, 16, 5], gimsta: -9, trunka: 1, sek: 3, plauku: 0 }];
  const mz = [], pg = new Map([['0-0', PR.briaunos[0]]]);
  const nuoKur = (k, n) => { const t = pg.get(`${k - 1}-${n >> 1}`).taskai; return t[k === 1 ? 3 : t.length - 1 - Math.max(1, Math.round(t.length * 0.07))]; };
  // pasirinkta šaknis pirma grįžta į vidurį ir tik tada skiriasi į dvi
  const kamienu = (k, n) => {
    if (!stulpu || k < 2 || k > 5 || n >> 1 !== tevas[k - 1]) return Pasaulis.kreive(nuoKur(k, n), PR.vieta.get(`${k}-${n}`), k * 100 + n);
    const c = { x: 0, y: (k - 0.56) * D };
    return [...Pasaulis.kreive(nuoKur(k, n), c, k * 100 + 7, 0.6), ...Pasaulis.kreive(c, PR.vieta.get(`${k}-${n}`), k * 100 + n, 0.7).slice(1)];
  };
  for (let k = 1; k <= PR.kiekis; k++) for (let n = 0; n < 1 << k; n++) {
    const p = vt(k, n); PR.vieta.set(`${k}-${n}`, p);
    const br = { id: `${k}-${n}`, taskai: kamienu(k, n), r0: st(k) * (k === 1 ? 0.85 : 1), r1: st(k + 1), gimsta: k - 1, trunka: 1, sek: k * 50 + n, plauku: k < 3 ? 13 : k < 6 ? 6 : 2 };
    PR.briaunos.push(br); pg.set(br.id, br);
    mz.push(p.x, p.y, Math.max(3.2, 8 - k), k);
  }
  PR.pagalId = new Map(PR.briaunos.map((b) => [b.id, b]));
  // šoninės šaknys prie paviršiaus: medis laikosi ne ant vieno stulpo
  const son = []; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) son.push({ taskai: Pasaulis.kreive({ x: s * (4 + i * 2), y: 40 - i * 13 }, { x: s * (120 + i * 95) * m, y: D * (0.36 - i * 0.09) }, 700 + i * 7 + s, 0.8), r0: 9.5 - i * 1.4, r1: 0.7, gimsta: -9, trunka: 1, sek: 900 + i * 3 + s, plauku: 12 });
  Pasaulis.saknys([...son, ...PR.briaunos]); Pasaulis.mazgai(STIL.kryptys ? [] : mz);
  PR.briaunos.forEach((b) => { b.taskai.r0 = b.r0; b.taskai.r1 = b.r1; });
}
const kelioTaskai = (k, n) => { const t = []; for (let j = 1; j <= k; j++) t.push(PR.pagalId.get(`${j}-${n >> (k - j)}`).taskai); return t; };

// Kiekvienoje kartoje – dvi kryptys: tėtis ir mama. Paspaudus šaknis nusidažo rašalu ir nukeliaujama giliau.
function kryptys(Z, siauras) {
  const D = PR.D, el = h('div', { class: 'kryptys' }, h('span', { class: 'krypties-tu', style: { left: '0px', top: Z + 60 + 'px' } }, 'Tu')), poros = [];
  const eina = PR.eina = (PR.eina || []).slice(), metai = (k) => `apie ${Math.round((new Date().getFullYear() - k * 28 - 20) / 10) * 10}`;
  let dazo = eina.length; const K = { el };
  const dazyti = () => Pasaulis.siulas && Pasaulis.siulas(eina.map((n, i) => ({ ...PR.pagalId.get(`${i + 1}-${n}`), gimsta: i, trunka: 1 })), () => dazo);
  const zymeti = () => poros.forEach((p, i) => p && p.forEach((b) => { b.classList.toggle('eina', eina[i] === b.n); b.classList.toggle('neina', eina[i] != null && eina[i] !== b.n); b.setAttribute('aria-pressed', String(eina[i] === b.n)); }));
  const rinktis = (k, n) => {
    if (eina[k - 1] !== n) { eina.length = k - 1; eina.push(n); dazo = Math.min(dazo, k - 1); while (poros.length > k) (poros.pop() || []).forEach((b) => b.remove()); saknuTinklas(eina); Pasaulis.augimas = Math.min(Pasaulis.augimas, k); dazyti(); }
    zymeti();
  };
  const pora = (k) => {
    const t = k === 1 ? 0 : eina[k - 2];
    poros[k - 1] = [0, 1].map((m) => {
      const n = t * 2 + m, v = PR.vieta.get(`${k}-${n}`), vardas = k === 4 ? (m ? 'Kas ji?' : 'Kas jis?') : didzioji(kartosZodis(k, m === 1));
      const b = h('button', { class: 'kryptis ' + (m ? 'desinen' : 'kairen'), style: { left: v.x + 'px', top: Z + v.y + 'px' }, onclick: async () => {
        garsas('tik'); rinktis(k, n); const e = ++kelione; await miegoti(ramiai.matches ? 0 : 750);
        if (e === kelione && el.isConnected && !PR.pokalbis) scrollTo({ top: Z + (k < 4 ? k + 1 : 4.92) * D - innerHeight * (siauras ? 0.54 : k < 4 ? 0.7 : 0.6), behavior: ramiai.matches ? 'auto' : 'smooth' });
      } }, h('b', {}, vardas), h('small', {}, metai(k)));
      b.n = n; el.append(b); return b;
    });
    zymeti();
  };
  K.kadras = (y, dt) => {
    // kas slenka nepasirinkęs, tas keliauja tėčio šaknimi
    while (eina.length < 4 && Z + (eina.length + 1) * D - y < innerHeight * 0.2) rinktis(eina.length + 1, eina.length ? eina[eina.length - 1] * 2 : 0);
    for (let k = 1; k <= Math.min(4, eina.length + 1); k++) if (!poros[k - 1] && Pasaulis.augimas > k - 0.12) pora(k);
    dazo = Math.min(eina.length, dazo + dt * Math.max(1.5, (eina.length - dazo) * 2));
  };
  K.riba = () => (eina.length < 4 ? eina.length + 1 : 99); // giliau auga tik pasirinkus
  PR.grazinti = () => { saknuTinklas(eina); Pasaulis.augimas = Math.min(PR.kiekis + 1, K.riba()); dazyti(); };
  dazyti(); return K;
}

function rodytiPradzia() {
  document.body.classList.add('pradzioje');
  saknuTinklas(PR.eina || []);
  const H = innerHeight, D = PR.D, siauras = innerWidth < 820, Z = PR.Z = Math.round(H * (siauras ? 0.84 : 0.83));
  const turi = !tuscia(), knygosY = Z + 5.62 * D, startoY = knygosY + (siauras ? Math.max(1050, H * 1.5) : Math.max(900, H * 1.25)), visas = startoY + Math.max(720, H);
  const pradetiMyg = (kl) => h('button', { class: 'myg pagrindinis ' + (kl || ''), onclick: () => (turi ? testi() : pokalbis()) }, turi ? 'Tęsti savo medį' : 'Rasti savo protėvius');
  const testi = () => { S.ekranas = 'medis'; render(); };
  const sluoksnis = (k, sk, zodis, tekstas, p) => h('section', { class: 'sluoksnis atsiras', style: { top: Z + k * D + 'px' } },
    STIL.eilutes ? h('h2', {}, ...eilutes(TT(`${STIL.skaiciai[sk]} ${zodis}`))) : h('h2', {}, h('b', {}, sk), ' ', h('span', {}, zodis)), h('p', {}, TT(tekstas)), p || null);
  const knyga = knygosScena();
  const etikete = h('div', { class: 'etikete', hidden: true });
  const metaiEl = h('b', {}, String(new Date().getFullYear())), kiekEl = h('span', {}, 'tu');
  const rodiklis = h('div', { class: 'gylis', 'aria-hidden': 'true' }, metaiEl, kiekEl, h('i', {}, h('u', {})));
  const juostele = rodiklis.querySelector('u');
  const kasti1 = h('button', { class: 'myg tylus zemyn', onclick: () => scrollTo({ top: D * 1.02, behavior: ramiai.matches ? 'auto' : 'smooth' }) }, h('i', { 'aria-hidden': 'true' }), 'Arba kask gilyn');
  PR.root = h('section', { class: 'pradzia', style: { height: visas + 'px' } },
    h('div', { class: 'virsus' }, h('span', { class: 'vardas' }, 'Šaknys'),
      turi ? h('button', { class: 'myg mazas', onclick: testi }, 'Mano medis') : h('button', { class: 'myg mazas', onclick: () => scrollTo({ top: knygosY - H * 0.12, behavior: ramiai.matches ? 'auto' : 'smooth' }) }, 'Kaip tai veikia')),
    h('header', { class: 'pirmas', style: { height: Z + 'px' } },
      h('h1', {}, ...eilutes('Kas buvo tavo proproseneliai?')),
      h('p', {}, ...eilutes('AI skaito senas bažnyčių knygas ir randa tavo protėvius vardu ir pavarde.', 4)),
      h('div', { class: 'eile' }, pradetiMyg(), kasti1)),
    sluoksnis(1, '2', 'tėvai', 'Nuo jų prasideda tavo šaknys.'),
    sluoksnis(2, '4', 'seneliai', 'Paklausk jų, kol gali.'),
    sluoksnis(3, '8', 'proseneliai', 'Ar žinai visų aštuonių vardus?', STIL.kryptys ? null : h('p', { class: 'uzuomina' }, TT(matchMedia('(hover: hover)').matches ? 'Užvesk žibintą ant šviečiančio taško.' : 'Paliesk šviečiantį tašką.'))),
    sluoksnis(4, '16', 'proprosenelių', 'Čia šeimos atmintis dažniausiai baigiasi. Toliau tamsu, bet žibintas tavo rankose.'),
    h('section', { class: 'sluoksnis atsiras', style: { top: Z + 4.92 * D + 'px' } }, h('h2', { class: 'sakinys' }, ...(STIL.eilutes ? eilutes('Bet juos kažkas užrašė.') : ['Bet juos kažkas užrašė.'])),
      h('p', {}, 'Bažnyčiose į metrikų knygas ranka rašė krikštus, santuokas ir mirtis: lotyniškai, lenkiškai, rusiškai.')),
    h('div', { class: 'knygos-vieta', style: { top: knygosY + 'px' } }, knyga.el),
    h('section', { class: 'startas atsiras', style: { top: startoY + 'px' } },
      h('h2', {}, ...(STIL.eilutes ? eilutes('O ką seniausią prisimeni tu?') : ['O ką seniausią prisimeni tu?'])),
      h('p', {}, 'Užtenka vardo, pavardės ir apytikslių metų. Toliau ieškosime kartu.'),
      h('div', { class: 'eile' }, pradetiMyg('didelis'), h('button', { class: 'myg tylus', onclick: () => { kelione++; pradetiPavyzdi(true); } }, 'Pirma išbandyti su pavyzdine šeima')),
      h('footer', {}, h('p', {}, 'Tavo medis saugomas tik tavo telefone ar kompiuteryje. Paskyros nereikia.'),
        h('button', { class: 'nuoroda', onclick: () => privatumas() }, 'Privatumas'))),
    etikete, rodiklis);
  const kr = STIL.kryptys ? kryptys(Z, siauras) : null;
  if (kr) PR.root.append(kr.el);
  if (kr && siauras) PR.root.querySelectorAll('.sluoksnis').forEach((x, i) => { if (i < 4) { x.style.top = Z + (i + 1) * D + 52 + 'px'; x.style.transform = 'none'; } }); // telefone tekstas – po lentelėmis
  rc(app, PR.root);

  const st = new IntersectionObserver((e) => e.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('matosi'); st.unobserve(x.target); } }), { threshold: 0.25 });
  PR.root.querySelectorAll('.atsiras').forEach((x) => st.observe(x));
  const st2 = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { st2.disconnect(); knyga.pradeti(); } }, { threshold: 0.35 });
  st2.observe(knyga.el);

  // lietimas: artimiausias protėvis
  let rodo = '', metai0 = 0;
  const ziureti = (sx, sy, riba) => {
    const p = Pasaulis.iPasauli(sx, sy); let id = '', bd = riba * riba;
    for (const [i, v] of PR.vieta) { if (i === '0-0') continue; const d = (v.x - p.x) ** 2 + (v.y - p.y) ** 2; if (d < bd && Pasaulis.augimas > +i.split('-')[0]) { bd = d; id = i; } }
    if (id === rodo || STIL.kryptys) return;
    rodo = id;
    if (!id) { etikete.hidden = true; Pasaulis.kelias(null); return; }
    const [k, n] = id.split('-').map(Number), v = PR.vieta.get(id);
    rc(etikete, h('b', {}, 'Tavo ' + kartosZodis(k, n % 2 === 1)), k > 1 ? h('span', {}, keliasZodziais(k, n)) : null, k > 2 ? h('small', {}, `gimė maždaug prieš ${Math.round((k * 28 + 20) / 10) * 10} metų`) : null);
    etikete.hidden = false; etikete.classList.remove('rodo'); void etikete.offsetWidth; etikete.classList.add('rodo');
    etikete.style.top = Z + v.y + 'px';
    Pasaulis.kelias([kelioTaskai(k, n)], [1, 0.72, 0.38]); garsas('tik');
  };
  PR.root.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') ziureti(e.clientX, e.clientY, 46); });
  PR.root.addEventListener('pointerdown', (e) => { if (!e.target.closest('button,a,input,.knyga')) ziureti(e.clientX, e.clientY, 90); });
  addEventListener('scroll', () => { if (rodo && PR.ranka !== 'pele') { const v = PR.vieta.get(rodo), y = Pasaulis.iEkrana(v.x, v.y).y; if (y < 60 || y > innerHeight - 60) { rodo = ''; etikete.hidden = true; Pasaulis.kelias(null); } } }, { passive: true });

  Pasaulis.augimas = 0.2; Pasaulis.lempa.jega = 0; Pasaulis.sviesos = []; Pasaulis.kelias(null);
  let W0 = innerWidth, kx = siauras ? 0 : -innerWidth * (STIL.slinktis || 0.17);
  if (PR.kadras) Pasaulis.kadrai.delete(PR.kadras);
  PR.kadras = (dt) => {
    if (rodomas !== 'pradzia' || PR.pokalbis) return;
    const y = scrollY, L = Pasaulis.lempa, k = Pasaulis.kam;
    if (kr) kr.kadras(y, dt);
    const pasl = kr ? kx : siauras ? (y > knygosY - H ? 0 : (L.sx / innerWidth - 0.5) * Math.min(170, y * 0.12)) : kx + (L.sx / innerWidth - 0.5) * Math.min(70, y * 0.08);
    k.x += (pasl - k.x) * (1 - 0.02 ** dt); k.y = y + Pasaulis.H / 2 - Z; k.z = 1;
    const apacia = y + Pasaulis.H - Z, tiks = Math.min(kr ? kr.riba() : 99, Math.max(0.5, (apacia - Pasaulis.H * 0.16) / D));
    if (tiks > Pasaulis.augimas) Pasaulis.augimas += (tiks - Pasaulis.augimas) * (1 - 0.06 ** dt);
    if (kr) kr.el.style.transform = `translateX(${(innerWidth / 2 - k.x).toFixed(1)}px)`;
    const gyl = Math.max(0, k.y);
    L.jega += ((gyl > 0 ? 0.35 + Math.min(1, gyl / (D * 2)) * 0.75 : 0.25) - L.jega) * (1 - 0.05 ** dt); L.spind = Math.min(400, 250 + innerWidth * 0.11);
    const m = Math.round(new Date().getFullYear() - Math.max(0, gyl / D) * 30);
    if (m !== metai0) { metai0 = m; metaiEl.textContent = String(Math.max(1700, m)); const g = Math.min(8, Math.floor(gyl / D + 0.35)); kiekEl.textContent = g < 1 ? 'tu' : (2 ** (g + 1) - 2).toLocaleString('lt-LT') + ' ' + zmoniu(2 ** (g + 1) - 2); }
    rodiklis.classList.toggle('rodo', gyl > 40 && y < (siauras ? knygosY - H * 0.55 : startoY - H * 0.6)); juostele.style.transform = `scaleY(${Math.min(1, y / (startoY - H))})`;
    if (rodo) etikete.style.left = Math.max(140, Math.min(innerWidth - 140, Pasaulis.iEkrana(PR.vieta.get(rodo).x, 0).x)) + 'px';
  };
  Pasaulis.kadrai.add(PR.kadras);
  Pasaulis.kam.x = siauras ? 0 : kx;
  // kiek vietos medžiui lieka po tekstu (laja siekia ~470 taškų virš žemės)
  const tilptiMedziui = () => {
    const p = PR.root.isConnected && PR.root.querySelector('.pirmas p'); if (!p) return;
    const apacia = p.getBoundingClientRect().bottom + scrollY;
    Pasaulis.medzioTikslas = siauras ? Math.max(STIL.medzioMin || 0.42, Math.min(1, (Z - apacia - 6) / (STIL.medzioAukstis || 470))) : Math.min(STIL.eilutes ? innerWidth / 1150 : 9, Math.max(0.6, Math.min(STIL.eilutes ? 1.15 : 1, H / 860)) * (STIL.medis || 1));
  };
  tilptiMedziui(); Pasaulis.medzio = Pasaulis.medzioTikslas; document.fonts.ready.then(tilptiMedziui);
  PR.perdaryti = () => { if (rodomas === 'pradzia' && !PR.pokalbis && innerWidth !== W0) { W0 = innerWidth; const d = scrollY; rodytiPradzia(); scrollTo(0, d); } };
}
addEventListener('resize', () => { clearTimeout(PR.rl); PR.rl = setTimeout(() => PR.perdaryti && PR.perdaryti(), 250); });

// ---------- lapas, kurį lankytojo akyse skaito AI ----------
function knygosScena() {
  const ZING = ['Kazimieras Kazlauskas', 'Juozapas Kazlauskas', 'Antanas Kazlauskas', 'Mykolas Kazlauskas'];
  const lapas = new LapoRodinys(), rasta = h('div', { class: 'knygos-rasta', 'aria-live': 'polite' }), metai = h('ol', { class: 'knygos-metai' });
  const lupa = h('div', { class: 'lupa', 'aria-hidden': 'true' }), vieta = h('div', { class: 'knygos-lapas' }, lapas.el, lupa);
  const el = h('section', { class: 'knyga' }, h('div', { class: 'knygos-antraste' }, h('h2', {}, TT('Žiūrėk, kaip AI skaito')), h('p', {}, 'Ieškome Kazimiero Kazlausko, gimusio 1880 metais.')), vieta, h('div', { class: 'knygos-sonas' }, metai, rasta));
  vieta.addEventListener('pointermove', (e) => {
    const im = lapas.el.querySelector('img'); if (!im) return;
    const r = im.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, M = 2.3, d = lupa.offsetWidth / 2, v = vieta.getBoundingClientRect();
    if (x < 0 || y < 0 || x > r.width || y > r.height) { lupa.classList.remove('rodo'); return; }
    Object.assign(lupa.style, { left: e.clientX - v.left + 'px', top: e.clientY - v.top + 'px', backgroundImage: `url("${im.src}")`, backgroundSize: `${r.width * M}px ${r.height * M}px`, backgroundPosition: `${d - x * M}px ${d - y * M}px` });
    lupa.classList.add('rodo');
  });
  vieta.addEventListener('pointerleave', () => lupa.classList.remove('rodo'));
  let eiga = 0;
  const skaityti = async (i) => {
    const mano = ++eiga, gyvas = () => mano === eiga && el.isConnected, lauk = async (ms) => { await miegoti(ramiai.matches ? 250 : ms); if (!gyvas()) throw 0; };
    let d; try { d = await PVZ.duoti(); } catch (e) { rc(rasta, h('p', {}, e.message), h('button', { class: 'myg', onclick: () => skaityti(i).catch(() => {}) }, 'Bandyti dar kartą')); return; }
    const r = d.radiniai[ZING[i]], l = d.lapai.find((x) => x.id === r.lapas_id), rodomi = [];
    [...metai.children].forEach((x, j) => { x.className = j < i ? 'buvo' : j === i ? 'dabar' : ''; });
    rc(rasta, h('p', { class: 'mirga' }, 'Žiūriu į raštą…'));
    lapas.atnaujinti(l.vaizdas, [], true);
    await lauk(2100);
    for (const ir of l.irasai) {
      const tinka = JSON.stringify(ir.ribos) === JSON.stringify(r.ribos), p = pagrindinis(ir);
      rodomi.push({ ...ir, tinka }); lapas.atnaujinti(l.vaizdas, rodomi, true); garsas(tinka ? 'tinka' : 'lapas');
      const v = h('b', {}, parasyta(p)); rc(rasta, h('div', { class: 'knygos-vardas' + (tinka ? ' tinka' : '') }, h('small', {}, `${ir.eil_nr} įrašas`), v));
      await lauk(650); isversti(v, parasyta(p), lietuviskai(p), 900); await lauk(tinka ? 1700 : 1250);
      if (tinka) break;
    }
    lapas.atnaujinti(l.vaizdas, rodomi, false);
    const kitas = ZING[i + 1];
    rc(rasta, h('div', { class: 'knygos-vardas tinka' }, h('small', {}, `Radome: ${datosZodziais(r.data)}`), h('b', {}, lietuviskai(r.asmuo)),
      h('dl', {}, h('dt', {}, 'Tėvas'), h('dd', {}, lietuviskai(r.tevas)), h('dt', {}, 'Motina'), h('dd', {}, lietuviskai(r.motina)))),
    kitas ? h('button', { class: 'myg pagrindinis', onclick: () => skaityti(i + 1).catch(() => {}) }, `Kasti giliau: ${kitas.split(' ')[0]}`)
      : h('p', { class: 'knygos-pabaiga' }, `Keturi lapai, ir nuo 1880 metų jau nusikasėme iki ${lietuviskai(r.tevas).split(' ')[0] === 'Jurgis' ? 'Jurgio' : 'jo tėvo'}, gimusio apie 1768 metus.`),
    h('p', { class: 'pastaba' }, 'Lapas pavyzdinis, žmonės išgalvoti. Bet AI jį perskaitė iš tikrųjų, čia matai to skaitymo įrašą.'));
  };
  rc(metai, ...[1880, 1852, 1824, 1796].map((m, i) => h('li', {}, h('button', { onclick: () => skaityti(i).catch(() => {}) }, String(m)))));
  return { el, pradeti: () => skaityti(0).catch(() => {}) };
}

function privatumas() {
  langas([h('h2', {}, 'Privatumas'),
    h('p', {}, 'Tavo medis – vardai, metai, prisiminimai – saugomas tik šio įrenginio naršyklėje. Mes jo nematome.'),
    h('p', {}, 'Kai paspaudi „Kasti“, į Šaknų kompiuterį nukeliauja ieškomo žmogaus vardas, pavardė, gimimo metai, kaimas ir parapija. Tai tik paieškai, jos neįrašome.'),
    h('p', {}, 'Kai įkeli lapo nuotrauką, ji lieka Šaknų kompiuteryje, kad galėtum ją rasti vėliau. Kiti lankytojai jos nemato. Lapų tekstą perskaito AI (Claude, kurį kuria „Anthropic“).'),
    h('p', {}, 'Lankytojų nesekame, reklamų ir stebėjimo slapukų nėra. Ištrinti medį gali nustatymuose.'),
    h('button', { class: 'myg', onclick: (e) => e.target.closest('.uzdanga').dispatchEvent(new CustomEvent('uzdaryti')) }, 'Supratau')]);
}

// ---------- pokalbis ----------
function pokalbis() {
  if (PR.pokalbis) return;
  const A = { vardas: '', kas: null, puse: undefined, v: '', p: '', metai: '', vieta: '', parapija: '', prisiminimas: '' };
  PR.pokalbis = true;
  const nuo = scrollY;
  document.body.classList.add('kalbasi');
  if (STIL.kryptys) { saknuTinklas(null); Pasaulis.siulas(null); Pasaulis.augimas = 0.2; }
  Pasaulis.augimas = Math.max(Pasaulis.augimas, 0); Pasaulis.zymes = 1;
  const scena = h('div', { class: 'pk-scena' }), atgal = h('button', { class: 'myg tylus pk-atgal', onclick: () => eiti(-1) }, '← Atgal'), uzd = h('button', { class: 'myg tylus pk-uzdaryti', onclick: () => iseiti() }, 'Uždaryti');
  const irasas = h('div', { class: 'pk-irasas', 'aria-hidden': 'true' }), eiga = h('div', { class: 'pk-eiga', 'aria-hidden': 'true' }, h('i', {}));
  const root = h('section', { class: 'pokalbis', role: 'dialog', 'aria-label': 'Apie seniausią giminaitį' }, h('div', { class: 'pk-virsus' }, atgal, eiga, uzd), scena, irasas);
  app.append(root);
  // šaknys auga, kol kalbamės
  const auga = (dt) => { if (!PR.pokalbis) { Pasaulis.kadrai.delete(auga); return; } Pasaulis.augimas = Math.min(PR.kiekis + 1, Pasaulis.augimas + dt * 2.4); Pasaulis.lempa.jega += (0.95 - Pasaulis.lempa.jega) * dt * 2; Pasaulis.zymes = Math.max(0, Pasaulis.zymes - dt * 2); };
  Pasaulis.kadrai.add(auga);
  const siauras = innerWidth < 820, D = PR.D;
  const kur = (g, n) => { const v = PR.vieta.get(`${g}-${n}`); return skristi({ x: v.x - (siauras ? 0 : innerWidth * 0.2), y: v.y + innerHeight * (siauras ? 0.3 : 0.12), z: 1 }, 1.7); };
  const m = () => A.kas[1] === 1, g = () => A.kas[0], nr = () => (A.puse ? 2 ** (g() - 1) : 0) + A.kas[1], jis = () => (m() ? 'ji' : 'jis');
  const zymeti = (kas, puse) => {
    if (!kas) { Pasaulis.kelias(null); return; }
    const [k, l] = kas, v = [];
    for (let n = 0; n < 1 << k; n++) if (n % 2 === l && (puse == null || k < 2 || n >> (k - 1) === puse)) v.push(kelioTaskai(k, n));
    Pasaulis.kelias(v, [1, 0.72, 0.38]);
  };
  const rasyti = () => {
    const d = [];
    if (A.kas) d.push(h('small', {}, 'Tavo ' + kartosZodis(g(), m()) + (A.puse == null || g() < 2 ? '' : A.puse ? ' iš mamos pusės' : ' iš tėčio pusės')));
    if (A.v) d.push(h('b', {}, `${A.v} ${A.p}`));
    const e = [A.metai && `${m() ? 'gimusi' : 'gimęs'} apie ${A.metai} m.`, A.vieta && `kaimas: ${A.vieta}`, A.parapija && `parapija: ${A.parapija}`].filter(Boolean);
    if (e.length) d.push(h('span', {}, e.join(', ')));
    if (A.prisiminimas) d.push(h('em', {}, `„${A.prisiminimas}“`));
    rc(irasas, ...d); irasas.classList.toggle('rodo', d.length > 0);
  };
  const variantai = (sar, dabar, perziura, ok) => h('div', { class: 'pk-variantai' }, sar.map(([t, v, kl], i) => {
    const b = h('button', { class: 'pk-variantas ' + (kl || '') + (dabar === v || (Array.isArray(v) && dabar && v.join() === dabar.join()) ? ' buvo' : ''), onclick: () => { garsas('tik'); ok(v); }, onpointerenter: () => perziura && perziura(v), onfocus: () => perziura && perziura(v) }, t);
    b.style.setProperty('--i', i); return b;
  }));
  const laukas = (pav, k, o = {}) => h('label', { class: 'pk-laukas' }, h('span', {}, pav), o.ilgas
    ? h('textarea', { rows: 3, maxlength: 600, placeholder: o.pvz || '', oninput: (e) => { A[k] = e.target.value; } }, A[k])
    : h('input', { value: A[k], placeholder: o.pvz || '', autocomplete: 'off', spellcheck: 'false', autocapitalize: o.sk ? null : 'words', inputmode: o.sk ? 'numeric' : null, maxlength: o.sk ? 4 : 120, oninput: (e) => { if (o.sk) e.target.value = e.target.value.replace(/\D/g, ''); A[k] = e.target.value; if (o.keisti) o.keisti(); } }));
  const forma = (laukai, tikrinti, kitas = 'Toliau', praleisti) => {
    const kl = h('p', { class: 'klaida', role: 'alert' });
    return h('form', { class: 'pk-forma', novalidate: true, onsubmit: (e) => { e.preventDefault(); const t = tikrinti ? tikrinti() : ''; if (t) { kl.textContent = ''; void kl.offsetWidth; kl.textContent = t; const tu = [...e.target.querySelectorAll('input')].find((x) => !x.value.trim()); if (tu) tu.focus(); return; } eiti(1); } },
      ...laukai, kl, h('div', { class: 'eile' }, h('button', { class: 'myg pagrindinis', type: 'submit' }, kitas), praleisti ? h('button', { class: 'myg tylus', type: 'button', onclick: () => { praleisti(); eiti(1); } }, 'Nežinau') : null));
  };
  const ZING = [
    { k: () => 'Labas. Kuo tu vardu?', praleisti: () => !!LS.get('saknys.vardas'), v: () => { zymeti(null); return forma([laukas('Tavo vardas', 'vardas')], () => (A.vardas.trim() ? '' : 'Parašyk savo vardą.')); }, po: () => { A.vardas = didzioji(A.vardas); LS.set('saknys.vardas', A.vardas.split(' ')[0]); } },
    { k: () => { const v = LS.get('saknys.vardas'); return (v ? saukinys(v) + ', kas' : 'Kas') + ' seniausias tavo giminėje, kurį prisimeni ar apie kurį girdėjai?'; }, kam: () => skristi({ x: siauras ? 0 : -innerWidth * 0.3, y: D * 2 + innerHeight * (siauras ? 0.16 : 0), z: siauras ? 0.62 : 0.72 }, 2),
      v: () => variantai([['Prosenelis', [3, 0]], ['Prosenelė', [3, 1]], ['Senelis', [2, 0]], ['Močiutė', [2, 1]], ['Tėtis', [1, 0]], ['Mama', [1, 1]]], A.kas, (v) => zymeti(v), (v) => { if (A.kas && A.kas.join() !== v.join()) A.puse = undefined; A.kas = v; zymeti(v); eiti(1); }) },
    { k: () => 'Iš tėčio ar iš mamos pusės?', praleisti: () => g() < 2, v: () => { zymeti(A.kas); return variantai([['Iš tėčio', 0], ['Iš mamos', 1], ['Nežinau', null, 'tylus']], A.puse, (v) => zymeti(A.kas, v), (v) => { A.puse = v; zymeti(A.kas, v); eiti(1); }); } },
    { k: () => `Kuo ${jis()} vardu?`, kam: () => { zymeti(null); Pasaulis.kelias([kelioTaskai(g(), nr())], [1, 0.72, 0.38]); return kur(g(), nr()); },
      v: () => forma([laukas('Vardas', 'v', { pvz: m() ? 'Rozalija' : 'Kazimieras' }), laukas(m() ? 'Mergautinė pavardė' : 'Pavardė', 'p', { pvz: m() ? 'Petrauskaitė' : 'Kazlauskas' })], () => (!A.v.trim() ? 'Parašyk vardą.' : !A.p.trim() ? (m() ? 'Reikia pavardės. Jei mergautinės nežinai, parašyk, kokią žinai.' : 'Be pavardės knygose nerasime. Parašyk, kaip prisimeni.') : '')), po: () => { A.v = didzioji(A.v); A.p = didzioji(A.p); } },
    { k: () => `Kada ${jis()} gimė?`, v: () => {
      const dab = new Date().getFullYear(), pr = h('p', { class: 'pk-laikmetis' }), t = () => { const x = +A.metai; rc(pr, x >= 1500 && x <= dab ? [h('b', {}, `Prieš ${dab - x} ${metuForma(dab - x)}. `), laikmetis(x)] : 'Užtenka spėjimo.'); };
      const l = laukas('Gimimo metai', 'metai', { sk: true, pvz: '1885', keisti: () => { t(); slk.value = A.metai || 1885; } }), slk = h('input', { type: 'range', min: 1760, max: Math.min(1970, dab), step: 1, value: A.metai || 1885, 'aria-label': 'Slinkti metus', oninput: (e) => { A.metai = e.target.value; l.querySelector('input').value = A.metai; t(); } });
      t(); return forma([l, slk, pr], () => (+A.metai >= 1500 && +A.metai <= dab ? '' : 'Parašyk metus keturiais skaitmenimis, pavyzdžiui, 1885.')); } },
    { k: () => `Iš kur ${jis()} ${m() ? 'kilusi' : 'kilęs'}?`, v: () => forma([laukas('Kaimas ar miestelis', 'vieta', { pvz: 'Juodonys' }), laukas('Bažnyčia, kurioje krikštijo', 'parapija', { pvz: 'Svėdasai' }), h('p', { class: 'pk-pastaba' }, 'Nežinai bažnyčios? Parašyk artimiausią miestelį, kuriame ji yra.')], null, 'Toliau', () => { A.vieta = ''; A.parapija = ''; }), po: () => { A.vieta = didzioji(A.vieta); A.parapija = didzioji(A.parapija); } },
    { k: () => `Ką dar apie ${m() ? 'ją' : 'jį'} prisimeni?`, v: () => forma([laukas('Kuo dirbo, kur gyveno, ką pasakojo', 'prisiminimas', { ilgas: true })], null, 'Pradėti kasti'), po: () => { A.prisiminimas = A.prisiminimas.trim(); } },
  ];
  let i = -1, uzimta = false;
  const klaus = new Set();
  async function eiti(kryptis) {
    if (uzimta) return;
    uzimta = true;
    if (kryptis > 0 && i >= 0 && ZING[i].po) ZING[i].po();
    if (i >= 0) rasyti();
    let j = i + kryptis;
    while (ZING[j] && ZING[j].praleisti && !klaus.has(j) && ZING[j].praleisti()) j += kryptis;
    if (j < 0) { uzimta = false; iseiti(); return; }
    scena.classList.add('iseina');
    await miegoti(i < 0 ? 350 : ramiai.matches ? 60 : 420);
    if (!root.isConnected) return;
    if (j >= ZING.length) { baigti(); return; }
    i = j; if (i === 0) klaus.add(0);
    const z = ZING[i];
    if (z.kam && kryptis > 0 || i === 1) z.kam();
    eiga.firstChild.style.transform = `scaleX(${(i + 1) / ZING.length})`;
    rc(scena, h('h2', {}, ...eilutes(z.k())), z.v());
    scena.classList.remove('iseina');
    uzimta = false;
    const f = scena.querySelector('input:not([type=range]),textarea'); if (f) setTimeout(() => { if (f.isConnected) f.focus({ preventScroll: true }); }, siauras ? 900 : 450);
  }
  async function baigti() {
    rasyti(); root.classList.add('finalas'); rc(scena, h('h2', {}, ...eilutes(`${A.v}, eime ieškoti.`)));
    scena.classList.remove('iseina');
    const v = PR.vieta.get(`${g()}-${nr()}`);
    skristi({ x: v.x - (siauras ? 0 : innerWidth * 0.14), y: v.y + innerHeight * 0.08, z: 1.25 }, 1.8);
    await miegoti(ramiai.matches ? 600 : 1500);
    Pasaulis.sproga(v.x, v.y, 1.2); garsas('rasta');
    await miegoti(ramiai.matches ? 300 : 1300);
    root.classList.add('dingsta');
    await miegoti(500);
    if (!root.isConnected) return;
    const puse = A.puse;
    valyti();
    pradeti(naujasAsmuo({ vardas: A.v, pavarde: A.p, lytis: m() ? 'm' : 'v', metai: +A.metai, paklaida: 6, vieta: A.vieta, parapija: A.parapija || A.vieta, prisiminimas: A.prisiminimas.slice(0, 600) }), false,
      { karta: g(), nr: nr(), puse: puse != null || g() < 2, tikPuse: puse != null && g() >= 3 }, true);
  }
  function valyti() { PR.pokalbis = false; Pasaulis.zymes = 1; kelione++; document.body.classList.remove('kalbasi'); document.removeEventListener('keydown', esc); root.remove(); Pasaulis.kelias(null); }
  function iseiti() { valyti(); if (STIL.kryptys && PR.grazinti) PR.grazinti(); scrollTo(0, nuo); }
  const esc = (e) => { if (e.key === 'Escape' && !sluoksnis.children.length) iseiti(); };
  document.addEventListener('keydown', esc);
  eiti(1);
}
