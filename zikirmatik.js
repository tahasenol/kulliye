// Zikirmatik çizimi: üç boyutlu gövde, basılan düğme, kristal ekran, kayış ve düşme. Tespihin çizicisini, ışığını ve malzemelerini kullanır (tesbih.js).
import * as THREE from 'three';
import { ren, sah as tesSah, malzeme, MODEL, GY, U } from './tesbih.js';
import { ZIK } from './zikirekran.js';
const T = Math.PI * 2, C = c => new THREE.Color(c), kis = (x, a = 0, z = 1) => Math.max(a, Math.min(z, x)), V3 = (x, y, z) => new THREE.Vector3(x, y, z), yum = (a, b, x) => { x = kis((x - a) / (b - a)); return x * x * (3 - 2 * x); };

/* ---------- üç model. dug: ana düğme, yan: küçük düğmeler [x, y, yarıçap, görev] ---------- */
export const TIP = {
  usta: { dug: [0, -.262, .122], yan: [[.262, -.112, .042, 'sifir']], ekran: [0, .262, .31, .098], yaw: -.13 },
  carsi: { dug: [0, -.27, .13], yan: [[.247, -.15, .046, 'sifir']], ekran: [0, .262, .31, .098], yaw: -.17 },
  gece: { dug: [0, -.27, .122], yan: [[-.262, -.06, .046, 'sifir'], [.262, -.06, .046, 'isik']], ekran: [0, .255, .298, .112], yaw: -.36 },
};
const BX = .37, BY = .225, BR = .13, PY = .243; // ekranın çevresindeki siyah cam

/* ---------- gövde: kapalı dış çizgi, içe doğru yuvarlanır; ön yüze yuvalar oyulur ---------- */
const YARI = [[0, .585], [.2, .578], [.36, .53], [.455, .42], [.48, .28], [.458, .1], [.41, -.06], [.387, -.2], [.387, -.34], [.345, -.465], [.21, -.557], [0, -.585]];
const CIZ = (() => { const p = [...YARI, ...YARI.slice(1, -1).reverse().map(([x, y]) => [-x, y])], n = p.length, l = [], q = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); for (let i = 0; i < n; i++) for (let j = 0; j < 24; j++) { const w = [0, 1, 2, 3].map(k => p[(i + k + n - 1) % n]); l.push([0, 1].map(k => q(w[0][k], w[1][k], w[2][k], w[3][k], j / 24))); } return l; })();
/* yönü a olan ışının dış çizgiyi kestiği uzaklık */
const DIS = (() => { const N = 720, d = new Float32Array(N + 1); const A = CIZ.map(([x, y]) => [Math.atan2(x, y), Math.hypot(x, y)]).sort((a, b) => a[0] - b[0]); for (let i = 0; i <= N; i++) { const a = -Math.PI + i / N * T; let j = A.findIndex(q => q[0] >= a); if (j < 0) j = 0; const s = A[j], o = A[(j + A.length - 1) % A.length]; let g = s[0] - o[0], h = a - o[0]; if (g <= 0) { g += T; if (h < 0) h += T; } d[i] = o[1] + (s[1] - o[1]) * kis(h / g); } return a => { a = ((a + Math.PI) % T + T) % T / T * N; const i = Math.floor(a); return d[i] + (d[Math.min(N, i + 1)] - d[i]) * (a - i); }; })();
const kutuU = (x, y) => { const a = Math.max(Math.abs(x) - BX + BR, 0), b = Math.max(Math.abs(y - PY) - BY + BR, 0); return Math.hypot(a, b) - BR; };
const ZT = .165, ZC = .168; // ön yüzün en yüksek yeri ve camın yüksekliği
function onZ(tip, x, y, k, z) {
  const t = TIP[tip], [dx, dy, dr] = t.dug, d = Math.hypot(x - dx, y - dy);
  if (tip === 'carsi') { const s = t.yan[0], h = Math.max(1 - yum(.198, .236, d), 1 - yum(.074, .128, Math.hypot(x - s[0], y - s[1]))); z += .013 * h; }
  if (tip === 'usta') z -= .007 * (1 - yum(.158, .180, d)) * yum(.132, .152, d); // otuz üç nokta için ince oluk
  const cam = tip === 'gece' ? (k - .865) * .45 : kutuU(x, y); z += (ZC - .012 - z) * (1 - yum(-.012, -.003, cam));
  return z;
}
/* Ağ dilim dilim örülür: isit araya kare girsin diye durur, acele isteyen (kur) sonuna kadar yürütür */
function* govdeOr(tip) {
  const N = 260, M = 160, P = [], B = [], I = [];
  for (let j = 0; j <= M; j++) { yield; for (let i = 0; i < N; i++) {
    const a = i / N * T, R = DIS(a); let k, z; if (j === 0) { k = .986; z = -.006; } else { const u = (j - 1) / (M - 1); if (u < .3) { const w = (u / .3) ** 1.5 * 1.28; k = Math.cos(w) ** (2 / 2.5); z = ZT * Math.sin(w) ** (2 / 2.5); } else { const k0 = Math.cos(1.28) ** .8; k = k0 * (1 - (u - .3) / .7); z = ZT * (1 - k ** 2.5) ** (1 / 2.5); } }
    const x = Math.sin(a) * R * k, y = Math.cos(a) * R * k; if (j > 3) z = onZ(tip, x, y, k, z); P.push(x, y, z); B.push(0, .37, .6 + .8 * k);
    if (j < M) { const q = j * N + i, s = j * N + (i + 1) % N; I.push(q, q + N, s, s, q + N, s + N); }
  } }
  // arka kabuk
  const t0 = P.length / 3, K = 26; for (let j = 0; j <= K; j++) for (let i = 0; i < N; i++) { const a = i / N * T, R = DIS(a), w = j ? ((j - 1) / (K - 1)) ** 1.4 * Math.PI / 2 : 0, k = j ? Math.max(0, Math.cos(w)) ** .7 : .986, z = j ? -.13 * Math.sin(w) ** .7 - .004 : .003; P.push(Math.sin(a) * R * k, Math.cos(a) * R * k, z); B.push(0, .37, .6 + .8 * k); if (j < K) { const q = t0 + j * N + i, s = t0 + j * N + (i + 1) % N; I.push(q, s, q + N, s, s + N, q + N); } }
  // düğmelerin yeri gerçekten deliktir; kenarını bilezik örter
  const D = [], ic = v => P[v * 3 + 2] > .05 && [TIP[tip].dug, ...TIP[tip].yan].some(([a, b, r]) => Math.hypot(P[v * 3] - a, P[v * 3 + 1] - b) < r + (r > .1 ? .0135 : .0075)); for (let i = 0; i < I.length; i += 3) if (!ic(I[i]) && !ic(I[i + 1]) && !ic(I[i + 2])) D.push(I[i], I[i + 1], I[i + 2]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('bil', new THREE.BufferAttribute(new Float32Array(B), 3)); g.setIndex(D); yield; g.computeVertexNormals(); yield;
  // ön yüzde yön, üçgenlerden değil yüzeyin kendisinden alınır: oyuk kenarları tırtıksız parlar
  const q = g.attributes.normal, f = (x, y) => { const k = kis(Math.hypot(x, y) / DIS(Math.atan2(x, y)), 0, .9999); return onZ(tip, x, y, k, ZT * (1 - k ** 2.5) ** (1 / 2.5)); }, h = .0015; for (let j = 0; j <= M; j++) { yield; for (let i = 0; i < N; i++) { const v = j * N + i, x = P[v * 3], y = P[v * 3 + 1], k = (B[v * 3 + 2] - .6) / .8; if (k > .97 || (tip === 'gece' ? Math.abs(k - .86) < .02 : Math.abs(kutuU(x, y) + .007) < .012)) continue; const a = (f(x - h, y) - f(x + h, y)) / 2 / h, b = (f(x, y - h) - f(x, y + h)) / 2 / h, l = Math.hypot(a, b, 1), w = 1 - yum(.93, .97, k); q.setXYZ(v, q.getX(v) + (a / l - q.getX(v)) * w, q.getY(v) + (b / l - q.getY(v)) * w, q.getZ(v) + (1 / l - q.getZ(v)) * w); } }
  return g;
}
const AG = {}, govdeYap = tip => { if (AG[tip]) return AG[tip]; const o = govdeOr(tip); let q; do q = o.next(); while (!q.done); return AG[tip] = q.value; };
const torna = (pr, n = 56) => { const P = [], N = [], I = [], B = [], m = pr.length; for (let j = 0; j < m; j++) { const a = pr[Math.max(0, j - 1)], b = pr[Math.min(m - 1, j + 1)], dr = b[0] - a[0], dz = b[1] - a[1], u = Math.hypot(dr, dz) || 1; for (let i = 0; i <= n; i++) { const t = i / n * T, s = Math.sin(t), c = Math.cos(t); P.push(pr[j][0] * c, pr[j][0] * s, pr[j][1]); N.push(dz / u * c, dz / u * s, -dr / u); B.push(0, .37, 1); if (i < n && j < m - 1) { const q = j * (n + 1) + i; I.push(q, q + 1, q + n + 1, q + 1, q + n + 2, q + n + 1); } } } const g = new THREE.BufferGeometry(); for (const [ad, l] of [['position', P], ['normal', N], ['bil', B]]) g.setAttribute(ad, new THREE.BufferAttribute(new Float32Array(l), 3)); g.setIndex(I); return g; };
/* Krom tuş: dik yan duvar, yumuşak omuz, basık kubbe. Yükseklikler yarıçapa göre, sıfır noktası omuz */
const yay4 = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
const KUBBE = torna([[1, -1], [1, -.09], ...yay4(9, u => { const a = u * 1.22; return [.91 + .09 * Math.cos(a), -.09 + .09 * Math.sin(a)]; }), ...yay4(22, u => { const q = .94 * (1 - u); return [q, -.006 + .25 * (1 - (q / .94) ** 2)]; })]);
const LASTIK = torna([[1, -1], [1, -.13], ...Array.from({ length: 8 }, (_, i) => { const a = i / 7 * Math.PI / 2; return [.87 + .13 * Math.cos(a), -.13 + .13 * Math.sin(a)]; }), [.7, -.008], [.5, -.024], [.25, -.038], [0, -.042]]);
/* Yuvanın ağzı (iç yarıçap R, kalınlık 2w) ve içi: karanlık duvar ile dip */
const BILEZIK = (R, w) => torna([[R + 2 * w, -.03], ...yay4(14, u => [R + w + Math.cos(u * Math.PI) * w, Math.sin(u * Math.PI) * w * .9]), [R, -.004]]);
const YUVA = (R, d) => torna([[0, -d], [R, -d], [R, 0]].reverse());

/* ---------- malzemeler ---------- */
/* Tespihin pencere yansıması aynen alınır: gC cila */
const PENCERE = (() => { const s = { uniforms: {}, vertexShader: '', fragmentShader: '#include <opaque_fragment>' }; malzeme('tas').onBeforeCompile(s); return s.fragmentShader; })();
const cila = (o, gC, ad) => { const m = new THREE.MeshStandardMaterial(o); m.customProgramCacheKey = () => 'zik-' + ad + gC; m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `float gC=${gC.toFixed(2)};` + PENCERE); }; return m; };
/* Tespih malzemesi gövdeye: madalyonların yerine düğmenin çevresinde sekiz kollu yıldız ve kenarda ince maden çizgi */
const ustaDepo = {}, usta = ad => ustaDepo[ad] ??= (() => { const a = malzeme(ad), m = new THREE.MeshStandardMaterial({ roughness: .5, emissive: '#fff' }), [x, y] = TIP.usta.dug; m.customProgramCacheKey = () => 'zikusta-' + ad; m.onBeforeCompile = s => { a.onBeforeCompile(s); s.fragmentShader = s.fragmentShader.replace('if(im)md=step(.6,abs(vP.y+.03));', '').replace('c=mix(c,MD,md);gM=mix(gM', `{vec2 q=abs(vP.xy-vec2(${x.toFixed(3)},${y.toFixed(3)}));float f=length(fwidth(vP.xy))*.7+1e-5,ss=min(max(q.x,q.y),(q.x+q.y)*.7071),k=(vB.z-.6)/.8,on=step(.05,vP.z);
 md=(1.-smoothstep(.0045,.0045+f,abs(ss-.184)))*on;float fk=fwidth(k)+1e-5;md=max(md,(1.-smoothstep(.006,.006+fk,abs(k-.905)))*on);md*=step(.147,length(q));}c=mix(c,MD,md);gM=mix(gM`); }; return m; })();
const krom = (renk = '#e9ecef', r = .07) => { const m = cila({ color: renk, metalness: 1, roughness: r }, .55, 'maden'); m.envMap = tesSah.environment; m.envMapIntensity = 1.15; return m; };

/* ---------- ekran: yedi parçalı beş hane. Sıvı kristal gecikir, sönük parçalar hafif görünür, rakamın gölgesi arkadaki yüzeye düşer ---------- */
const HARF = [0x3f, 0x06, 0x5b, 0x4f, 0x66, 0x6d, 0x7d, 0x07, 0x7f, 0x6f];
const E = { p: { value: new Float32Array(38) }, isik: { value: 0 }, sil: { value: 0 }, oran: { value: 3 } }, hedef = new Float32Array(38);
const EKRAN = new THREE.ShaderMaterial({ uniforms: E, vertexShader: 'varying vec2 u;varying vec3 e;void main(){u=uv;mat3 m=mat3(modelMatrix);vec4 w=modelMatrix*vec4(position,1.);e=transpose(m)*(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader: `uniform float p[38],isik,sil,oran;varying vec2 u;varying vec3 e;
float cub(vec2 q,vec2 a,vec2 b,float w){vec2 d=b-a,n=q-a;float t=clamp(dot(n,d)/dot(d,d),0.,1.);vec2 r=abs(n-d*t);return max(r.x,r.y)*.62+(r.x+r.y)*.38-w;}
float yan(vec2 x){float f=fwidth(x.y)*.8+1e-4,o=0.;x.x+=(x.y-.5)*-.10;float H=.80,W=.40,ara=.585,sag=oran-.17;for(int h=0;h<5;h++){vec2 q=x-vec2(sag-W-float(h)*ara,(1.-H)*.5);if(q.x<-.08||q.x>W+.08)continue;float g=.045,y=H*.5;
 for(int i=0;i<7;i++){vec2 a,b;if(i==0){a=vec2(g,H);b=vec2(W-g,H);}else if(i==1){a=vec2(W,H-g);b=vec2(W,y+g);}else if(i==2){a=vec2(W,y-g);b=vec2(W,g);}else if(i==3){a=vec2(g,0.);b=vec2(W-g,0.);}else if(i==4){a=vec2(0.,y-g);b=vec2(0.,g);}else if(i==5){a=vec2(0.,H-g);b=vec2(0.,y+g);}else{a=vec2(g,y);b=vec2(W-g,y);}
 float d=cub(q,a,b,.036);o=max(o,(1.-smoothstep(-f,f,d))*p[h*7+i]);}}
 for(int i=0;i<3;i++){vec2 q=abs(x-vec2(.17,.24+float(i)*.26))-vec2(.045,.045);o=max(o,(1.-smoothstep(-f,f,max(q.x,q.y)))*p[35+i]);}return o;}
void main(){vec2 x=vec2(u.x*oran,u.y);vec3 v=normalize(e);vec2 g=-v.xy/max(v.z,.3)*.10+vec2(.028,-.034);float r=yan(x),s=yan(x+vec2(-.028,.034)+v.xy/max(v.z,.3)*.09);
vec2 k=min(x,vec2(oran,1.)-x);float ic=smoothstep(0.,.20,k.y)*smoothstep(0.,.14,k.x),ust=smoothstep(0.,.34,1.-u.y);
vec3 z=mix(vec3(.225,.245,.205),vec3(.315,.335,.275),u.y*.6+.4*u.x);z*=.62+.38*ic*ust;float aci=clamp(1.-v.z,0.,1.);z=mix(z,vec3(.24,.27,.33),aci*.8);
vec3 l=mix(vec3(.02,.36,.46),vec3(.10,.86,.88),smoothstep(1.35,.1,length((x-vec2(oran*.5,.5))*vec2(.62,.8))));z=mix(z,l,isik*.94);
vec3 m=mix(vec3(.012,.014,.012),vec3(.0,.03,.05),isik);z=mix(z,m,s*.26);z=mix(z,m,r*.95);gl_FragColor=vec4(z,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
let yazili = '';
export function goster(n, tur = 0, bos = false) { const s = bos ? '' : String(Math.min(99999, n)); if (yazili === s + tur) return; yazili = s + tur; for (let h = 0; h < 5; h++) { const c = s[s.length - 1 - h], m = c === undefined ? 0 : HARF[+c]; for (let i = 0; i < 7; i++) hedef[h * 7 + i] = m >> i & 1 ? 1 : .035; } for (let i = 0; i < 3; i++) hedef[35 + i] = tur > i ? 1 : .035; }
goster(0);

/* ---------- kayış: tel üstünde bükülen şerit, noktaları köşe gölgelendiricisine gider ---------- */
const UZ = 2.2, TN = 45, TEL = { x: new Float32Array(TN), z: new Float32Array(TN), vx: new Float32Array(TN), vz: new Float32Array(TN) }, tel = { value: Array.from({ length: TN }, () => new THREE.Vector3()) };
const KAYIS = (() => { // her delik kendi parçasında: üçgenler kısa kalır, bükülünce çizgi çıkmaz; parçaların arasındaki iç duvarlar atılır
  const w = .2, a = .195, P = [], N = []; for (let y = -UZ + .1; y < UZ; y += a) { const s = new THREE.Shape(), h = new THREE.Path(), n = 6; s.moveTo(w, -a / 2); for (let i = 1; i <= n; i++) s.lineTo(w, -a / 2 + i / n * a); for (let i = 0; i <= n; i++) s.lineTo(-w, a / 2 - i / n * a); h.absarc(0, 0, .034, 0, T, true); s.holes.push(h); let g = new THREE.ExtrudeGeometry(s, { depth: .026, bevelEnabled: false, curveSegments: 28 }); if (g.index) g = g.toNonIndexed(); const p = g.attributes.position.array, q = g.attributes.normal.array; for (let i = 0; i < p.length; i += 9) { if (Math.abs(q[i + 1]) > .99 && Math.abs(Math.abs(p[i + 1]) - a / 2) < 1e-4) continue; for (let k = 0; k < 9; k++) { P.push(p[i + k] + (k % 3 === 1 ? y : 0)); N.push(q[i + k]); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(N), 3)); return g; })();
function kayisM(deri) {
  const m = cila(deri ? { color: '#6b3a1c', roughness: .72 } : { color: '#eef4f8', roughness: .24, transparent: true, opacity: .3, depthWrite: false }, deri ? .06 : .5, deri ? 'deri' : 'silikon'), eski = m.onBeforeCompile;
  m.onBeforeCompile = s => { eski(s); s.uniforms.tel = tel; s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nuniform vec3 tel[${TN}];varying vec3 kP;`).replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\nkP=position;float kk=clamp((position.y+${UZ.toFixed(2)})/${(2 * UZ).toFixed(2)}*${TN - 1}.,0.,${TN - 1}.-.001);int ki=int(kk);vec3 k0=tel[ki],k1=tel[ki+1],kd=normalize(k1-k0);objectNormal=normalize(vec3(objectNormal.x,0.,0.)+kd*objectNormal.y+cross(vec3(1.,0.,0.),kd)*objectNormal.z);`).replace('#include <begin_vertex>', 'vec3 kn=mix(k0,k1,fract(kk));vec3 transformed=kn+vec3(position.x,0.,0.)+cross(vec3(1.,0.,0.),kd)*position.z;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 kP;float kh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float kg(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(kh(i),kh(i+vec2(1,0)),f.x),mix(kh(i+vec2(0,1)),kh(i+vec2(1,1)),f.x),f.y);}');
    s.fragmentShader = deri ? s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      diffuseColor.rgb*=.72+.3*kg(kP.xy*26.)+.16*kg(kP.xy*90.);diffuseColor.rgb*=1.-.45*smoothstep(.165,.205,abs(kP.x));{float d=abs(abs(kP.x)-.155),y=fract(kP.y*22.),dk=(1.-smoothstep(.0045,.0075,d))*smoothstep(.08,.16,y)*(1.-smoothstep(.72,.8,y));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.74,.55,.32),dk);diffuseColor.rgb*=1.-.35*(1.-smoothstep(.008,.018,d))*(1.-dk);float l=length(vec2(kP.x,mod(kP.y+${(UZ - .1).toFixed(2)}+.0975,.195)-.0975));diffuseColor.rgb*=1.-.5*(1.-smoothstep(.036,.056,l));}`)
      : s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      diffuseColor.a*=.66+.12*kg(kP.xy*150.)+.22*kg(kP.xy*vec2(5.,2.2));{float l=length(vec2(kP.x,mod(kP.y+${(UZ - .1).toFixed(2)}+.0975,.195)-.0975));diffuseColor.a=mix(diffuseColor.a,.62,max(1.-smoothstep(.034,.05,l),smoothstep(.188,.204,abs(kP.x))));}`); };
  return m;
}

/* ---------- sahne ---------- */
const sah = new THREE.Scene(), kam = new THREE.PerspectiveCamera(20, 1, .5, 40), gunes = new THREE.DirectionalLight('#fff0da', 2.6), dolgu = new THREE.DirectionalLight('#a9c2ee', .7), govde = new THREE.Object3D(), OT = {};
gunes.castShadow = true; gunes.shadow.mapSize.set(1536, 1536); gunes.shadow.bias = -.0008; gunes.shadow.normalBias = .006; gunes.shadow.radius = 3; { const c = gunes.shadow.camera; c.left = c.bottom = -1.5; c.right = c.top = 1.5; c.near = .1; c.far = 9; } gunes.position.copy(GY).multiplyScalar(4); dolgu.position.set(4, 1, 5); sah.add(gunes, gunes.target, dolgu, govde);
const ag = (g, m, ata = govde, golge = true) => { const o = new THREE.Mesh(g, m); o.castShadow = golge; o.receiveShadow = true; o.frustumCulled = false; ata.add(o); return o; };
const duzlem = (w, h) => new THREE.PlaneGeometry(w, h);
/* Camın üstündeki yazılar ve ekranın beyaz çerçevesi */
function yazi(tip) {
  const K = 1024, H = tip === 'gece' ? 1280 : 640, c = document.createElement('canvas'), gw = tip === 'gece' ? .96 : .76, gh = gw * H / K, cy = tip === 'gece' ? 0 : PY; c.width = K; c.height = H; const x = c.getContext('2d'), s = K / gw, X = a => a * s + K / 2, Y = b => H / 2 - (b - cy) * s, [ex, ey, ew, eh] = TIP[tip].ekran; x.strokeStyle = x.fillStyle = '#eceae4'; x.lineWidth = .009 * s; x.beginPath(); x.roundRect(X(ex - ew - .014), Y(ey + eh + .014), (2 * ew + .028) * s, (2 * eh + .028) * s, .024 * s); x.stroke();
  const y = (t, a, b, p, l = 600, h = 'center', e = '.02em') => { x.font = `${l} ${p * s}px "Inter Tight",sans-serif`; x.textAlign = h; x.textBaseline = 'middle'; x.letterSpacing = e; x.fillText(t, X(a), Y(b)); };
  if (tip === 'gece') { y('KÜLLİYE', 0, .432, .052, 700, 'center', '.12em'); y('SIFIRLA', -.24, .037, .038); y('IŞIK', .25, .037, .038); y('SAY', 0, -.44, .046, 700); x.fillStyle = '#e6bd6a'; x.strokeStyle = '#e6bd6a'; y('33', -.045, -.06, .062, 700); x.lineWidth = .008 * s; x.lineCap = 'round'; for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(X(.005), Y(-.06), (.03 + i * .02) * s, -.75, .75); x.stroke(); } }
  else { y('KÜLLİYE', 0, .415, .05, 700, 'center', '.12em'); y('SAY', -ew, .098, .045, 600, 'left'); y('SIFIRLA', ew, .098, .045, 600, 'right'); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true; return { t, gw, gh, cy };
}
const sekil = (tip) => { const s = new THREE.Shape(); if (tip === 'gece') { for (let i = 0; i < 200; i++) { const a = i / 200 * T, r = DIS(a) * .868; s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); } for (const [x, y, r] of [TIP.gece.dug, ...TIP.gece.yan]) { const h = new THREE.Path(); h.absarc(x, y, r + .006, 0, T, true); s.holes.push(h); } } else { const w = BX + .003, h = BY + .003, r = BR; s.moveTo(w - r, PY - h); s.absarc(w - r, PY - h + r, r, -Math.PI / 2, 0); s.absarc(w - r, PY + h - r, r, 0, Math.PI / 2); s.absarc(-w + r, PY + h - r, r, Math.PI / 2, Math.PI); s.absarc(-w + r, PY - h + r, r, Math.PI, Math.PI * 1.5); } return new THREE.ExtrudeGeometry(s, { depth: .008, bevelEnabled: true, bevelThickness: .004, bevelSize: tip === 'gece' ? 0 : .003, bevelSegments: 2, curveSegments: 40 }); };
let camYansi = null, yaziM = {};
function kur(tip) {
  if (OT[tip]) return OT[tip]; const t = TIP[tip], o = new THREE.Object3D(), S = { o, dugme: {} }; govde.add(o); o.visible = false;
  S.plastik = cila({ color: '#0fb3aa', roughness: .3 }, .75, 'plastik'); S.g = ag(govdeYap(tip), tip === 'usta' ? usta('tas') : S.plastik, o);
  ag(sekil(tip), cila({ color: '#050506', roughness: .22 }, .0, 'cam'), o, false).position.z = ZC - .012;
  const [ex, ey, ew, eh] = t.ekran, e = ag(duzlem(ew * 2, eh * 2), EKRAN, o, false); e.position.set(ex, ey, ZC + .0012); e.castShadow = e.receiveShadow = false; S.oran = ew / eh;
  const y = yazi(tip), ym = new THREE.MeshStandardMaterial({ map: y.t, transparent: true, roughness: .5, depthWrite: false }); yaziM[tip] = ym; const yo = ag(duzlem(y.gw, y.gh), ym, o, false); yo.position.set(0, y.cy, ZC + .002); yo.renderOrder = 2;
  camYansi ??= cila({ color: '#000', roughness: .1, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }, .55, 'yansi'); const yk = ag(sekil(tip), camYansi, o, false); yk.position.z = ZC - .0085; yk.renderOrder = 3; yk.receiveShadow = false;
  S.maden = tip === 'usta' ? krom('#d9a02e', .16) : krom(); const tusYap = () => { // her düğmenin kendi malzemesi: yalnız basılan kararır; inen düğmeye ağzın gölgesi sol üstten düşer; cok: ne kadar indiği
    const m = tip === 'gece' ? cila({ color: '#0fb3aa', roughness: .42 }, .4, 'lastik') : S.maden.clone(), o = tip === 'gece' ? m : S.maden, eski = o.onBeforeCompile, ad = o.customProgramCacheKey(), cok = m.userData.cok = { value: 0 }; m.customProgramCacheKey = () => ad + 'tus'; m.onBeforeCompile = s => { eski(s); s.uniforms.cok = cok; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 tR;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntR=position.xy;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 tR;uniform float cok;').replace('#include <opaque_fragment>', 'outgoingLight*=1.-cok*(.86*smoothstep(.66,1.16,length(tR-vec2(.17,-.22)))+.45*smoothstep(.8,1.,length(tR)));\n#include <opaque_fragment>'); }; return m; };
  S.bil = tip === 'usta' ? krom('#d9a02e', .2) : tip === 'carsi' ? S.plastik : cila({ color: '#0b0b0d', roughness: .35 }, .3, 'yuva'); const kara = new THREE.MeshStandardMaterial({ color: '#08080a', roughness: .9, side: THREE.DoubleSide });
  for (const [x, yy, r, is] of [[...t.dug, 'say'], ...t.yan]) {
    const say = is === 'say', w = say ? .011 : .0095, R = r + .007, agiz = tip === 'gece' ? ZC : Math.max(...yay4(8, u => onYuz(tip, x + Math.cos(u * T) * (R + w), yy + Math.sin(u * T) * (R + w)))), d = ag(tip === 'gece' ? LASTIK : KUBBE, tusYap(), o), cik = (say ? .036 : .02) + (tip === 'gece' ? .006 : 0);
    d.scale.setScalar(r); d.userData = { z: agiz + cik, yol: say ? .05 : .026, v: 0, p: 0, r }; d.position.set(x, yy, d.userData.z); S.dugme[is] = d; // omuz ağzın üstünde durur, basınca altına iner
    ag(BILEZIK(R, w), S.bil, o).position.set(x, yy, agiz); ag(YUVA(R + .004, .14), kara, o, false).position.set(x, yy, agiz); }
  if (tip === 'usta') { const m = new THREE.MeshStandardMaterial({ metalness: .9, roughness: .3 }), n = S.nokta = new THREE.InstancedMesh(new THREE.SphereGeometry(.0088, 14, 10), m, 33), q = new THREE.Matrix4(), [x, yy] = t.dug; m.envMap = tesSah.environment; for (let i = 0; i < 33; i++) { const a = Math.PI / 2 - i / 33 * T; q.makeTranslation(x + Math.cos(a) * .158, yy + Math.sin(a) * .158, onYuz(tip, x + Math.cos(a) * .158, yy + Math.sin(a) * .158) + .003); n.setMatrixAt(i, q); n.setColorAt(i, C('#111')); } n.frustumCulled = false; o.add(n); S.yanan = new Float32Array(33); }
  return OT[tip] = S;
}
const onYuz = (tip, x, y) => { const k = kis(Math.hypot(x, y) / DIS(Math.atan2(x, y)), 0, .999); return onZ(tip, x, y, k, ZT * (1 - k ** 2.5) ** (1 / 2.5)); };
let kayis = null, kayisS = null, kayisD = null;

/* ---------- hareket ---------- */
/* x, y, z ötelenme; a: x, y, z ekseninde eğim. Yaylar az söner, plastik gövde silikon üstünde sallanır */
export const H = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, ax: 0, ay: 0, az: 0, wx: 0, wy: 0, wz: 0, basili: null, tut: null, ger: 0, isik: 0, isikH: 0, hal: null, D: null, olc: { w: 1, h: 1 } };
const YS = (H, x, v, h, k, c, dt) => { H[v] += ((h - H[x]) * k - H[v] * c) * dt; H[x] += H[v] * dt; };
export function bas(ad) { H.basili = ad; const d = tipNe && OT[tipNe]?.dugme[ad]; if (d) d.userData.en = performance.now() + 85; }
export const birak = () => { H.basili = null; };
/* parmak: { x, y } başlangıcın gövdedeki yeri, { dx, dy } çekiş, sahne biriminde */
export const tut = o => { H.tut = o; };
let tipNe = null;
const kq = new THREE.Quaternion(), ke = new THREE.Euler();

/* Düşme: gövde, çevresine dizilmiş uç noktalarıyla yere ve kenarlara çarpan katı bir cisimdir */
const UC = (() => { const l = []; for (let i = 0; i < 16; i++) { const a = i / 16 * T, r = DIS(a) * .97; for (const z of [.1, -.09]) l.push(V3(Math.sin(a) * r, Math.cos(a) * r, z)); } l.push(V3(0, .24, .16), V3(0, -.27, .2), V3(.2, .2, -.13), V3(-.2, -.2, -.13), V3(.2, -.2, -.13), V3(-.2, .2, -.13)); return l; })();
const G = 11, EY = V3(.11, .09, .17); // eylemsizlik, birim kütle için: x, y, z
export function dusur(yon) {
  if (H.hal) return; govde.updateMatrixWorld(); H.D = { y: govde.position.clone(), k: govde.quaternion.clone(), v: V3(H.vx * .4 + yon * 1.9, 1.5, .5), w: V3(-2.4, yon * 2.2, -yon * 5.4), t: 0, uyku: 0, el: null }; H.hal = 'dus'; H.tut = null; H.basili = null; H.ger = 0;
}
export const kaldir = () => { if (H.hal !== 'dus' || H.D.t < .5) return false; H.D.iy = H.D.y.clone(); H.D.ik = H.D.k.clone(); H.D.t = 0; H.hal = 'tak'; return true; };
export const parmak = p => { if (H.D) { H.D.el = p; if (p) H.D.uyku = 0; } };
const r = V3(), vv = V3(), n = V3(), j = V3(), tq = V3(), iq = new THREE.Quaternion(), dq = new THREE.Quaternion();
const eyle = v => { iq.copy(H.D.k).invert(); v.applyQuaternion(iq); v.set(v.x / EY.x, v.y / EY.y, v.z / EY.z); return v.applyQuaternion(H.D.k); };
function dusAdim(dt, vur) {
  const D = H.D, { w, h } = H.olc, YUZEY = [[0, 1, 0, -h / 2 + .1, .36], [1, 0, 0, -w / 2 + .06, .42], [-1, 0, 0, -w / 2 + .06, .42], [0, 0, 1, -.42, .25], [0, 0, -1, -.75, .25]]; D.v.y -= G * dt; D.v.z -= 1.6 * dt;
  if (D.el) { const x = D.y.x - D.el.x, y = D.y.y - D.el.y, l = Math.hypot(x, y) || .01, m = .5; if (l < m) { const f = (m - l) * 90 * dt; D.v.x += x / l * f; D.v.y += Math.max(0, y / l) * f + f * .35; D.w.z += (D.el.vx || 0) * -.6 * dt * 60 * .02; } }
  D.y.addScaledVector(D.v, dt); const wl = D.w.length(); if (wl > 1e-5) { dq.setFromAxisAngle(n.copy(D.w).divideScalar(wl), wl * dt); D.k.premultiply(dq).normalize(); }
  let deg = false;
  for (const [a, b, c, s, e] of YUZEY) { let en = 0; for (const u of UC) { r.copy(u).applyQuaternion(D.k); const d = (r.x + D.y.x) * a + (r.y + D.y.y) * b + (r.z + D.y.z) * c - s; if (d >= 0) continue; en = Math.max(en, -d); deg = true; vv.copy(D.w).cross(r).add(D.v); const vn = vv.x * a + vv.y * b + vv.z * c; if (vn >= 0) continue;
      n.set(a, b, c); tq.copy(r).cross(n); const et = eyle(j.copy(tq)).cross(r).dot(n), J = -vn * (1 + (vn < -.7 ? e : 0)) / (1 + et); if (vn < -.9) vur(-vn); D.v.addScaledVector(n, J); D.w.add(eyle(tq.copy(r).cross(j.copy(n).multiplyScalar(J))));
      // sürtünme
      vv.copy(D.w).cross(r).add(D.v); vv.addScaledVector(n, -vv.dot(n)); const vt = vv.length(); if (vt > 1e-4) { vv.divideScalar(vt); tq.copy(r).cross(vv); const e2 = eyle(j.copy(tq)).cross(r).dot(vv), Jt = -Math.min(vt / (1 + e2), J * .45); D.v.addScaledVector(vv, Jt); D.w.add(eyle(tq.copy(r).cross(j.copy(vv).multiplyScalar(Jt)))); } } D.y.x += a * en * .6; D.y.y += b * en * .6; D.y.z += c * en * .6; }
  const s = Math.exp(-dt * (deg ? 2.2 + D.t * .6 : .15)); D.w.multiplyScalar(s); D.v.multiplyScalar(deg ? Math.exp(-dt * .9) : 1); D.t += dt;
  D.uyku = deg && D.v.length() < .14 && D.w.length() < .3 && !D.el ? D.uyku + dt : 0;
}
/* Bir kare. Hareket sürüyorsa true. olay: vur(h), oturdu() */
export function ilerle(sn, { vur, oturdu }) {
  const S = OT[tipNe]; if (!S) return false; const simdi = performance.now(), dug = TIP[tipNe].dug, yan = TIP[tipNe].yan; let k = Math.min(.05, sn), en = 0;
  while (k > 0) {
    const dt = Math.min(.002, k); k -= dt; let tx = 0, ty = 0, fz = 0;
    for (const [ad, d] of Object.entries(S.dugme)) { const u = d.userData, b = H.basili === ad || simdi < (u.en || 0); u.v += ((b ? 1 : 0) - u.p) * (b ? 5200 : 2900) * dt; u.v *= Math.exp(-dt * (b ? 105 : 46)); u.p += u.v * dt; if (u.p > 1) { u.p = 1; u.v *= -.18; } if (u.p < -.05) { u.p = -.05; u.v *= -.3; } if (Math.abs(u.p) + Math.abs(u.v) * .01 > .002) en = 1; if (b) { const [x, y] = ad === 'say' ? dug : yan.find(q => q[3] === ad), g = ad === 'say' ? 1 : .55; tx += -y * .30 * g; ty += x * .42 * g; fz += -.035 * g; } }
    if (!H.hal) {
      const p = H.tut; let hx = 0, hy = 0, hz = fz, ax = tx, ay = ty, az = 0;
      if (p) { const ll = 1 + H.ger * .2; hx = Math.tanh(p.dx * 1.15 / .42) * .42 * ll; hy = Math.tanh(p.dy / .3) * .2; ax += kis(-p.dy * .75, -.5, .5); ay += kis(p.dx * .95, -.62, .62); az += kis(-p.dx * p.y * .9 + p.dy * p.x * .9, -.5, .5) - kis(p.dx, -1, 1) * .12; H.ger = kis((Math.abs(p.dx) - .3) / .27, 0, 1.1); } else H.ger *= Math.exp(-dt * 30);
      YS(H, 'x', 'vx', hx, p ? 520 : 420, p ? 34 : 9, dt); YS(H, 'y', 'vy', hy, p ? 520 : 480, p ? 34 : 11, dt); YS(H, 'z', 'vz', hz, 700, 17, dt); YS(H, 'ax', 'wx', ax, p ? 420 : 330, p ? 26 : 9, dt); YS(H, 'ay', 'wy', ay, p ? 420 : 260, p ? 26 : 7, dt); YS(H, 'az', 'wz', az, p ? 420 : 240, p ? 26 : 8, dt);
    } else if (H.hal === 'dus') { if (H.D.uyku < .35) dusAdim(dt, vur); }
    /* tel: gerili şerit, ortasını gövde taşır; bırakılınca dalga uçlara yürür */
    const yk = Math.sin(H.az), bagli = H.hal !== 'dus' && (H.hal !== 'tak' || H.D.t > .42); for (let i = 1; i < TN - 1; i++) { const y = -UZ + i / (TN - 1) * 2 * UZ; if (bagli && Math.abs(y) < .47) { TEL.x[i] = H.x - y * yk; TEL.z[i] = H.z + y * Math.sin(H.ax) * .8; TEL.vx[i] = H.vx; TEL.vz[i] = H.vz; continue; } for (const [q, v] of [[TEL.x, TEL.vx], [TEL.z, TEL.vz]]) v[i] += ((q[i - 1] + q[i + 1] - 2 * q[i]) * 7000 - q[i] * 60 - v[i] * 5) * dt; } for (let i = 1; i < TN - 1; i++) { if (bagli && Math.abs(-UZ + i / (TN - 1) * 2 * UZ) < .47) continue; TEL.x[i] += TEL.vx[i] * dt; TEL.z[i] += TEL.vz[i] * dt; }
  }
  for (let i = 0; i < 38; i++) { const f = hedef[i] - E.p.value[i]; if (Math.abs(f) > .004) { E.p.value[i] += f * (1 - Math.exp(-sn / (f > 0 ? .022 : .05))); en = 1; } else E.p.value[i] = hedef[i]; }
  const fi = H.isikH - H.isik; if (Math.abs(fi) > .003) { H.isik += fi * (1 - Math.exp(-sn / .06)); en = 1; } else H.isik = H.isikH;
  if (S.nokta) { let d = false; for (let i = 0; i < 33; i++) { const f = (i < noktaN ? 1 : 0) - S.yanan[i]; if (Math.abs(f) > .01) { S.yanan[i] += f * (1 - Math.exp(-sn / .07)); d = true; } } if (d || S.noktaTaze) { for (let i = 0; i < 33; i++) S.nokta.setColorAt(i, renkA.copy(sonukN).lerp(yananN, S.yanan[i])); S.nokta.instanceColor.needsUpdate = true; S.noktaTaze = false; en = 1; } }
  if (H.hal === 'tak') { const D = H.D; D.t += sn; if (D.t >= .55) { H.hal = null; H.D = null; Object.assign(H, { x: 0, y: 0, z: .03, vx: 0, vy: 0, vz: -2.2, ax: 0, ay: 0, az: 0, wx: 2.6, wy: 0, wz: 0 }); oturdu(); } return true; }
  if (H.hal === 'dus') return H.D.uyku < .35 || !!en;
  let te = 0; for (let i = 0; i < TN; i++) te = Math.max(te, Math.abs(TEL.vx[i]), Math.abs(TEL.vz[i]));
  return !!(en || H.tut || H.basili || te > .012 || Math.abs(H.vx) + Math.abs(H.vy) + Math.abs(H.vz) + Math.abs(H.wx) + Math.abs(H.wy) + Math.abs(H.wz) > .012);
}
let noktaN = 0; const renkA = C('#000'), sonukN = C('#2a2018'), yananN = C('#ffd98a'); export const noktalar = k => { noktaN = k; };

/* ---------- çizim ---------- */
/* Piksel → sahne: alanın yüksekliğine sığan görüş. en, boy: gövdenin çevresinde bırakılan yer */
const GEN = 1.36, YUKS = 1.98; let orta = -.05;
export const olcek = (w, h) => Math.max(GEN / (w / h), YUKS) / h;
export function yerinde(px, py, w, h) { const o = olcek(w, h), x = (px - w / 2) * o, y = (h / 2 - py) * o + orta, t = TIP[tipNe]; if (!t) return { x, y, ad: null }; for (const [a, b, q, ad] of [[...t.dug, 'say'], ...t.yan]) if (Math.hypot(x - a * Math.cos(t.yaw) - .15 * Math.sin(t.yaw), y - b) < (ad === 'say' ? q * 1.55 : q * 1.75)) return { x, y, ad }; return { x, y, ad: null }; }
function hazirla(tip, renk) {
  for (const [k, s] of Object.entries(OT)) s.o.visible = k === tip; const S = kur(tip), usT = tip === 'usta'; S.o.visible = true; kayisS ??= kayisM(false); if (!kayis) { kayis = ag(KAYIS, kayisS, sah, false); kayis.position.z = -.165; } if (usT) kayisD ??= kayisM(true); kayis.material = usT ? kayisD : kayisS; kayis.receiveShadow = true;
  if (usT) { U.MD.value.set(MODEL[renk].m); S.g.material = usta(renk); if (S.renk !== renk) { const m = MODEL[renk]; S.maden.color.set(m.m); S.taban = C(m.m); S.bil.color.set(m.m); yananN.set(m.m).lerp(C('#ffe9a8'), .12).multiplyScalar(1.7); S.noktaTaze = true; malzeme(renk); kayisD.color.set({ tas: '#7a4a26', oltu: '#3a0f14', kehribar: '#5b3216', akik: '#1d4a46', zeytin: '#5a3a1e', katalin: '#6d1218' }[renk]); } } else { S.plastik.color.set(ZIK[tip].tema[renk][1]); S.taban = C(tip === 'gece' ? ZIK[tip].tema[renk][1] : '#e9ecef'); } S.renk = renk;
  for (const m of [S.maden, S.bil, S.nokta?.material, ...Object.values(S.dugme).map(d => d.material)]) if (m?.envMap) m.envMap = tesSah.environment; E.oran.value = S.oran; E.isik.value = H.isik; return S;
}
function cek(c, w, h, k) { const W = Math.round(w * k), Y = Math.round(h * k), e = ren.domElement; if (e.width !== W || e.height !== Y) ren.setSize(W, Y, false); ren.render(sah, kam); if (c.width !== W || c.height !== Y) { c.width = W; c.height = Y; } const x = c.getContext('2d'); x.clearRect(0, 0, W, Y); x.drawImage(e, 0, 0); }
export function ciz(c, tip, renk, ust = 3) {
  const w = c.clientWidth, h = c.clientHeight; if (!ren || !w || !h) return; tipNe = tip; const S = hazirla(tip, renk), o = olcek(w, h) * h, a = w / h, uz = o / 2 / Math.tan(Math.PI / 18), t = TIP[tip]; H.olc = { w: o * a, h: o }; kam.aspect = a; kam.position.set(0, orta, uz); kam.lookAt(0, orta, 0); kam.updateProjectionMatrix();
  for (const { position, userData: u, material: m } of Object.values(S.dugme)) { const p = kis(u.p); position.z = u.z - u.yol * u.p; m.color.copy(S.taban).multiplyScalar(1 - .16 * p); m.userData.cok.value = p; if (tip !== 'gece') m.envMapIntensity = 1.15 * (1 - .14 * p); } // yuvaya inen düğmeye daha az ışık düşer
 
  if (!H.hal) { govde.position.set(H.x, H.y, H.z); govde.quaternion.setFromEuler(ke.set(H.ax, H.ay + t.yaw, H.az, 'YXZ')); } else { const D = H.D; if (H.hal === 'dus') { govde.position.copy(D.y); govde.position.y += orta; govde.quaternion.copy(D.k); } else { const u = kis(D.t / .5), e = u < .5 ? 4 * u ** 3 : 1 - (2 - 2 * u) ** 3 / 2; govde.position.copy(D.iy); govde.position.y += orta; govde.position.lerp(vv.set(0, 0, .03), e); govde.position.z += Math.sin(u * Math.PI) * .5; kq.setFromEuler(ke.set(0, t.yaw, 0, 'YXZ')); govde.quaternion.copy(D.ik).slerp(kq, e); } }
  for (let i = 0; i < TN; i++) { const y = -UZ + i / (TN - 1) * 2 * UZ; tel.value[i].set(TEL.x[i], y + H.y * Math.max(0, 1 - Math.abs(y) / UZ), TEL.z[i]); }
  const g = 1 - .6 * H.isik; gunes.intensity = 2.6 * g; dolgu.intensity = .7 * g; sah.environmentIntensity = .42 * (1 - .5 * H.isik); kayis.visible = true;
  sah.environment = tesSah.environment; cek(c, w, h, Math.min(ust, Math.max(2, devicePixelRatio || 1)));
}
/* Takılmasın diye önden, parça parça kurar: ağ en çok 6 ms'lik dilimlerle örülür, gölgelendiriciler arka planda derlenir */
let sira = Promise.resolve(); const sicak = new Set(), nefes = () => new Promise(r => setTimeout(r, 4));
export function isit(tip, renk) {
  const a = tip === 'usta' ? tip + renk : tip; if (!ren || sicak.has(a)) return Promise.resolve();
  return sira = sira.then(async () => {
    if (sicak.has(a)) return; if (!AG[tip]) { const o = govdeOr(tip); let q, t = performance.now(); while (!(q = o.next()).done) if (performance.now() - t > 6) { await nefes(); t = performance.now(); } AG[tip] ??= q.value; await nefes(); }
    kur(tip); await nefes(); hazirla(tip, renk); sah.environment = tesSah.environment; try { await ren.compileAsync(sah, kam); } catch {} await nefes();
    // ilk karenin yükü (gölge, doku, ekran kartının hazırlığı) görünmeyen küçük bir karede biter
    const w = ren.domElement.width, h = ren.domElement.height; hazirla(tip, renk); sah.environment = tesSah.environment; kayis.visible = true; ren.setViewport(0, 0, 48, 48); ren.render(sah, kam); ren.setViewport(0, 0, w, h); sicak.add(a);
  });
}
/* Açık zeminde silikon koyulaşır, yoksa kaybolur */
export const zemin = acik => { kayisS ??= kayisM(false); kayisS.color.set(acik ? '#8d97a3' : '#eef4f8'); kayisS.opacity = acik ? .5 : .3; };
/* Üstteki küçük örnek: yalnız gövde */
export function ornek(c, tip, renk) { const w = c.clientWidth, h = c.clientHeight; if (!ren || !w || !h) return; const es = tipNe, S = hazirla(tip, renk); for (const { material: m } of Object.values(S.dugme)) { m.color.copy(S.taban); m.userData.cok.value = 0; } if (kayis) kayis.visible = false; sah.environment = tesSah.environment; sah.environmentIntensity = .42; gunes.intensity = 2.6; dolgu.intensity = .7; E.isik.value = 0; kam.aspect = w / h; const uz = 1.34 / 2 / Math.tan(Math.PI / 18); kam.position.set(0, 0, uz); kam.lookAt(0, 0, 0); kam.updateProjectionMatrix(); govde.position.set(0, 0, 0); govde.quaternion.setFromEuler(ke.set(-.08, -.22, -.1)); cek(c, w, h, 3); tipNe = es; }
