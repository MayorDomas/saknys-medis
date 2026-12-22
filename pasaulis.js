'use strict';
// Pasaulis: dangus, ąžuolas, žemės sluoksniai, žibintas ir šaknys. Vienas WebGL2 paviršius po visa programa.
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
float h(vec2 p,float P){p=mod(p,P);return fract(sin(dot(p,vec2(127.1,311.7))+P*.71)*43758.5453);}
float n(vec2 p,float P){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i,P),h(i+vec2(1,0),P),f.x),mix(h(i+vec2(0,1),P),h(i+vec2(1,1),P),f.x),f.y);}
float fb(vec2 u){float a=.5,s=0.,P=6.;for(int i=0;i<7;i++){s+=a*n(u*P,P);P*=2.;a*=.54;}return s;}
vec2 ak(vec2 u,float P,float kiek,out float id){vec2 g=u*P,i=floor(g),f=fract(g);float b=0.;id=0.;
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 c=vec2(x,y);float r=h(i+c+.5,P);if(r>kiek)continue;
  vec2 q=c+vec2(h(i+c+3.1,P),h(i+c+7.7,P))-f;float an=h(i+c+9.3,P)*6.28;q=mat2(cos(an),-sin(an),sin(an),cos(an))*q;q.y*=1.25+h(i+c+5.,P)*.7;
  float R=.16+.3*h(i+c+2.2,P);float d=length(q)/R+(n(u*P*5.+i,P*5.)-.5)*.24;
  if(d<1.){float z=pow(1.-d*d,.55)*R;if(z>b){b=z;id=.55+.45*h(i+c+4.4,P);}}}
 return vec2(b,step(.001,b));}
float H(vec2 u,out float t){float i1,i2;float f=fb(u);vec2 a=ak(u,9.,.3,i1),b=ak(u+.31,27.,.34,i2);
 float s=max(a.x*1.15,b.x*.42);t=a.y>.5?i1:b.y>.5?i2:f*.5;return f*.5+s*.75;}
void main(){vec2 u=gl_FragCoord.xy/uS;float t,q,e=1./uS;float a=H(u,t),b=H(u+vec2(e,0),q),c=H(u+vec2(0,e),q);
 vec2 g=vec2(a-b,a-c)*uS*.085;o=vec4(clamp(g*.5+.5,0.,1.),clamp(a,0.,1.),t);}`;
  const F_FONAS = BENDRA + `out vec4 o;uniform sampler2D uN;uniform float uA;
uniform sampler2D uP;uniform float uPx,uPa,uPm;
vec3 dangus(vec2 w){
 float s=clamp(-w.y/uA,0.,3.);vec3 c=mix(vec3(.93,.90,.83),vec3(.72,.80,.84),smoothstep(0.,.9,s));c=mix(c,vec3(.52,.68,.78),smoothstep(.8,2.4,s));
 if(uPa>0.){vec2 u=vec2((w.x-uC.x*.6)/uPm+uPx,max(-w.y,0.)/uPm);vec3 p=texture(uP,vec2(u.x*.25+.5,1.-u.y/1.5)).rgb;c=mix(c,p,uPa*(1.-smoothstep(1.25,1.5,u.y)));}
 return c*(1.-uPr*.35);}
vec3 SL(int i){vec3 a[9]=vec3[9](vec3(.235,.150,.085),vec3(.430,.262,.150),vec3(.560,.395,.215),vec3(.455,.262,.165),vec3(.300,.290,.165),vec3(.345,.250,.200),vec3(.205,.235,.180),vec3(.255,.225,.300),vec3(.200,.195,.275));return a[clamp(i,0,8)];}
void main(){
 vec2 e=gl_FragCoord.xy;e.y=uR.y-e.y;float m=uR.x/uR.y;vec2 w=uC.xy+(e-.5*uR)/uC.z;
 float zy=zemeY(w.x),g=w.y-zy;vec3 c=vec3(0);
 if(g<2.)c=dangus(w);
 if(g>-2.){
  vec4 a=texture(uN,w/640.),b=texture(uN,w/2300.+.37);
  float q=(g+(b.z-.5)*uD*.55+sin(w.x*.0027+1.)*uD*.07)/uD+.42*smoothstep(0.,uD*.3,g);q=max(q,0.);
  int i=int(floor(q));float f=fract(q);
  vec3 al=mix(SL(i),SL(i+1),smoothstep(.94,1.,f+(a.z-.5)*.16));
  float ak=step(.53,a.w);
  al*=mix(.62+a.w*1.35,.85,ak);al=mix(al,al*.55+vec3(.17,.155,.135)*(a.w*1.6-.55),ak*.8);
  al*=1.-.42*smoothstep(.07,0.,abs(f-.02)-.012)*step(.5,q);
  al*=.86+.28*b.w;
  vec3 N=normalize(vec3((a.xy-.5)*2.3+(b.xy-.5)*.8,.85));
  vec3 z=pow(al,vec3(1.45))*2.25*sviesa(N,w,g/uD*.92);
  z*=1.-.45*exp(-max(g,0.)*.045);z=z*1.12/(1.+z*.38);
  c=mix(c,z,smoothstep(-1.,1.,g));
 }
 vec2 v=e/uR-.5;c*=1.-dot(v,v)*.5*smoothstep(-200.,500.,uC.y);
 c+=(h2(e+fract(uT))-.5)*.012;o=vec4(c,1);}`;
  const V_SAKNIS = BENDRA + `layout(location=0)in vec4 aP;layout(location=1)in vec4 aQ;layout(location=2)in vec2 aU;
uniform float uGr,uSes,uDang,uMz;out vec2 vW;out vec2 vN;out float vV,vS,vR,vA,vU;
void main(){float a=(uGr-aQ.w)/max(aU.x,.0001);float g=clamp(a,0.,1.);
 float r=aQ.y*smoothstep(-.0005,.16,g*1.16-aU.y)*(.35+.65*smoothstep(0.,1.,min(a,1.)*.55+.45));
 if(a<=0.)r=0.;if(uDang<=0.)r*=mix(uMz,1.,smoothstep(0.,170.,aP.y));
 vec2 p=aP.xy;float ve=uDang*pow(max(-p.y,0.)/420.,1.6);p.x+=ve*(sin(uT*.9+p.y*.004)*5.+sin(uT*2.3+p.x*.02)*1.6);
 float pl=uSes>0.?r*1.9+7.:r+.6/uC.z;p+=aP.zw*aQ.x*pl*(r>.01?1.:0.);if(uSes>0.)p+=vec2(r*.45+2.,r*.7+4.);
 vW=p;vN=aP.zw;vV=aQ.x;vS=aQ.z;vR=r;vA=a-aU.y;vU=aU.y;
 vec2 e=(p-uC.xy)*uC.z/uR*2.;gl_Position=vec4(e.x,-e.y,0,1);}`;
  const F_SAKNIS = BENDRA + `in vec2 vW;in vec2 vN;in float vV,vS,vR,vA,vU;out vec4 o;uniform float uSes,uDang,uGr;uniform sampler2D uN;
void main(){if(vR<.01)discard;float av=abs(vV);
 if(uSes>0.){float q=1.-av;o=vec4(0.,0.,0.,q*q*.62*(uDang>0.?0.:1.)*smoothstep(0.,.06,vU)*smoothstep(1.,.95,vU));return;}
 vec4 b=texture(uN,vec2(vS/420.,vV*vR/70.+.5+vS*.0007));float ak=step(.53,b.w);b=mix(b,vec4(.5,.5,.42,.45),ak*.85);
 float br=smoothstep(.12,.5,b.z)+.25*sin(vV*9.+b.w*7.+vS*.02);
 vec3 N=normalize(vec3(vN*vV*1.15+(b.xy-.5)*1.1,sqrt(max(1.-vV*vV,.02))+.16));
 vec3 al=uDang>0.?mix(vec3(.20,.13,.075),vec3(.43,.31,.19),br):mix(vec3(.36,.225,.125),vec3(.80,.60,.37),br*.75+.1);
 vec3 c;
 if(uDang>0.)c=al*(vec3(.50,.55,.52)+vec3(1.,.82,.5)*max(dot(N,normalize(vec3(.62,-.45,.5))),0.)*1.15);
 else{c=pow(al,vec3(1.5))*2.2*sviesa(N,vW,vW.y/uD*.8);c=c*1.15/(1.+c*.35);c*=.38+.62*smoothstep(4.,120.,vW.y);}
 float gal=smoothstep(.10,0.,vA)*step(vA,.12);c+=vec3(.95,.72,.40)*gal*.9*step(uDang,0.);
 float aa=smoothstep(1.,1.-min(.9,1.3/max(vR*uC.z,1.)),av);if(uDang<=0.)aa*=smoothstep(0.,.05,vU)*smoothstep(1.,.965,vU);
 else aa*=smoothstep(26.,7.,vW.y)*(vR>1.?smoothstep(1.,.9,vU):1.);o=vec4(c*aa,aa);}`;
  const F_KELIAS = BENDRA + `in vec2 vW;in vec2 vN;in float vV,vS,vR,vA;out vec4 o;uniform vec3 uSp;uniform float uAl;
void main(){if(vR<.01||vA<0.)discard;float a=1.-abs(vV);float p=.65+.35*sin(vS*.028-uT*5.);
 vec3 c=uSp*(a*a*.55+pow(a,7.)*1.3*p);o=vec4(c*uAl,0.);}`;
  const V_LAPAI = BENDRA + `layout(location=0)in vec4 aP;layout(location=1)in vec4 aQ;out vec2 vP;out vec4 vC;out float vK;
void main(){vec2 q=vec2(gl_VertexID&1,(gl_VertexID>>1)&1)*2.-1.;vec2 p=aP.xy;float f=aQ.x,k=aP.w;
 if(aQ.w>.5){float t=fract(uT*(.035+.02*f)+f*7.);p.x+=sin(t*14.+f*30.)*34.+t*150.*(f-.3);p.y=mix(p.y,-2.,t);k+=t*18.*(f-.5);k+=sin(t*20.)*.6;}
 float ve=pow(max(-p.y,0.)/420.,1.6);p.x+=ve*(sin(uT*.9+p.y*.004)*5.+sin(uT*2.3+p.x*.02)*1.6);
 vec2 d=p-uL.xy;float l=dot(d,d);p+=normalize(d+.01)*26.*exp(-l/9000.)*uL.w;
 k+=sin(uT*(1.8+f)+f*20.)*.22+exp(-l/9000.)*sin(uT*9.+f*50.)*.7;
 vP=q;q*=vec2(aP.z,aP.z*.62);vec2 r=vec2(q.x*cos(k)-q.y*sin(k),q.x*sin(k)+q.y*cos(k));
 vC=vec4(aQ.yz,f,aQ.w);vK=k;vec2 e=(p+r-uC.xy)*uC.z/uR*2.;gl_Position=vec4(e.x,-e.y,0,1);}`;
  const F_LAPAI = BENDRA + `in vec2 vP;in vec4 vC;in float vK;out vec4 o;
void main(){float x=vP.x;float pl=(1.-x*x)*(.62+.2*sin(x*11.))*(1.-.35*x);float a=smoothstep(0.,.12,pl-abs(vP.y));if(a<.02)discard;
 float b=vC.w>.5?.7:vC.x;vec3 t=mix(vec3(.095,.145,.050),vec3(.22,.31,.090),smoothstep(0.,.5,b));t=mix(t,vec3(.53,.56,.19),smoothstep(.42,.95,b));t=mix(t,vec3(.74,.54,.16),smoothstep(.62,1.,vC.y)*(.25+.6*b));
 t*=.80+.4*vC.z;t*=1.+.14*step(0.,vP.y);t*=1.-.25*smoothstep(.07,0.,abs(vP.y));t*=1.-uPr*.35;o=vec4(t*a,a);}`;
  const V_ZOLE = BENDRA + `out vec2 vP;out float vF,vX;
void main(){int id=gl_InstanceID;float f=h1(float(id)),f2=h1(float(id)+.37),f3=h1(float(id)+.71);
 float pl=uR.x/uC.z+160.;float x=f*pl;x=mod(x-uC.x+pl*.5,pl)-pl*.5+uC.x;
 float a=(9.+34.*f2*f2)*(f3>.94?1.7:1.);int k=gl_VertexID;float u=float(k/2)/3.;float s=float(k&1)*2.-1.;
 float y=zemeY(x)+3.;float ve=sin(uT*1.4+x*.012)*.3+sin(uT*3.1+x*.05)*.1;vec2 d=vec2(x,y-a)-uL.xy;ve+=sign(d.x)*exp(-dot(d,d)/7000.)*1.1*uL.w;
 vec2 p=vec2(x+(ve+(f3-.5)*.7)*a*u*u+s*(1.-u)*(1.3+f2),y-a*u);vP=vec2(s,u);vF=f3;vX=f;
 vec2 e=(p-uC.xy)*uC.z/uR*2.;gl_Position=vec4(e.x,-e.y,0,1);}`;
  const F_ZOLE = BENDRA + `in vec2 vP;in float vF,vX;out vec4 o;
void main(){vec3 c=mix(vec3(.10,.15,.05),mix(vec3(.36,.50,.19),vec3(.74,.70,.33),step(.72,vF)),vP.y);if(vF>.94)c=mix(c,vX>.5?vec3(.94,.91,.82):vec3(.55,.54,.89),smoothstep(.8,.95,vP.y));o=vec4(c*(1.-uPr*.4),1);}`;
  // taškai: dulkės žibinto šviesoje, mazgai, atradimo sprogimas
  const V_TASKAI = BENDRA + `layout(location=0)in vec4 aP;uniform int uRu;uniform vec4 uB;uniform float uGr,uDp;out vec4 vC;
void main(){vec2 p;float s=1.;vC=vec4(0);
 if(uRu==0){float i=float(gl_VertexID);float a=h1(i),b=h1(i+.3),z=.45+.9*h1(i+.6);vec2 L=uR/uC.z*1.15;
  p=vec2(a,b)*L+vec2(sin(uT*.21+i)*26.+uT*(a-.5)*9.,cos(uT*.17+i*1.7)*22.-uT*4.*b);p=mod(p-uC.xy*z+L*.5,L)-L*.5+uC.xy;
  vec2 d=p-uL.xy;float l=exp(-dot(d,d)/(uL.z*uL.z*.55))*uL.w;float po=smoothstep(0.,60.,p.y);
  vC=vec4(mix(vec3(1.,.96,.80),vec3(1.,.80,.50),po),mix(.12,l*.75,po)*(.45+.55*sin(uT*1.3+i)));s=(1.3+2.3*h1(i+.9))*z*2.;}
 else if(uRu==1){p=aP.xy;float a=clamp((uGr-aP.w)*2.4,0.,1.);float pu=.72+.28*sin(uT*1.8+p.x*.1);vec2 d=p-uL.xy;float l=exp(-dot(d,d)/(uL.z*uL.z*.35));
  vC=vec4(mix(vec3(1.,.78,.46),vec3(1.,.95,.82),l),a*(.5+.5*l)*pu);s=aP.z*(3.4+l*2.6)*uC.z;}
 else{float i=float(gl_VertexID),t=uT-uB.z;float a=h1(i)*6.2832,v=60.+420.*pow(h1(i+.4),2.);float e=1.-exp(-t*1.9);p=uB.xy+vec2(cos(a),sin(a))*v*e*uB.w+vec2(0,36.*t*t);
  float f=max(0.,1.-t/(1.3+1.5*h1(i+.8)));vC=vec4(h1(i+.2)>.45?vec3(.76,.74,1.):vec3(1.,.88,.62),f*step(0.,t));s=(3.+9.*h1(i+.6))*f;}
 vec2 e=(p-uC.xy)*uC.z/uR*2.;gl_Position=vec4(e.x,-e.y,0,1);gl_PointSize=max(1.,s*uDp*1.6);}`;
  const F_TASKAI = `#version 300 es
precision highp float;in vec4 vC;out vec4 o;void main(){float d=length(gl_PointCoord-.5)*2.;float a=exp(-d*d*5.)*step(d,1.);a+=smoothstep(.32,.18,d)*.7;o=vec4(vC.rgb*vC.a*a,0.);}`;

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

  // ąžuolas
  const azuolas = () => {
    const r = seklas(11), br = [], la = [];
    const saka = (x, y, k, il, st, gyl, kt, rt) => {
      const n = 9; let t = gyl ? [{ x, y }] : [{ x: -1, y: 30 }, { x: -0.5, y: 15 }, { x, y }]; const kr = [], pas = kt === undefined ? 0 : kampas(kt - k); let kk = k;
      for (let i = 0; i < n; i++) { kk += (r() - 0.5) * 0.24 + (gyl > 1 ? (-Math.PI / 2 - kk) * 0.035 : 0); const ks = kk + pas * ILENKIS(i, n); kr.push(ks); x += Math.cos(ks) * il / n; y += Math.sin(ks) * il / n; t.push({ x, y }); }
      const st2 = st * (gyl ? 0.6 : 0.62);
      br.push({ taskai: t, r0: st, r1: st2, storiai: gyl ? storiai(t, st, st2, rt) : kamienoStoriai(t, st, st2, st2 * 0.62), gimsta: -9, trunka: 1, gyl });
      if (!gyl) t = t.slice(2);
      if (gyl >= 3) for (let i = 0; i < (gyl === 3 ? 20 : 27); i++) {
        const q = t[2 + Math.floor(r() * (n - 2))], a = r() * 6.28, d = Math.sqrt(r()) * 46;
        la.push(q.x + Math.cos(a) * d, q.y + Math.sin(a) * d * 0.8, 4.6 + r() * 4.8, r() * 6.28, r(), Math.min(1, Math.max(0, 0.34 + (r() - 0.5) * 0.34 + Math.cos(a + 2.3) * 0.36 * (d / 46) - x / 1500 + (-300 - y) / 900)), r() ** 3, 0);
      }
      if (gyl >= 5) return;
      const sk = gyl === 0 ? 5 : r() < 0.4 && gyl < 4 ? 3 : 2;
      for (let i = 0; i < sk; i++) {
        const nr = gyl === 0 ? n - 3 + Math.min(2, Math.floor(i * 0.8)) : i === 0 ? n - 1 : n - 1 - Math.floor(r() * 3), q = t[nr];
        const pl = gyl === 0 ? 1.12 : 0.62;
        saka(q.x, q.y, kk + ((i + 0.5) / sk - 0.5) * 2 * pl + (r() - 0.5) * 0.3, il * (gyl === 0 ? 0.92 : 0.74 + r() * 0.12), st2 * (gyl === 0 ? 0.62 : 0.82), gyl + 1, kr[nr - 1], gyl && i === 0 ? st2 : 0);
      }
    };
    saka(0, 3, -Math.PI / 2 + 0.03, 128, 31, 0);
    for (const s of [-1, 1]) for (let i = 0; i < 2; i++) br.push({ ...kaklelis(s, i, 60 + i * 32, 8 - i, 13 - i * 2.5), gyl: 0.5 });
    br.sort((a, b) => b.gyl - a.gyl); // storesnė šaka uždengia plonesnės pradžią
    // lapų kekės: tamsūs gilumoje, saulėti viršuje – taip laja įgauna tūrį
    { const e = []; for (let i = 0; i < la.length; i += 8) e.push(la.slice(i, i + 8)); e.sort((a, b) => a[5] - b[5]); la.length = 0; for (const l of e) la.push(...l); }
    const kr = [];
    for (let i = 0; i < 46; i++) { const j = Math.floor(r() * (la.length / 8)) * 8; kr.push(la[j], la[j + 1], 8 + r() * 4, r() * 6, r(), r(), 0.5 + r() * 0.5, 1); }
    return { br, la: new Float32Array([...la, ...kr]) };
  };
  const AZ = azuolas();

  // ---------- peizažas (dangus, ežeras, kaimas, bažnyčia): iš anksto apskaičiuotas erdvinis vaizdas ----------
  const PEIZ = 'peizazas.webp', peiz = new Image(); let peizT = 0;
  // kur vaizde atsidurti, kad bažnyčia būtų šalia medžio, o ne už krašto
  const peizX = () => { return 1.09 - (P.W < 820 ? 0.33 : 0.4 - 0.4 * 0.17) * P.W / peizM(); };
  // vaizdo mastelis: kad horizontas liktų žemiau teksto, o dangus siektų ekrano viršų
  function peizM() { return (P.aukstis || P.H) * (P.W < 820 ? 0.6 : 0.66); }
  const peizA = () => { peizT = peiz.naturalWidth && peiz.complete ? Math.min(1, peizT + (P.dt || 0.016) * 1.3) : 0; return peizT * peizT * (3 - 2 * peizT); };
  peiz.src = PEIZ;

  // ---------- be WebGL: tas pats pasaulis paprastu 2D piešiniu ----------
  if (!gl) {
    const c2 = cv.getContext('2d'); let br = [], keliai = [], tk = [], kelSp = '#FFC873';
    const SL = ['#3a2112', '#5a2f17', '#6b4a22', '#6e2f1c', '#4a4720', '#5b3420', '#27331f', '#33264a', '#1a1420'];
    const linija = (c, t, st) => { c.lineWidth = st; c.beginPath(); c.moveTo(t[0].x, t[0].y); for (let i = 1; i < t.length; i++) c.lineTo(t[i].x, t[i].y); c.stroke(); };
    const saka2 = (c, b, maz) => { if (!b.storiai) return linija(c, b.taskai, Math.max(maz, b.r0 + b.r1)); for (let i = 1; i < b.taskai.length; i++) linija(c, [b.taskai[i - 1], b.taskai[i]], Math.max(maz, b.storiai[i - 1] + b.storiai[i])); };
    const vaizdas = (c, W, H, K, su) => {
      const vir = K.y - H / 2 / K.z, ap = K.y + H / 2 / K.z, kr = K.x - W / 2 / K.z, pl = W / K.z, z0 = Math.max(-20, H / 2 - K.y * K.z);
      c.save(); c.fillStyle = '#21150c'; c.fillRect(0, 0, W, H);
      if (vir < 0) { const g = c.createLinearGradient(0, 0, 0, z0); g.addColorStop(0, '#a9d3c4'); g.addColorStop(1, '#f6ecc9'); c.fillStyle = g; c.fillRect(0, 0, W, z0); }
      const H0 = P.aukstis;
      c.translate(W / 2 - K.x * K.z, H / 2 - K.y * K.z); c.scale(K.z, K.z);
      if (vir < 0) { if (peiz.naturalWidth && peiz.complete) { const A = peizM(), w4 = 4 * A, y0 = -1.5 * A, x0 = K.x * 0.6 - (peizX() + 2) * A; c.save(); c.beginPath(); c.rect(kr, vir, pl, -vir); c.clip(); for (let i = Math.floor((kr - x0) / w4); x0 + i * w4 < kr + pl; i++) c.drawImage(peiz, x0 + i * w4, y0, w4, 1.5 * A); c.restore(); } }
      const D0 = P.sluoksnis;
      for (let i = 0; i < 40; i++) { const y = i * D0; if (y > ap) break; if (y + D0 < vir) continue; c.fillStyle = SL[Math.min(i, SL.length - 1)]; c.fillRect(kr, y, pl, D0 + 1); }
      c.lineCap = c.lineJoin = 'round';
      if (vir < 30) {
        c.fillStyle = '#5f8240'; c.fillRect(kr, -9, pl, 13);
        c.save(); c.scale(P.medzio, P.medzio); c.strokeStyle = '#5a3519'; for (const b of AZ.br) saka2(c, b, 0);
        for (let i = 0; i < AZ.la.length; i += 24) { c.fillStyle = AZ.la[i + 4] > 0.5 ? '#4d6b2c' : '#6f8437'; c.beginPath(); c.arc(AZ.la[i], AZ.la[i + 1], AZ.la[i + 2] * 1.35, 0, 7); c.fill(); }
        c.restore();
      }
      c.strokeStyle = '#a8702f'; c.save(); c.beginPath(); c.rect(kr, 2, pl, Math.max(0, ap)); c.clip(); for (const b of br) if (b.gimsta <= P.augimas) saka2(c, b, 2); c.restore();
      if (su) { c.strokeStyle = kelSp; for (const t of keliai) linija(c, t, 7); }
      c.fillStyle = '#FFC873'; for (let i = 0; i < tk.length; i += 4) { c.beginPath(); c.arc(tk[i], tk[i + 1], 4, 0, 7); c.fill(); }
      c.restore();
    };
    Object.assign(P, { sproga: NIEKO, spalva: NIEKO, kokybe: () => 0,
      saknys: (b) => { br = b; P.keista = true; }, mazgai: (m) => { tk = m; P.keista = true; },
      kelias: (k, sp) => { keliai = k || []; if (sp) kelSp = `rgb(${sp.map((x) => Math.min(255, Math.round(x * 255))).join()})`; P.keista = true; },
      nuotrauka: (W, H, kam, sv, c) => vaizdas(c, W, H, kam, false) });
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
    G = { fonas: prog(V_PILNAS, F_FONAS), saknis: prog(V_SAKNIS, F_SAKNIS), kelias: prog(V_SAKNIS, F_KELIAS), lapai: prog(V_LAPAI, F_LAPAI), zole: prog(V_ZOLE, F_ZOLE), taskai: prog(V_TASKAI, F_TASKAI), tuscias: gl.createVertexArray() };
    const S = 1024, tx = gl.createTexture(), fb = gl.createFramebuffer(), k = prog(V_PILNAS, F_KEPTI);
    gl.bindTexture(gl.TEXTURE_2D, tx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, S, S, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tx, 0);
    gl.viewport(0, 0, S, S); gl.disable(gl.BLEND); gl.useProgram(k.p); gl.uniform1f(k.u('uS'), S); gl.bindVertexArray(G.tuscias); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb);
    gl.bindTexture(gl.TEXTURE_2D, tx); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    G.tx = tx;
    G.azuolas = vao(P.trikampiai(AZ.br), [4, 4, 2], JUOSTA); G.lapu = vao(AZ.la, [4, 4], 8, true);
    if (D.saknys) G.saknys = vao(D.saknys, [4, 4, 2], JUOSTA);
    if (D.mazgai) G.mazgai = vao(D.mazgai, [4], 4);
    if (D.kelias) G.kel = vao(D.kelias, [4, 4, 2], JUOSTA);
  };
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
  P.sproga = (x, y, stip = 1) => { laukia.push([x, y, P.t, stip]); if (laukia.length > 4) laukia.shift(); };
  P.augimas = 0;

  const bendra = (g, w, H) => {
    gl.useProgram(g.p);
    gl.uniform2f(g.u('uR'), P.W, P.H); gl.uniform3f(g.u('uC'), P.kam.x, P.kam.y, P.kam.z); gl.uniform1f(g.u('uT'), P.t % 4000); gl.uniform1f(g.u('uD'), P.sluoksnis); gl.uniform1f(g.u('uPr'), P.prieblanda);
    gl.uniform4f(g.u('uL'), P.lempa.x, P.lempa.y, P.lempa.spind, P.lempa.jega);
    gl.uniform4fv(g.u('uG'), svA); gl.uniform3fv(g.u('uGs'), svS); gl.uniform1i(g.u('uN'), 0); gl.uniform1f(g.u('uMz'), Math.min(1, P.medzio));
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
      gl.uniform1f(g.u('uSes'), 1); gl.drawArrays(gl.TRIANGLES, 0, G.saknys.n);
      gl.uniform1f(g.u('uSes'), 0); gl.drawArrays(gl.TRIANGLES, 0, G.saknys.n);
    }
    if (virsus < 30) {
      // ąžuolas mažame ekrane mažesnis, kad neuždengtų antraštės: keičiamas tik jo mastelis
      const mz = P.medzio, mastelis = (pr) => { gl.uniform3f(pr.u('uC'), P.kam.x / mz, P.kam.y / mz, P.kam.z * mz); gl.uniform4f(pr.u('uL'), P.lempa.x / mz, P.lempa.y / mz, P.lempa.spind / mz, P.lempa.jega); };
      bendra(g); mastelis(g); gl.bindVertexArray(G.azuolas.a); gl.uniform1f(g.u('uGr'), 1); gl.uniform1f(g.u('uDang'), 1); gl.uniform1f(g.u('uSes'), 0); gl.drawArrays(gl.TRIANGLES, 0, G.azuolas.n);
      bendra(G.lapai); mastelis(G.lapai); gl.bindVertexArray(G.lapu.a); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, G.lapu.n);
      bendra(G.zole); gl.bindVertexArray(G.tuscias); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 8, Math.min(1700, Math.round(P.W / P.kam.z * 0.9)));
    }
    D.kelAl += (D.kelTikslas - D.kelAl) * Math.min(1, dt * 5);
    if (G.kel && D.kelAl > 0.01) {
      const k = G.kelias; bendra(k); gl.bindVertexArray(G.kel.a); gl.uniform1f(k.u('uGr'), P.ramiai ? 99 : P.t - D.kelT); gl.uniform1f(k.u('uDang'), 0); gl.uniform1f(k.u('uSes'), 0); gl.uniform3fv(k.u('uSp'), D.kelSp); gl.uniform1f(k.u('uAl'), D.kelAl);
      gl.drawArrays(gl.TRIANGLES, 0, G.kel.n);
    }
    const t = G.taskai; bendra(t); gl.uniform1f(t.u('uDp'), kokybe); gl.uniform1f(t.u('uGr'), P.augimas);
    if (G.mazgai) { gl.uniform1i(t.u('uRu'), 1); gl.bindVertexArray(G.mazgai.a); gl.drawArrays(gl.POINTS, 0, G.mazgai.n); }
    gl.bindVertexArray(G.tuscias);
    if (!P.ramiai) { gl.uniform1i(t.u('uRu'), 0); gl.drawArrays(gl.POINTS, 0, P.W < 700 ? 130 : 260); }
    for (const b of laukia) if (P.t - b[2] < 3) { gl.uniform1i(t.u('uRu'), 2); gl.uniform4f(t.u('uB'), b[0], b[1], b[2] % 4000, b[3]); gl.drawArrays(gl.POINTS, 0, 190); }
    gl.bindVertexArray(null);
  };
  // vienas kadras kitu dydžiu – medžio paveikslui
  P.nuotrauka = (W, H, kam, sviesos, c) => {
    const b = { W: P.W, H: P.H, kam: P.kam, sviesos: P.sviesos, l: { ...P.lempa }, k: kokybe, au: P.aukstis, r: D.kelAl };
    Object.assign(P, { W, H, kam, sviesos, aukstis: H }); P.lempa.jega = 0; kokybe = 1; D.kelAl = 0;
    piesti(0); c.drawImage(cv, 0, 0, W, H);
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
