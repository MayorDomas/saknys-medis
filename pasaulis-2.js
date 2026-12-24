'use strict';
// Antras variantas „Rankraštis“ (adresas /2). Ta pati sąsaja kaip pasaulis.js, kitas piešinys: senas popierius,
// tušo siluetai, lapija iš lapų ir vardų eilučių, rašikliu pažymėtas kelias nuo „tu“ iki klaustuko.
window.STILIUS = {
  medis: 1.2, medzioMin: 0.28, slinktis: 0.155, medzioAukstis: 640, skaiciai: { 2: 'Du', 4: 'Keturi', 8: 'Aštuoni', 16: 'Šešiolika' }, tulpes: true,
  eilutes: { // [įtrauka raidėmis, eilutė]
    'Kas buvo tavo proproseneliai?': [[0, 'Kas buvo'], [11, 'tavo'], [4, 'proproseneliai?']],
    'AI skaito senas bažnyčių knygas ir randa tavo protėvius vardu ir pavarde.': [[0, 'AI skaito'], [6, 'senas bažnyčių knygas'], [2, 'ir randa tavo protėvius'], [13, 'vardu ir pavarde.']],
    'Du tėvai': [[0, 'Du'], [5, 'tėvai']],
    'Nuo jų prasideda tavo šaknys.': [[3, 'Nuo jų prasideda'], [0, 'tavo šaknys.']],
    'Paklausk jų, kol gali.': [[0, 'Paklausk jų,'], [6, 'kol gali.']],
    'Ar žinai visų aštuonių vardus?': [[0, 'Ar žinai'], [5, 'visų aštuonių'], [2, 'vardus?']],
    'Čia šeimos atmintis dažniausiai baigiasi. Toliau atsimena tik popierius.': [[0, 'Čia šeimos atmintis'], [5, 'dažniausiai baigiasi.'], [2, 'Toliau atsimena'], [10, 'tik popierius.']],
  },
  tekstai: {
    'Žiūrėk, kaip AI skaito': 'Žiūrėk, kaip skaitome',
    'Užvesk žibintą ant šviečiančio taško.': 'Užvesk pelę ant šaknies galo.', 'Paliesk šviečiantį tašką.': 'Paliesk šaknies galą.',
    'Čia šeimos atmintis dažniausiai baigiasi. Toliau tamsu, bet žibintas tavo rankose.': 'Čia šeimos atmintis dažniausiai baigiasi. Toliau atsimena tik popierius.',
  },
  plakatas: { fonas: '#EDE2BE', sriftas: "'Old Standard TT'", didysis: "400 88px 'Milonga'", kortele: '#F4ECD2', korteleT: '#20190f', knygoje: '#243F9E', knygojeT: '#F8F1DC', antraste: '#243F9E', zyma: '#20190f', kampas: 0.06 },
};
// Pasaulio matas – ekrano taškai: y = 0 yra žemės paviršius, žemyn gilyn. Be jokių bibliotekų.
const Pasaulis = (() => {
  const cv = document.getElementById('pasaulis');
  const gl = cv.getContext('webgl2', { alpha: false, antialias: true, powerPreference: 'high-performance' });
  const P = {
    yra: !!gl, medzio: 1, medzioTikslas: 1, W: innerWidth, H: innerHeight, t: 0,
    kam: { x: 0, y: 0, z: 1 },
    lempa: { x: 0, y: 0, jega: 0, spind: 330, ranka: false, sx: 0, sy: 0 },
    sviesos: [], sluoksnis: 600, prieblanda: 0, kadrai: new Set(), ramiai: false, rodykGyvu: true,
  };
  const laukia = [];
  document.body.classList.toggle('be-gl', !gl);

  // ---------- pelė ir pirštas: žibintas ----------
  const kelti = (e) => { P.lempa.ranka = true; P.lempa.sx = e.clientX; P.lempa.sy = e.clientY; P.lempa.kada = P.t; };
  addEventListener('pointermove', kelti, { passive: true });
  addEventListener('pointerdown', kelti, { passive: true });
  P.iPasauli = (sx, sy) => ({ x: P.kam.x + (sx - P.W / 2) / P.kam.z, y: P.kam.y + (sy - P.H / 2) / P.kam.z });
  P.iEkrana = (x, y) => ({ x: (x - P.kam.x) * P.kam.z + P.W / 2, y: (y - P.kam.y) * P.kam.z + P.H / 2 });

  // atsitiktinumas, kuris visada toks pat
  const seklas = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  P.seklas = seklas;

  // ---------- šaknų geometrija (veikia ir be WebGL: reikia taškų paspaudimams) ----------
  // Kreivė nuo A iki B: leidžiasi žemyn, vingiuoja, storis r0 → r1
  P.kreive = (A, B, sek, bangos = 1) => {
    const r = seklas(sek), n = Math.max(16, Math.min(80, Math.round(Math.hypot(B.x - A.x, B.y - A.y) / 8)));
    const dy = B.y - A.y, f1 = 2 + r() * 2, f2 = 5 + r() * 4, p1 = r() * 6.28, p2 = r() * 6.28, am = Math.min(26, Math.hypot(B.x - A.x, dy) * 0.055) * bangos;
    const c1 = { x: A.x + (B.x - A.x) * 0.12, y: A.y + dy * 0.5 }, c2 = { x: B.x - (B.x - A.x) * 0.1, y: A.y + dy * 0.55 }, t = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u, l = Math.sin(u * Math.PI);
      t.push({ x: v * v * v * A.x + 3 * v * v * u * c1.x + 3 * v * u * u * c2.x + u * u * u * B.x + l * am * (Math.sin(u * f1 * 3.1 + p1) + 0.4 * Math.sin(u * f2 * 3.1 + p2)),
        y: v * v * v * A.y + 3 * v * v * u * c1.y + 3 * v * u * u * c2.y + u * u * u * B.y + l * am * 0.35 * Math.sin(u * f2 * 2.3 + p1) });
    }
    return t;
  };
  const JUOSTA = 10; // x y nx ny v r s gimsta trunka u
  const juosta = (out, taskai, r0, r1, gimsta, trunka, storiai) => {
    let s = 0, pr = null;
    const n = taskai.length;
    for (let i = 0; i < n; i++) {
      const a = taskai[Math.max(0, i - 1)], b = taskai[Math.min(n - 1, i + 1)], p = taskai[i];
      let dx = b.x - a.x, dy = b.y - a.y; const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L;
      if (i) s += Math.hypot(p.x - taskai[i - 1].x, p.y - taskai[i - 1].y);
      const u = i / (n - 1), r = storiai ? storiai[i] : r0 + (r1 - r0) * u;
      const kr = [p.x, p.y, -dy, dx, -1, r, s, gimsta, trunka, u], ds = [p.x, p.y, -dy, dx, 1, r, s, gimsta, trunka, u];
      if (pr) out.push(...pr[0], ...pr[1], ...kr, ...pr[1], ...ds, ...kr);
      pr = [kr, ds];
    }
  };
  // plonos šaknelės aplink kelią
  const saknelės = (out, taskai, r0, r1, gimsta, trunka, r, kiek) => {
    for (let i = 0; i < kiek; i++) {
      const j = 2 + Math.floor(r() * (taskai.length - 4)), a = taskai[j], u = j / (taskai.length - 1), sr = r0 + (r1 - r0) * u;
      let k = Math.PI / 2 + (r() < 0.5 ? -1 : 1) * (0.5 + r() * 0.9), x = a.x, y = a.y;
      const il = 6 + Math.floor(r() * 9), zg = 7 + r() * 9, t = [{ x, y }];
      for (let q = 0; q < il; q++) { k += (r() - 0.5) * 0.75 + (Math.PI / 2 - k) * 0.06; x += Math.cos(k) * zg; y += Math.sin(k) * zg; t.push({ x, y }); }
      juosta(out, t, Math.max(0.7, Math.min(sr * 0.32, 4)), 0.25, gimsta + trunka * u, trunka * 0.8);
    }
  };
  // šaka prasideda tėvinės šakos kryptimi ir storiu, todėl sandūrose nelieka nupjautų kampų
  const ILENKIS = (i, n) => { const u = Math.max(0, 1 - i / (n * 0.45)); return u * u * (3 - 2 * u); };
  const kampas = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  const storiai = (t, st, st2, tevo) => t.map((_, i) => st + (st2 - st) * i / (t.length - 1) + (tevo ? (tevo - st) * Math.exp(-i * 0.9) : 0));
  // kamienas: žemėje siaurėja į šaknį, prie žemės platėja, viršuje pereina į šakas
  const kamienoStoriai = (t, st, st2, galas) => t.map((p, i) => { const n = t.length - 1, u = i / n, v = Math.max(0, 1 - (n - i) / 5);
    return (st + (st2 - st) * u) * (1 - v * v) + galas * v * v + (p.y < 0 ? 12 * Math.exp(p.y / 17) : 12 - p.y * 0.75); });
  // šaknų kaklelis: iš kamieno išauga pamažu, toliau plonėja ir įlenda į žemę
  const kaklelis = (s, i, x, y, st) => { const n = 18, r = seklas(40 + i + s), f = r() * 6.28, taskai = [];
    for (let j = 0; j <= n; j++) { const u = j / n; taskai.push({ x: s * (7 + (x - 7) * u), y: y - (y + 40 - i * 11) * (1 - u) ** 2.6 + Math.sin(u * 7 + f) * 2.2 * u * (1 - u) * 4 }); }
   
    return { taskai, r0: st, r1: 0.6, storiai: taskai.map((_, j) => 0.6 + st * Math.min(1, 0.35 + j / n * 2.4) * (1 - j / n) ** 0.8), gimsta: -9, trunka: 1 }; };
  P.trikampiai = (briaunos) => {
    const out = [];
    for (const b of briaunos) {
      juosta(out, b.taskai, b.r0, b.r1, b.gimsta, b.trunka, b.storiai);
      if (b.plauku) saknelės(out, b.taskai, b.r0, b.r1, b.gimsta, b.trunka, seklas(b.sek + 7), b.plauku);
    }
    return new Float32Array(out);
  };

  // rašiklio kelias: taškas keliauja palei šaknį, prikimba prie žmogaus lentelės ir ją apibraukia
  // kojos – šaknų atkarpos, puses – kurioje šaknies pusėje eiti (1 kairė, -1 dešinė), tu – „tu“ lentelės vieta (null: prasideda nuo šaknies), PL × AU – pusė lentelės
  P.rasiklis = (kojos, puses, gimsta, trunka, nuokr, tu, PL, AU) => {
    const linijos = [], kelias = [], taskai = [], r = seklas(51);
    // ranka apvestas stačiakampis: apvaliais kampais, antras ratas truputį pro šalį
    const remas = (c, k0, k1) => { const n = 90, f = r() * 0.4 - 1.9; linijos.push(Array.from({ length: n + 1 }, (_, i) => { const u = i / n, w = f + u * 6.95, m = 0.965 + 0.07 * u + 0.012 * Math.sin(w * 3 + f), q = (v) => Math.sign(v) * Math.abs(v) ** 0.42; return { x: c.x + q(Math.cos(w)) * (PL + 9) * m, y: c.y + q(Math.sin(w)) * (AU + 9) * m, k: k0 + (k1 - k0) * u }; })); };
    if (tu) remas(tu, -1, -0.6);
    let nuo = tu;
    kojos.forEach((t, j) => {
      const n = t.length - 1, g = gimsta[j], gal = t[n], v = [], q = (u, o) => { const i = Math.round(u * n), a = t[Math.max(0, i - 2)], b = t[Math.min(n, i + 2)], L = Math.hypot(b.x - a.x, b.y - a.y) || 1; v.push({ x: t[i].x - (b.y - a.y) / L * o, y: t[i].y + (b.x - a.x) / L * o }); };
      const o = nuokr * puses[j]; v.push(nuo || t[0]); q(0.24, o); q(0.5, o * 1.05); q(0.78, o); v.push({ x: gal.x - o * 0.45, y: gal.y });
      const s = []; for (let i = 0; i < v.length - 1; i++) { const a = v[Math.max(0, i - 1)], b = v[i], c = v[i + 1], d = v[Math.min(v.length - 1, i + 2)], K = (w, u) => 0.5 * (2 * b[w] + (c[w] - a[w]) * u + (2 * a[w] - 5 * b[w] + 4 * c[w] - d[w]) * u * u + (3 * b[w] - a[w] - 3 * c[w] + d[w]) * u * u * u); for (let u = 0; u < 1; u += 0.04) s.push({ x: K('x', u), y: K('y', u) }); }
      const lauke = (p, c) => Math.abs(p.x - c.x) > PL + 9 || Math.abs(p.y - c.y) > AU + 9, l = s.filter((p) => lauke(p, gal) && (!nuo || lauke(p, nuo))); nuo = gal;
      if (l.length < 4) return;
      l.forEach((p, i) => { p.k = g + trunka * 0.94 * i / l.length; }); linijos.push(l); kelias.push(...l); taskai.push(l[l.length - 1]);
      if (tu) remas(gal, g + trunka * 0.95, g + trunka * 1.12);
    });
    return { linijos, kelias, taskai };
  };

  const dydis = () => { P.W = innerWidth; P.H = innerHeight; };
  addEventListener('resize', dydis);

  const zingsnis = (ms) => {
    const dt = Math.min(0.05, Math.max(0, (ms - (P.pask || ms)) / 1000)); P.pask = ms; P.t += dt; P.dt = dt;
    const L = P.lempa;
    if (!L.ranka || (matchMedia('(pointer: coarse)').matches && P.t - (L.kada || 0) > 2.5)) {
      L.sx += (P.W * (0.5 + 0.2 * Math.sin(P.t * 0.5)) - L.sx) * dt * 1.4; L.sy += (P.H * (0.5 + 0.14 * Math.sin(P.t * 0.73)) - L.sy) * dt * 1.4;
    }
    for (const f of P.kadrai) f(dt);
    P.medzio += (P.medzioTikslas - P.medzio) * Math.min(1, dt * 5);
    const m = P.iPasauli(L.sx, L.sy), q = P.ramiai ? 1 : 1 - Math.pow(0.0006, dt);
    L.x += (m.x - L.x) * q; L.y += (m.y - L.y) * q;
    return dt;
  };
  const NIEKO = () => {};

  // ---------- šešėliuokliai ----------
  const BENDRA = `#version 300 es
precision highp float;precision highp int;
uniform vec2 uR;uniform vec3 uC;uniform float uT,uD,uPr;uniform vec4 uL;uniform vec4 uG[6];uniform vec3 uGs[6];
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float zemeY(float x){return sin(x*.0031)*9.+sin(x*.0113+1.3)*3.5;}
const vec3 PAP=vec3(.945,.900,.765),TUS=vec3(.118,.092,.066),RAU=vec3(.140,.245,.620);
vec3 sviesa(vec3 N,vec2 w,float gyl){
 float d=exp(-max(gyl,0.)*1.05);
 vec3 s=mix(vec3(.22,.21,.235),vec3(1.05,.98,.86),d*(1.-uPr*.7))*(.55+.45*dot(N,normalize(vec3(-.45,-.75,.75))));
 vec2 r=uL.xy-w;float a=dot(r,r)/(uL.z*uL.z);
 s+=vec3(1.10,.90,.66)*uL.w*max(dot(N,normalize(vec3(r,uL.z*.34))),0.)*(1.75/(1.+a*5.))*smoothstep(3.4,0.,a);
 for(int i=0;i<6;i++){if(uG[i].w<=0.)continue;vec2 q=uG[i].xy-w;float b=dot(q,q)/(uG[i].z*uG[i].z);
  s+=uGs[i]*uG[i].w*max(dot(N,normalize(vec3(q,uG[i].z*.4))),0.)*1.5/(1.+b*6.)*smoothstep(3.,0.,b);}
 return s;}
`;
  const V_PILNAS = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;
  // žemės faktūra kepama vieną kartą ir kartojasi be siūlių
  const F_KEPTI = `#version 300 es
precision highp float;precision highp int;out vec4 o;uniform float uS;
float h(vec2 p,vec2 P){p=mod(p,P);return fract(sin(dot(p,vec2(127.1,311.7))+P.x*.71)*43758.5453);}
float n(vec2 u,vec2 P){vec2 p=u*P,i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i,P),h(i+vec2(1,0),P),f.x),mix(h(i+vec2(0,1),P),h(i+vec2(1,1),P),f.x),f.y);}
float fb(vec2 u,float P){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*n(u+float(i)*.17,vec2(P));P*=2.;a*=.55;}return s;}
void main(){vec2 u=gl_FragCoord.xy/uS;float gr=fb(u,40.);
 float v=n(u,vec2(5.))*.5;vec2 k=u+vec2(0.,(n(u,vec2(9.))-.5)*.05);float pl=pow(1.-abs(2.*n(k,vec2(14.,190.))-1.),16.)*step(.52,n(u+.3,vec2(24.)));
 k=u.yx+vec2(0.,(n(u+.5,vec2(8.))-.5)*.06);pl+=pow(1.-abs(2.*n(k+.2,vec2(18.,160.))-1.),20.)*step(.6,n(u+.7,vec2(20.)));
 vec2 g=u*46.,i=floor(g),f=fract(g);float ta=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 c=i+vec2(x,y);float q=h(c+.5,vec2(46.));if(q>.15)continue;vec2 d=vec2(x,y)+vec2(h(c+3.,vec2(46.)),h(c+7.,vec2(46.)))-f;d.y*=1.+1.4*h(c+9.,vec2(46.));d+=(n(u,vec2(230.))-.5)*.10;ta=max(ta,smoothstep(1.,.5,length(d)/(.035+.12*q/.15*h(c+5.,vec2(46.)))));}
 o=vec4(gr,clamp(pl,0.,1.),fb(u+.4,4.),ta);}`;
  const F_FONAS = BENDRA + `out vec4 o;uniform sampler2D uN,uP;uniform float uA,uPx,uPa,uPm;
vec3 SL(int i){vec3 a[7]=vec3[7](vec3(.905,.640,.390),vec3(.925,.710,.475),vec3(.938,.765,.555),vec3(.945,.810,.625),vec3(.950,.848,.690),vec3(.950,.878,.732),vec3(.945,.900,.765));return a[clamp(i,0,6)];}
void main(){
 vec2 e=gl_FragCoord.xy;e.y=uR.y-e.y;vec2 w=uC.xy+(e-.5*uR)/uC.z;
 vec4 a=texture(uN,w/900.),b=texture(uN,w/2700.+.31);
 float g=w.y-zemeY(w.x)*.45-(a.r-.5)*7.;
 vec3 c=PAP;float tus=0.;
 // raižinys: ežeras, kaimas ir bažnyčia tušo linijomis
 if(g<1.&&uPa>0.){vec2 u=vec2((w.x-uC.x*.6)/uPm+uPx,max(-w.y,0.)/uPm);float p=1.-texture(uP,vec2(u.x*.25+.5,1.-u.y/1.5)).r;tus=max(tus,p*uPa*(1.-smoothstep(1.1,1.45,u.y))*(.55+.4*a.r)*step(g,0.));}
 if(g>0.){
  float s=(g+(b.b-.5)*uD*.7+sin(w.x*.0027+1.)*uD*.08+(a.r-.5)*5.)/uD+.42*smoothstep(0.,uD*.3,g);s=max(s,0.);int i=int(floor(s));float f=fract(s);
  c=SL(i);float r=f*uD;
  if(i>0&&i<7){tus=max(tus,smoothstep(1.7,.5,abs(r-2.))*(.35+.5*step(.42,a.r)));}
  // raižinio taškeliai po kiekvieno sluoksnio kraštu
  vec2 k=w/7.;vec2 ki=floor(k);vec2 kd=fract(k)-.5-(vec2(h2(ki),h2(ki+7.))-.5)*.72;float nyk=exp(-r/(uD*.16))*(1.-smoothstep(5.,7.,s));
  tus=max(tus,smoothstep(.24,.12,length(kd))*step(h2(ki+3.),nyk*.75)*.62);
 }
 c*=.955+.09*b.b;
 float lk=exp(-pow((w.x-uC.x*.0+uR.x/uC.z*.0+430.)/9.,2.));c*=1.-.035*lk;c+=.03*exp(-pow((w.x+441.)/4.,2.));
 for(int j=0;j<6;j++){if(uG[j].w<=0.)continue;vec2 d=uG[j].xy-w;float t=dot(d,d)/(uG[j].z*uG[j].z);c=mix(c,PAP*1.05,.42*min(uG[j].w,1.)*exp(-t*1.6));}
 vec2 d=uL.xy-w;c*=1.+.075*uL.w*exp(-dot(d,d)/(uL.z*uL.z*.5));
 c=mix(c,TUS,tus);
 vec2 v=e/uR-.5;c=mix(c,c*vec3(.96,.92,.84),smoothstep(.35,.8,length(v)));
 o=vec4(c,1);}`;
  const V_SAKNIS = BENDRA + `layout(location=0)in vec4 aP;layout(location=1)in vec4 aQ;layout(location=2)in vec2 aU;
uniform float uGr,uSes,uDang,uMz;out vec2 vW;out vec2 vN;out float vV,vS,vR,vA,vU;
void main(){float a=(uGr-aQ.w)/max(aU.x,.0001);float g=clamp(a,0.,1.);
 float r=aQ.y*smoothstep(-.0005,.16,g*1.16-aU.y)*(.35+.65*smoothstep(0.,1.,min(a,1.)*.55+.45));
 if(a<=0.)r=0.;
 if(uDang<=0.){r=aQ.y*sqrt(smoothstep(0.,.42,a-aU.y))*(.7+.3*smoothstep(0.,.12,aU.y))*sqrt(1.-.97*smoothstep(.9,1.,aU.y));r*=mix(uMz,1.,smoothstep(0.,170.,aP.y));}
 vec2 p=aP.xy;float ve=uDang*pow(max(-p.y,0.)/420.,1.6);p.x+=ve*(sin(uT*.9+p.y*.004)*5.+sin(uT*2.3+p.x*.02)*1.6);
 float pl=uSes>0.?r*1.9+7.:r+.6/uC.z;p+=aP.zw*aQ.x*pl*(r>.01?1.:0.);if(uSes>0.)p+=vec2(r*.45+2.,r*.7+4.);
 vW=p;vN=aP.zw;vV=aQ.x;vS=aQ.z;vR=r;vA=a-aU.y;vU=aU.y;
 vec2 e=(p-uC.xy)*uC.z/uR*2.;gl_Position=vec4(e.x,-e.y,0,1);}`;
  const F_SAKNIS = BENDRA + `in vec2 vW;in vec2 vN;in float vV,vS,vR,vA,vU;out vec4 o;uniform float uSes,uDang,uGr;uniform sampler2D uN;
void main(){if(vR<.01||uSes>0.||(uDang<=0.&&vW.y<-1.))discard;float px=1./uC.z,av=abs(vV)*(vR+.6*px);
 vec4 b=texture(uN,vec2(vS/300.,vS*.0009+vV*.11));
 float kr=vR-(b.r-.42)*min(vR*.42,3.4);float aa=smoothstep(kr+.7*px,kr-.7*px,av);
 float re=1.-abs(2.*texture(uN,vec2(vS/1500.,vV*vR/170.+.3)).r-1.);
 float ra=smoothstep(.86,.97,re)*smoothstep(4.,13.,vR)*(.35+.65*smoothstep(-.7,.6,vV));
 ra*=1.-.9*exp(-pow((vW.y-14.)/20.,2.));
 vec3 c=mix(TUS,uDang>0.?mix(PAP*.80,vec3(.50,.35,.19),smoothstep(-6.,6.,vW.y)):vec3(.50,.35,.19),ra*.72);
 o=vec4(c*aa,aa);}`;
  const F_KELIAS = BENDRA + `in vec2 vW;in vec2 vN;in float vV,vS,vR,vA;out vec4 o;uniform vec3 uSp;uniform float uAl;
void main(){if(vR<.01||vA<0.)discard;float px=1./uC.z,d=abs(vV*(vR+.6*px)-sin(vS*.013)*1.2),pl=max(1.7,1.25*px)*(.86+.2*sin(vS*.05));
 float a=smoothstep(pl+.7*px,pl-.7*px,d)*uAl;o=vec4(vec3(.47,.58,.92)*a,a);}`;
  // mėlyna linija: teka laisvai, ne šaknies viduriu; danguje nusipiešia per laiką, po žeme auga su šaknimis
  const V_SIULAS = BENDRA + `layout(location=0)in vec4 aP;layout(location=1)in vec4 aQ;layout(location=2)in vec2 aU;uniform float uGr,uDa;out float vV,vS,vA;
void main(){float k=aQ.w;vA=k<0.?uDa-1.-k:min(uGr,(uDa-1.)*9.)-k;vV=aQ.x*aQ.y;vS=aQ.z;vec2 p=aP.xy+aP.zw*vV;vec2 e=(p-uC.xy)*uC.z/uR*2.;gl_Position=vec4(e.x,-e.y,0,1);}`;
  const F_SIULAS = BENDRA + `in float vV,vS,vA;out vec4 o;uniform float uAl;uniform sampler2D uN;
void main(){if(vA<0.)discard;float px=1./uC.z,b=texture(uN,vec2(vS/420.,.37)).r,pl=max(2.2,1.35*px)*(.80+.42*b),a=smoothstep(pl+.7*px,pl-.7*px,abs(vV))*uAl;o=vec4(RAU*a,a);}`;
  // popierius ant viso piešinio: grūdas, pluoštas, taškeliai; tušas ant iškilimų nublunka, kaip spaudinyje
  const F_POPIER = BENDRA + `out vec4 o;uniform sampler2D uN;
void main(){vec2 e=gl_FragCoord.xy;e.y=uR.y-e.y;vec2 w=uC.xy+(e-.5*uR)/uC.z;
 vec4 a=texture(uN,w/900.),c=texture(uN,w.yx/1370.+.63);
 float s=vn(w*1.05)*.5+vn(w*vec2(.42,.55)+9.)*.3+vn(w*2.1+3.)*.2,g=s-.5; // smulkus popieriaus grūdas
 float m=1.+g*.17+(a.r-.5)*.05-c.g*.05-a.g*.03;m*=1.-(uR.x<uR.y?.2:mix(.15,.5,smoothstep(.4,.6,e.x/uR.x)))*a.a;m*=1.-.5*c.a*step(.5,c.b);
 float n=smoothstep(.60,.78,s+(a.r-.5)*.16)*.34+smoothstep(.3,.9,a.g)*.12;
 o=vec4(PAP*n,clamp(m-n,0.,1.));}`;
  // lapija: kiekviena raidė atskirai, kad vėjas ir ranka galėtų ją pajudinti
  const V_LAPAI = BENDRA + `layout(location=0)in vec4 aP;layout(location=1)in vec4 aQ;out vec2 vT;out float vA;
void main(){vec2 q=vec2(gl_VertexID&1,(gl_VertexID>>1)&1);vec2 p=aP.xy;float f=aQ.y,k=aP.w,u=aQ.z;vA=.92;
 if(aQ.w>.5){float t=fract(uT*(.028+.016*f)+f*7.);p.x+=sin(t*11.+f*30.)*36.+t*190.*(f-.25);p.y=mix(p.y,-4.,t);k+=t*9.*(f-.5)+sin(t*16.)*.5;vA*=smoothstep(0.,.06,t)*smoothstep(1.,.95,t);}
 float ve=pow(max(-p.y,0.)/420.,1.6);p.x+=ve*(sin(uT*.9+p.y*.004)*5.+sin(uT*2.3+p.x*.02)*1.6);
 p.y+=sin(uT*1.1-u*.33+f*6.)*u*.16;p.x+=cos(uT*.8-u*.25+f*4.)*u*.10;
 vec2 d=p-uL.xy;float l=exp(-dot(d,d)/12000.)*uL.w*3.;p+=normalize(d+.01)*40.*l*(.4+f);k+=l*sin(f*90.+uT*2.)*1.1;if(aQ.x>111.)k+=sin(uT*1.6+f*40.)*.09;
 float g=aQ.x;vec2 c=vec2(mod(g,16.),floor(g/16.));vT=(c+q)/vec2(16.,8.);
 q=(q-vec2(.5))*aP.z*2.;vec2 r=vec2(q.x*cos(k)-q.y*sin(k),q.x*sin(k)+q.y*cos(k));vec2 e=(p+r-uC.xy)*uC.z/uR*2.;gl_Position=vec4(e.x,-e.y,0,1);}`;
  const F_LAPAI = BENDRA + `in vec2 vT;in float vA;out vec4 o;uniform sampler2D uRa;void main(){float a=texture(uRa,vT,-.6).a*vA;if(a<.02)discard;o=vec4(TUS*a,a);}`;
  const V_ZOLE = BENDRA + `out vec2 vP;out float vF,vX;
void main(){int id=gl_InstanceID;float f=h1(float(id)),f2=h1(float(id)+.37),f3=h1(float(id)+.71);
 float pl=uR.x/uC.z+160.;float x=f*pl;x=mod(x-uC.x+pl*.5,pl)-pl*.5+uC.x;
 float a=(4.+26.*f2*f2*f2)*(f3>.95?1.8:1.);int k=gl_VertexID;float u=float(k/2)/3.;float s=float(k&1)*2.-1.;
 float y=zemeY(x)*.45+3.;float ve=sin(uT*1.4+x*.012)*.3+sin(uT*3.1+x*.05)*.1;vec2 d=vec2(x,y-a)-uL.xy;ve+=sign(d.x)*exp(-dot(d,d)/7000.)*1.1*uL.w;
 vec2 p=vec2(x+(ve+(f3-.5)*.7)*a*u*u+s*(1.-u)*(.75+.5*f2),y-a*u);vP=vec2(s,u);vF=f3;vX=f;
 vec2 e=(p-uC.xy)*uC.z/uR*2.;gl_Position=vec4(e.x,-e.y,0,1);}`;
  const F_ZOLE = BENDRA + `in vec2 vP;in float vF,vX;out vec4 o;void main(){o=vec4(TUS,1);}`;
  // taškai: dulkės žibinto šviesoje, mazgai, atradimo sprogimas
  const V_TASKAI = BENDRA + `layout(location=0)in vec4 aP;uniform int uRu;uniform vec4 uB;uniform float uGr,uDp,uDa;out vec4 vC;
void main(){vec2 p;float s=1.;vC=vec4(0);
 if(uRu==0){float i=float(gl_VertexID);float a=h1(i),b=h1(i+.3),z=.45+.9*h1(i+.6);vec2 L=uR/uC.z*1.15;
  p=vec2(a,b)*L+vec2(sin(uT*.21+i)*26.+uT*(a-.5)*9.,cos(uT*.17+i*1.7)*22.-uT*4.*b);p=mod(p-uC.xy*z+L*.5,L)-L*.5+uC.xy;
  vec2 d=p-uL.xy;float l=exp(-dot(d,d)/(uL.z*uL.z*.55))*uL.w;float po=smoothstep(0.,60.,p.y);
  vC=vec4(TUS,(.10+.35*l)*(.5+.5*sin(uT*1.3+i)));s=(1.3+2.3*h1(i+.9))*z*2.;}
 else if(uRu==1){p=aP.xy;float a=clamp((uGr-aP.w)*2.4,0.,1.);float pu=.72+.28*sin(uT*1.8+p.x*.1);vec2 d=p-uL.xy;float l=exp(-dot(d,d)/(uL.z*uL.z*.35));
  vC=vec4(mix(TUS,RAU,smoothstep(.25,.6,l)),a);s=max(3.2,aP.z*(1.25+l*1.5)*uC.z)*a;}

 else if(uRu==3){p=uB.xy;vC=vec4(RAU,1.);s=uB.z;}
 else{float i=float(gl_VertexID),t=uT-uB.z;float a=h1(i)*6.2832,v=60.+420.*pow(h1(i+.4),2.);float e=1.-exp(-t*1.9);p=uB.xy+vec2(cos(a),sin(a))*v*e*uB.w+vec2(0,36.*t*t);
  float f=max(0.,1.-t/(1.3+1.5*h1(i+.8)));vC=vec4(h1(i+.2)>.5?RAU:TUS,min(1.,f*1.6)*step(0.,t));s=(3.+9.*h1(i+.6))*f;}
 vec2 e=(p-uC.xy)*uC.z/uR*2.;gl_Position=vec4(e.x,-e.y,0,1);gl_PointSize=max(1.,s*uDp*1.6);}`;
  const F_TASKAI = `#version 300 es
precision highp float;in vec4 vC;out vec4 o;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(.66,.5,d)*vC.a;o=vec4(vC.rgb*a,a);}`;

  const prog = (v, f) => {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); p.sek = p.sek || []; p.sek.push(x); }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('GL: ' + p.sek.map((x) => gl.getShaderInfoLog(x)).join(' ') + gl.getProgramInfoLog(p));
    const u = {};
    return { p, u: (n) => (n in u ? u[n] : (u[n] = gl.getUniformLocation(p, n))) };
  };
  let G; // programos ir buferiai; po prarasto konteksto kuriami iš naujo
  const vao = (duom, dalys, zingsnis, inst) => {
    const a = gl.createVertexArray(), b = gl.createBuffer();
    gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, duom, gl.STATIC_DRAW);
    let o = 0;
    dalys.forEach((n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, zingsnis * 4, o * 4); if (inst) gl.vertexAttribDivisor(i, 1); o += n; });
    gl.bindVertexArray(null);
    return { a, b, n: duom.length / zingsnis };
  };
  const mesti = (x) => { if (x) { gl.deleteVertexArray(x.a); gl.deleteBuffer(x.b); } };

  // senas medis: gumbuotas kamienas, plonos šakelės, nuo jų galų vėjas neša vardų eilutes
  const VARDAI = ('Kazimieras Ona Juozapas Marijona Antanas Rozalija Mykolas Petronėlė Jurgis Kotryna Motiejus Barbora Simonas Agota Tomas Elžbieta Pranciškus Uršulė Baltramiejus Magdalena Jokūbas Teklė Steponas Viktorija Adomas Anelė Andrius Domicėlė Ignotas Karolina Laurynas Veronika Vincentas Emilija Stanislovas Apolonija Povilas Julijona Martynas Konstancija Dominykas Morta Augustinas Zofija Silvestras Liudvika Benediktas Prancė').split(' ');
  const azuolas = () => {
    const r = seklas(29), br = [], galai = [];
    const saka = (x, y, k, il, st, gyl, kt, rt) => {
      const n = gyl < 2 ? 15 : 8; let t = gyl ? [{ x, y }] : [{ x: -1, y: 30 }, { x: -0.5, y: 15 }, { x, y }]; const kr = [], pas = kt === undefined ? 0 : kampas(kt - k); let kk = k, l = 0;
      for (let i = 0; i < n; i++) { l = l * 0.55 + (r() - 0.5) * (gyl < 1 ? 0.24 : gyl < 4 ? 0.5 : 0.5); kk += l * 0.62 + (gyl > 1 ? Math.sin(k * 3 + i * 0.5) * 0.05 : 0); kk += (-Math.PI / 2 - kk) * (gyl < 3 ? 0.03 : -0.006); const ks = kk + pas * ILENKIS(i, n); kr.push(ks); x += Math.cos(ks) * il / n; y += Math.sin(ks) * il / n; if (y > -70) y = Math.min(y, gyl ? -70 - r() * 8 : y); t.push({ x, y }); }
      const st2 = Math.max(0.35, st * (gyl ? 0.6 : 0.66));
      br.push({ taskai: t, r0: st, r1: st2, storiai: gyl ? storiai(t, st, st2, rt) : kamienoStoriai(t, st, st2, st2 * 0.6), gimsta: -9, trunka: 1 });
      if (!gyl) t = t.slice(2);
      if (gyl > 0 && gyl < 5) for (let i = 0; i < 2; i++) { const q = t[3 + Math.floor(r() * (n - 4))]; if (r() < 0.6) saka(q.x, q.y, kk + (r() < 0.5 ? -1 : 1) * (0.7 + r() * 0.7), il * (0.3 + r() * 0.25), Math.min(st * 0.28, 2.4), Math.max(5, gyl + 2)); }
      if (gyl >= 7 || st2 < 0.4) { galai.push({ ...t[n], k: kk }); return; }
      const sk = gyl === 0 ? 4 : r() < 0.28 ? 3 : 2;
      for (let i = 0; i < sk; i++) {
        const nr = gyl === 0 ? n - 5 + Math.min(5, i * 2) : i === 0 ? n : n - 1 - Math.floor(r() * 2), q = t[nr];
        const pl = gyl === 0 ? 1.15 : 0.6;
        saka(q.x, q.y, (gyl === 0 ? -Math.PI / 2 + 0.1 : kk) + ((i + 0.5) / sk - 0.5) * 2 * pl * (gyl === 0 && i % 2 ? 1.1 : 1) + (r() - 0.5) * 0.4, il * (gyl === 0 ? 0.82 : 0.70 + r() * 0.16), st2 * (gyl === 0 ? 0.6 : i === 0 ? 0.86 : 0.66), gyl + 1, kr[Math.min(n, nr) - 1], gyl && i === 0 ? st2 : 0);
      }
    };
    saka(0, 3, -Math.PI / 2 + 0.05, 150, 31, 0);
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) br.push(kaklelis(s, i, 58 + i * 30, 7 - i, 13 - i * 2.5));
    return { br, galai };
  };
  // vardų eilutės: raidės išdėstomos pagal tikrą šrifto plotį
  const RAIDES = [...new Set((VARDAI.join('') + ' ').split(''))];
  // keturi lapų siluetai (lapo ilgis = 1), raidžių lape nuo 112 langelio
  const LAPAS = 112;
  const lapelis = (x, nr, d) => {
    const r = seklas(300 + nr), n = 3 + nr % 3; x.beginPath();
    for (let i = 0; i < n; i++) {
      const k = -Math.PI / 2 + (i - (n - 1) / 2) * 0.86 + (r() - 0.5) * 0.3, il = d * (0.44 + r() * 0.12 - Math.abs(i - (n - 1) / 2) * 0.05), pl = il * (0.27 + r() * 0.08), c = Math.cos(k), s = Math.sin(k), T = (a, b) => [a * c - b * s, a * s + b * c + d * 0.12];
      x.moveTo(...T(0, 0)); x.bezierCurveTo(...T(il * 0.25, -pl), ...T(il * 0.7, -pl * 1.1), ...T(il, 0)); x.bezierCurveTo(...T(il * 0.7, pl * 1.1), ...T(il * 0.25, pl), ...T(0, 0));
    }
    x.fill(); x.beginPath(); x.lineWidth = d * 0.035; x.moveTo(0, d * 0.12); x.lineTo(d * 0.03, d * 0.42); x.stroke();
  };
  const raidziuLapas = () => {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d'), pl = {};
    x.font = "400 38px 'Old Standard TT', Georgia, serif"; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillStyle = '#000';
    RAIDES.forEach((z, i) => { pl[z] = x.measureText(z).width / 32; x.fillText(z, (i % 16) * 64 + 32, Math.floor(i / 16) * 64 + 43); });
    for (let i = 0; i < 4; i++) { x.save(); x.translate(i * 64 + 32, 7 * 64 + 32); x.strokeStyle = '#000'; lapelis(x, i, 60); x.restore(); }
    return { c, pl };
  };
  const eilutes = (pl) => {
    const r = seklas(7), out = [], r2 = seklas(77); let nr = 0;
    for (const g of AZ.galai) { // lapų kuokštai aplink šakelių galus, tarp jų lieka šviesos
      if (r2() < 0.2) continue;
      for (let i = 0, n = 2 + Math.floor(r2() * 4); i < n; i++) { const a = r2() * 6.28, q = 3 + r2() * 17, d = 6 + r2() * 5.5; out.push(g.x + Math.cos(a) * q, g.y + Math.sin(a) * q * 0.8, d, r2() * 6.28, LAPAS + Math.floor(r2() * 4), r2(), 1, 0); }
    }
    const nuo = out.length;
    for (const g of AZ.galai) {
      if (r() > 0.34) continue;
      const d = 5.2 + r() * 2.3 + (r() < 0.12 ? 2.6 : 0), kiek = 1 + Math.floor(r() * 3.2); let t = ''; for (let i = 0; i < kiek; i++) t += (i ? ' ' : '') + VARDAI[nr++ % VARDAI.length];
      const des = g.x > 10 ? 1 : g.x < -10 ? -1 : r() < 0.5 ? 1 : -1; let k = des > 0 ? -0.75 + r() * 0.75 : Math.PI + 0.75 - r() * 0.75; const link = des * (0.010 + r() * 0.024);
      let x = g.x + Math.cos(k) * 5, y = g.y + Math.sin(k) * 5; const f = r(), z = des > 0 ? [...t] : [...t].reverse();
      z.forEach((b, i) => { const w = pl[b] * d; x += Math.cos(k) * w / 2; y += Math.sin(k) * w / 2; if (b !== ' ') out.push(x, y, d, des > 0 ? k : k - Math.PI, RAIDES.indexOf(b), f, i, 0); x += Math.cos(k) * w / 2; y += Math.sin(k) * w / 2; k += link * w / 5; });
    }
    for (let i = 0; i < 44; i++) { const j = nuo + Math.floor(r() * ((out.length - nuo) / 8)) * 8; out.push(out[j], out[j + 1], 6.5 + r() * 3, r() * 6, out[j + 4], r(), 0, 1); }
    return new Float32Array(out);
  };
  const AZ = azuolas();

  // ---------- peizažas (dangus, ežeras, kaimas, bažnyčia): iš anksto apskaičiuotas erdvinis vaizdas ----------
  const PEIZ = 'peizazas-2.webp', peiz = new Image(); let peizT = 0;
  // kur vaizde atsidurti, kad bažnyčia būtų šalia medžio, o ne už krašto
  const peizX = () => { return 1.09 - (P.W < 820 ? 0.33 : 0.4 - 0.4 * 0.215) * P.W / peizM(); };
  // vaizdo mastelis: kad horizontas liktų žemiau teksto, o dangus siektų ekrano viršų
  function peizM() { return (P.aukstis || P.H) * (P.W < 820 ? 0.6 : 0.66); }
  const peizA = () => { peizT = peiz.naturalWidth && peiz.complete ? Math.min(1, peizT + (P.dt || 0.016) * 1.3) : 0; return peizT * peizT * (3 - 2 * peizT); };
  peiz.src = PEIZ;

  // ---------- be WebGL: tas pats pasaulis paprastu 2D piešiniu ----------
  if (!gl) {
    const c2 = cv.getContext('2d'); let br = [], keliai = [], tk = [], si = null, kelSp = '#243F9E';
    const SL = ['#e7a363', '#ecb579', '#efc38e', '#f1cf9f', '#f2d8b0', '#f2e0bb', '#f1e6c3'];
    const linija = (c, t, st) => { c.lineWidth = st; c.beginPath(); c.moveTo(t[0].x, t[0].y); for (let i = 1; i < t.length; i++) c.lineTo(t[i].x, t[i].y); c.stroke(); };
    const saka2 = (c, b, maz) => { if (!b.storiai) return linija(c, b.taskai, Math.max(maz, b.r0 + b.r1)); for (let i = 1; i < b.taskai.length; i++) linija(c, [b.taskai[i - 1], b.taskai[i]], Math.max(maz, b.storiai[i - 1] + b.storiai[i])); };
    const vaizdas = (c, W, H, K, su) => {
      const vir = K.y - H / 2 / K.z, ap = K.y + H / 2 / K.z, kr = K.x - W / 2 / K.z, pl = W / K.z, z0 = Math.max(-20, H / 2 - K.y * K.z);
      c.save(); c.fillStyle = '#f1e6c3'; c.fillRect(0, 0, W, H);
      
      c.translate(W / 2 - K.x * K.z, H / 2 - K.y * K.z); c.scale(K.z, K.z);
      if (vir < 0) { const H0 = P.aukstis; if (peiz.naturalWidth && peiz.complete) { const A = peizM(), w4 = 4 * A, y0 = -1.5 * A, x0 = K.x * 0.6 - (peizX() + 2) * A; c.save(); c.beginPath(); c.rect(kr, vir, pl, -vir); c.clip(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = 0.8; for (let i = Math.floor((kr - x0) / w4); x0 + i * w4 < kr + pl; i++) c.drawImage(peiz, x0 + i * w4, y0, w4, 1.5 * A); c.restore(); } }
      const D0 = P.sluoksnis;
      for (let i = 0; i < 40; i++) { const y = i * D0; if (y > ap) break; if (y + D0 < vir) continue; c.fillStyle = SL[Math.min(i, SL.length - 1)]; c.fillRect(kr, y, pl, D0 + 1); }
      c.lineCap = c.lineJoin = 'round';
      if (si) { c.strokeStyle = c.fillStyle = kelSp; for (const l of si.linijos) { const t = l.filter((p) => p.k <= P.augimas); if (t.length > 1) linija(c, t, 4.5); } for (const p of si.taskai) if (p.k <= P.augimas) { c.beginPath(); c.arc(p.x, p.y, 7, 0, 7); c.fill(); } }
      if (vir < 30) {
        
        c.save(); c.scale(P.medzio, P.medzio); c.strokeStyle = '#1e1711'; for (const b of AZ.br) saka2(c, b, 0);
        c.fillStyle = '#1e1711'; c.textAlign = 'center'; if (!P.rl) P.rl = eilutes(raidziuLapas().pl);
        for (let i = 0; i < P.rl.length; i += 8) { c.save(); c.translate(P.rl[i], P.rl[i + 1]); c.rotate(P.rl[i + 3]); if (P.rl[i + 4] >= LAPAS) { lapelis(c, P.rl[i + 4] - LAPAS, P.rl[i + 2] * 1.9); c.restore(); continue; } c.font = `${(P.rl[i + 2] * 1.19).toFixed(1)}px 'Old Standard TT', Georgia, serif`; c.fillText(RAIDES[P.rl[i + 4]], 0, P.rl[i + 2] * 0.34); c.restore(); }
        c.restore();
      }
      c.strokeStyle = '#1e1711'; c.save(); c.beginPath(); c.rect(kr, 2, pl, Math.max(0, ap)); c.clip(); for (const b of br) if (b.gimsta <= P.augimas) saka2(c, b, 2); c.restore();
      if (su) { c.strokeStyle = kelSp; for (const t of keliai) linija(c, t, 7); }
      c.fillStyle = '#1e1711'; for (let i = 0; i < tk.length; i += 4) { c.beginPath(); c.arc(tk[i], tk[i + 1], 4, 0, 7); c.fill(); }
      c.restore();
    };
    Object.assign(P, { sproga: NIEKO, spalva: NIEKO, kokybe: () => 0,
      saknys: (b) => { br = b; P.keista = true; }, mazgai: (m) => { tk = m; P.keista = true; },
      kelias: (k) => { keliai = k || []; P.keista = true; },
      siulas: (s) => { si = s; P.keista = true; }, nuotrauka: (W, H, kam, sv, c) => vaizdas(c, W, H, kam, false) });
    let buvo = '';
    const ciklas2 = (ms) => {
      requestAnimationFrame(ciklas2); zingsnis(ms);
      const dabar = [P.W, P.H, P.kam.x.toFixed(1), P.kam.y.toFixed(1), P.kam.z.toFixed(3), P.medzio.toFixed(3), br.filter((b) => b.gimsta <= P.augimas).length, peiz.complete].join();
      if (!P.keista && dabar === buvo) return;
      buvo = dabar; P.keista = false; if (cv.width !== P.W || cv.height !== P.H) { cv.width = P.W; cv.height = P.H; }
      vaizdas(c2, P.W, P.H, P.kam, true);
    };
    requestAnimationFrame(ciklas2);
    return P;
  }

  const paruosti = () => {
    G = { fonas: prog(V_PILNAS, F_FONAS), saknis: prog(V_SAKNIS, F_SAKNIS), kelias: prog(V_SAKNIS, F_KELIAS), siulas: prog(V_SIULAS, F_SIULAS), popier: prog(V_PILNAS, F_POPIER), lapai: prog(V_LAPAI, F_LAPAI), zole: prog(V_ZOLE, F_ZOLE), taskai: prog(V_TASKAI, F_TASKAI), tuscias: gl.createVertexArray() };
    const S = 1024, tx = gl.createTexture(), fb = gl.createFramebuffer(), k = prog(V_PILNAS, F_KEPTI);
    gl.bindTexture(gl.TEXTURE_2D, tx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, S, S, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tx, 0);
    gl.viewport(0, 0, S, S); gl.disable(gl.BLEND); gl.useProgram(k.p); gl.uniform1f(k.u('uS'), S); gl.bindVertexArray(G.tuscias); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb);
    gl.bindTexture(gl.TEXTURE_2D, tx); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    G.tx = tx;
    G.azuolas = vao(P.trikampiai(AZ.br), [4, 4, 2], JUOSTA); raides();
    if (D.saknys) G.saknys = vao(D.saknys, [4, 4, 2], JUOSTA);
    if (D.mazgai) G.mazgai = vao(D.mazgai, [4], 4);
    if (D.siulas) { G.siul = vao(D.siulas, [4, 4, 2], JUOSTA); }
    if (D.kelias) G.kel = vao(D.kelias, [4, 4, 2], JUOSTA);
  };
  // raidžių lapas piešiamas dar kartą, kai atsiunčiamas šriftas
  const raides = () => {
    const l = raidziuLapas(); if (G.rt) gl.deleteTexture(G.rt); mesti(G.lapu);
    G.rt = gl.createTexture(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, G.rt); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, l.c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.activeTexture(gl.TEXTURE0);
    G.lapu = vao(eilutes(l.pl), [4, 4], 8, true);
  };
  document.fonts.load("400 38px 'Old Standard TT'", 'Kaėžš').then(() => { if (G && !gl.isContextLost()) raides(); });
  const peizTx = () => {
    const riba = gl.getParameter(gl.MAX_TEXTURE_SIZE), pl = Math.min(peiz.naturalWidth, riba, P.W < 820 ? 4096 : 8192); let v = peiz;
    if (pl < peiz.naturalWidth) { v = document.createElement('canvas'); v.width = pl; v.height = Math.round(peiz.naturalHeight * pl / peiz.naturalWidth); v.getContext('2d').drawImage(peiz, 0, 0, v.width, v.height); }
    const x = gl.createTexture(); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, x); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, v); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.activeTexture(gl.TEXTURE0); return x;
  };
  const D = { saknys: null, mazgai: null, kelias: null, augimas: 0, kelT: 0, kelAl: 0, kelTikslas: 0, kelSp: [0.72, 0.7, 1] };
  // briaunos: [{taskai, r0, r1, gimsta, trunka, sek, plauku}]; gimsta/trunka – tais pačiais vienetais kaip P.augimas
  P.saknys = (briaunos) => { D.saknys = P.trikampiai(briaunos); mesti(G.saknys); G.saknys = vao(D.saknys, [4, 4, 2], JUOSTA); };
  P.mazgai = (m) => { D.mazgai = new Float32Array(m); mesti(G.mazgai); G.mazgai = vao(D.mazgai, [4], 4); };
  P.kelias = (keliai, sp) => {
    if (!keliai || !keliai.length) { D.kelTikslas = 0; return; }
    const out = [];
    for (const k of keliai) { let g = 0; for (const t of k) { juosta(out, t, 13, 13, g, 0.22); g += 0.2; } }
    D.kelias = new Float32Array(out); mesti(G.kel); G.kel = vao(D.kelias, [4, 4, 2], JUOSTA); D.kelT = P.t; D.kelTikslas = 1; D.kelAl = 1; if (sp) D.kelSp = sp;
  };
  // auga: true – „tu“ apibraukiamas iš lėto, tada žymės auga kartu su šaknimis; kitaip iškart viskas
  P.siulas = (s, auga) => {
    mesti(G.siul); G.siul = D.siulas = null; if (!s) return;
    const out = [];
    for (const l of s.linijos) {
      const nuo = out.length / JUOSTA; juosta(out, l, 6, 6, 0, 1);
      // kuris atkarpos galas – kiekvienai trikampių viršūnei
      for (let i = nuo, n = out.length / JUOSTA; i < n; i++) out[i * JUOSTA + 7] = l[Math.floor((i - nuo) / 6) + [0, 0, 1, 0, 1, 1][(i - nuo) % 6]].k;
    }
    D.siulas = new Float32Array(out); G.siul = vao(D.siulas, [4, 4, 2], JUOSTA); D.siulS = s; D.siulT = auga ? P.t : -1e7;
  };
  P.sproga = (x, y, stip = 1) => { laukia.push([x, y, P.t, stip]); if (laukia.length > 4) laukia.shift(); };
  P.augimas = 0;

  const bendra = (g, w, H) => {
    gl.useProgram(g.p);
    gl.uniform2f(g.u('uR'), P.W, P.H); gl.uniform3f(g.u('uC'), P.kam.x, P.kam.y, P.kam.z); gl.uniform1f(g.u('uT'), P.t % 4000); gl.uniform1f(g.u('uD'), P.sluoksnis); gl.uniform1f(g.u('uPr'), P.prieblanda);
    gl.uniform4f(g.u('uL'), P.lempa.x, P.lempa.y, P.lempa.spind, P.lempa.jega);
    gl.uniform4fv(g.u('uG'), svA); gl.uniform3fv(g.u('uGs'), svS); gl.uniform1i(g.u('uN'), 0); gl.uniform1f(g.u('uMz'), Math.min(1, P.medzio * 0.96));
  };
  const svA = new Float32Array(24), svS = new Float32Array(18);
  let kokybe = Math.min(devicePixelRatio || 1, matchMedia('(pointer: coarse)').matches ? 1.6 : 2), lety = 0, kadr = 0;
  const piesti = (dt) => {
    const w = Math.round(P.W * kokybe), hh = Math.round(P.H * kokybe);
    if (cv.width !== w || cv.height !== hh) { cv.width = w; cv.height = hh; }
    svA.fill(0);
    P.sviesos.slice(0, 6).forEach((s, i) => { svA.set([s.x, s.y, s.r, s.a], i * 4); svS.set(s.sp || [0.72, 0.68, 1.25], i * 3); });
    gl.viewport(0, 0, w, hh); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, G.tx);
    // fonui: piešiama tikrais taškais, todėl uR čia – drobės dydis, o mastelis padidinamas
    gl.disable(gl.BLEND); bendra(G.fonas);
    gl.uniform2f(G.fonas.u('uR'), w, hh); gl.uniform3f(G.fonas.u('uC'), P.kam.x, P.kam.y, P.kam.z * kokybe); gl.uniform1f(G.fonas.u('uA'), P.aukstis || P.H);
    if (!G.pz && peiz.naturalWidth && peiz.complete) G.pz = peizTx();
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, G.pz || G.tx); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(G.fonas.u('uP'), 2); gl.uniform1f(G.fonas.u('uPx'), peizX()); gl.uniform1f(G.fonas.u('uPm'), peizM()); gl.uniform1f(G.fonas.u('uPa'), G.pz ? peizA() : 0);
    gl.bindVertexArray(G.tuscias); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const virsus = P.kam.y - P.H / 2 / P.kam.z;
    const g = G.saknis;
    if (G.saknys) {
      bendra(g); gl.bindVertexArray(G.saknys.a); gl.uniform1f(g.u('uGr'), P.augimas); gl.uniform1f(g.u('uDang'), 0);
      gl.uniform1f(g.u('uSes'), 0); gl.drawArrays(gl.TRIANGLES, 0, G.saknys.n);
    }
    if (virsus < 30) {
      // ąžuolas mažame ekrane mažesnis, kad neuždengtų antraštės: keičiamas tik jo mastelis
      const mz = P.medzio, mastelis = (pr) => { gl.uniform3f(pr.u('uC'), P.kam.x / mz, P.kam.y / mz, P.kam.z * mz); gl.uniform4f(pr.u('uL'), P.lempa.x / mz, P.lempa.y / mz, P.lempa.spind / mz, P.lempa.jega); };
      bendra(g); mastelis(g); gl.bindVertexArray(G.azuolas.a); gl.uniform1f(g.u('uGr'), 1); gl.uniform1f(g.u('uDang'), 1); gl.uniform1f(g.u('uSes'), 0); gl.drawArrays(gl.TRIANGLES, 0, G.azuolas.n);
      bendra(G.lapai); mastelis(G.lapai); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, G.rt); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(G.lapai.u('uRa'), 1); gl.bindVertexArray(G.lapu.a); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, G.lapu.n);
      bendra(G.zole); gl.bindVertexArray(G.tuscias); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 8, Math.min(1700, Math.round(P.W / P.kam.z * 0.9)));
    }
    D.kelAl += (D.kelTikslas - D.kelAl) * Math.min(1, dt * 5);
    if (G.kel && D.kelAl > 0.01) {
      const k = G.kelias; bendra(k); gl.bindVertexArray(G.kel.a); gl.uniform1f(k.u('uGr'), P.ramiai ? 99 : P.t - D.kelT); gl.uniform1f(k.u('uDang'), 0); gl.uniform1f(k.u('uSes'), 0); gl.uniform3fv(k.u('uSp'), D.kelSp); gl.uniform1f(k.u('uAl'), D.kelAl);
      gl.drawArrays(gl.TRIANGLES, 0, G.kel.n);
    }
    const da = P.ramiai || P.foto ? 1e6 : (P.t - D.siulT) / 4 - 0.3;
    if (G.siul) { const k = G.siulas; bendra(k); gl.bindVertexArray(G.siul.a); gl.uniform1f(k.u('uGr'), P.augimas); gl.uniform1f(k.u('uDa'), da); gl.uniform1f(k.u('uAl'), (1 - 0.6 * D.kelAl) * (P.zymes ?? 1)); gl.drawArrays(gl.TRIANGLES, 0, G.siul.n); }
    const t = G.taskai; bendra(t); gl.uniform1f(t.u('uDp'), kokybe); gl.uniform1f(t.u('uGr'), P.augimas);
    if (G.mazgai) { gl.uniform1i(t.u('uRu'), 1); gl.bindVertexArray(G.mazgai.a); gl.drawArrays(gl.POINTS, 0, G.mazgai.n); }
    gl.bindVertexArray(G.tuscias);
    if (G.siul && D.siulS) { // prikibę taškai ir tas, kuris dabar keliauja
      const ks = D.siulS.kelias, tk = D.siulS.taskai.filter((p) => p.k <= P.augimas), dyd = Math.max(10, 13 * P.kam.z);
      let i = ks.length - 1; while (i >= 0 && ks[i].k > P.augimas) i--;
      if (i >= 0 && i < ks.length - 1) { const a = ks[i], b = ks[i + 1], u = Math.hypot(b.x - a.x, b.y - a.y) < 60 ? (P.augimas - a.k) / (b.k - a.k || 1) : 0; tk.push({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u }); }
      gl.uniform1i(t.u('uRu'), 3); if ((P.zymes ?? 1) > 0.5) for (const p of tk) { gl.uniform4f(t.u('uB'), p.x, p.y, dyd, 1); gl.drawArrays(gl.POINTS, 0, 1); }
    }
    if (!P.ramiai) { gl.uniform1i(t.u('uRu'), 0); gl.drawArrays(gl.POINTS, 0, P.W < 700 ? 130 : 260); }
    for (const b of laukia) if (P.t - b[2] < 3) { gl.uniform1i(t.u('uRu'), 2); gl.uniform4f(t.u('uB'), b[0], b[1], b[2] % 4000, b[3]); gl.drawArrays(gl.POINTS, 0, 190); }
    const pp = G.popier; bendra(pp); gl.uniform2f(pp.u('uR'), w, hh); gl.uniform3f(pp.u('uC'), P.kam.x, P.kam.y, P.kam.z * kokybe);
    gl.blendFunc(gl.ONE, gl.SRC_ALPHA); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.bindVertexArray(null);
  };
  // vienas kadras kitu dydžiu – medžio paveikslui
  P.nuotrauka = (W, H, kam, sviesos, c) => {
    const b = { W: P.W, H: P.H, kam: P.kam, sviesos: P.sviesos, l: { ...P.lempa }, k: kokybe, au: P.aukstis, r: D.kelAl };
    Object.assign(P, { W, H, kam, sviesos, aukstis: H }); P.lempa.jega = 0; kokybe = 1; D.kelAl = 0;
    P.foto = true; piesti(0); P.foto = false; c.drawImage(cv, 0, 0, W, H);
    Object.assign(P, { W: b.W, H: b.H, kam: b.kam, sviesos: b.sviesos, aukstis: b.au }); Object.assign(P.lempa, b.l); kokybe = b.k; D.kelAl = b.r;
  };
  let gyvas = true;
  cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); gyvas = false; });
  cv.addEventListener('webglcontextrestored', () => { paruosti(); gyvas = true; });
  paruosti();
  let paskK = 0;
  const ciklas = (ms) => {
    requestAnimationFrame(ciklas);
    const tarp = ms - paskK; paskK = ms;
    const dt = zingsnis(ms);
    if (!gyvas || P.nepiesti) return;
    piesti(dt);
    // jei telefonas nespėja – mažinam raišką, ne judesį
    if (tarp < 200) { kadr++; lety += tarp; if (kadr >= 40) { if (lety / kadr > 24 && kokybe > 0.75) kokybe = Math.max(0.75, kokybe * 0.82); kadr = 0; lety = 0; } }
  };
  requestAnimationFrame(ciklas);
  P.kokybe = () => kokybe;
  return P;
})();
