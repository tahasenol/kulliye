// Boğaz: Ortaköy temasının ufku (köprü, iki yaka, saray, hisar, Kız Kulesi) ve yapının oturduğu rıhtım. Ufku manzara.js çizer, resim dosyası kullanılmaz.
import * as THREE from 'three';
import { KAR_G } from './kar.js';
/* Her vakit: [uzak sırt, yakın sırt, ufuktaki su, öndeki su, sudaki ışık, köprü, kıyı ışıkları 0-1] */
export const KOYU = { sabah: ['#6d6480', '#353a54', '#8f7480', '#152a40', '#ffd0b4', '#454d6b', .45], gunduz: ['#587b97', '#33586d', '#5b8ea9', '#123a53', '#e2f2fb', '#a9c0d0', 0], ikindi: ['#6f7a90', '#3d4c63', '#a08f80', '#17324b', '#ffe0a4', '#a9adb6', 0], aksam: ['#5d4766', '#2b2a48', '#a4695f', '#18233c', '#ffbe85', '#39355a', .75], gece: ['#1f2d50', '#111d39', '#2a3f6d', '#0b182e', '#cfd9ff', '#3a4b78', 1] };
export const ACIK = { sabah: ['#c3b9cc', '#9a9fbb', '#edc9c0', '#9fbfd2', '#fff4ea', '#7f86a3', .1], gunduz: ['#b3cbdb', '#86a9bc', '#c4dde9', '#7fb0c6', '#ffffff', '#6f8ea3', 0], ikindi: ['#cdc6bd', '#a3a9a6', '#ecdcbc', '#94b7c2', '#fffaea', '#8b9296', 0], aksam: ['#c7a3b1', '#93809f', '#f2bd9c', '#8fa3bf', '#ffe8d2', '#75698c', .3], gece: ['#8794bd', '#6573a3', '#a9b5da', '#6f86b4', '#f4f6ff', '#56659a', .85] };
/* Çevre 6.4 sahne eni; yapı bir tur dönünce kıyı da bir tur geçer. Köprü iki yakada tepelere bağlanır, arkadaki yarıda Boğaz sürer */
export const BOGAZ = { on: `
// köprünün bir yüzü: ayak, halatlar, askılar; b kıyı boyunca, y sudan yükseklik
// yakın sırtın yüksekliği: köprülerin bağlandığı tepeler yüksek, ikinci köprünün altı alçak
float yakinS(float b){float f=b/TUR*6.2831853;return max(.010,.036+.014*sin(f*2.+4.)+.012*sin(f*6.+1.4)+.005*sin(f*15.)+.125*exp(-pow((b-1.02)/.21,2.))+.160*exp(-pow((b+1.82)/.26,2.))+.055*exp(-pow((b-1.80)/.12,2.))+.080*exp(-pow((b-2.90)/.17,2.))-.034*exp(-pow((b-2.34)/.30,4.)));}
const float T1=.335,T2=-1.02;
float tabla(float b){return .112-.024*b;}
float tepe(float b){return .315-.045*b;}
float halat(float b){float u=(b-T2)/(T1-T2);if(b>T1)return mix(tepe(T1),tabla(T1+.33),(b-T1)/.33);if(b<T2)return mix(tepe(T2),tabla(T2-.4),(T2-b)/.4);return mix(tepe(T2),tepe(T1),u)-4.*u*(1.-u)*((tepe(T1)+tepe(T2))*.5-tabla(mix(T2,T1,.5))-.016);}
float yuz(vec2 p,float px,out float isik){float a=0.,y=halat(p.x),e=.0011;isik=0.;float ic=step(T2-.4,p.x)*step(p.x,T1+.33);
 float eg=length(vec2(1.,(halat(p.x+.002)-y)/.002));a=max(a,ic*cz((p.y-y)/eg,.0032,px));
 float g=.0215,q=abs(fract(p.x/g)-.5)*g;float arada=step(tabla(p.x),p.y)*step(p.y,y)*step(T2,p.x)*step(p.x,T1);a=max(a,arada*.75*cz(q-g*.5+0.,.0011,px));
 for(int i=0;i<2;i++){float T=i==0?T1:T2,k=i==0?.0066:.0088;a=max(a,kt(p,vec2(T,tepe(T)*.5),vec2(k*(1.12-.24*p.y/tepe(T)),tepe(T)*.5+.004),px));}
 vec2 n=vec2((fract(p.x/g)-.5)*g,(p.y-y));isik=ic*exp(-dot(n,n)/(2.*.0019*.0019+px*px*.6));return a;}
`, ufuk: `float pr=n2(vec2(b*95.,1.))*.5+n2(vec2(b*210.,7.))*.3,ark=smoothstep(1.2,1.9,abs(b+.1));
 float s0=.045+.075*ark+.018*sin(f*4.+1.)+.010*sin(f*9.)+pr*.004;
 float s1=.092+.026*sin(f*3.+2.2)+.016*sin(f*7.+.6)+.006*sin(f*16.+1.)-.045*exp(-pow((b-2.36)/.34,2.))+pr*.0045;
 float s2=yakinS(b)+pr*.009;
 vec3 u=uzak*(1.+.045*yamac(vec2(b,y),34.)),z=yakin,kr=mix(vec3(.62,.68,.78)*(.55+.45*acik),vec3(.9,.94,.98),acik);
 koy(c,mix(uzak,su1,.42),alti(y,s0,px)*ark);
 // uzak sırt: Çamlıca kulesi, camiler
 float ku=cz(b+.52,.0042*(1.-smoothstep(.0,.3,y)*.75),px)*step(y,s1+.088)+kt(vec2(b,y),vec2(-.52,s1+.052),vec2(.0055,.0085),px);
 float cm=camii(vec2(b-.62,y-s1+.008)/.10,px/.10);cm=max(cm,camii(vec2(b+2.95,y-s1+.012)/.19,px/.19));
 u=mix(u,kr,kar*.42*smoothstep(.25,.75,n2(vec2(b*30.,y*70.))));koy(c,u,max(max(ku,cm),alti(y,s1,px)));
 // ikinci köprü: uzakta, puslu
 {float i3,s=.42;vec2 q=vec2((b-2.36)/s-.3425,y/s);float k=yuz(q,px/s,i3);float D=tabla(q.x),ic=step(-1.66,q.x)*step(q.x,.98);k=max(k,ic*(1.-smoothstep(-px/s*.5,px/s*.5,abs(q.y-D)-.0060)));vec3 r=mix(kopru,uzak,.42);koy(c,r,k);koy(c,vec3(1.,.86,.78),i3*lamba*.6);koy(c,vec3(1.,.8,.5),lamba*.55*ic*exp(-pow((q.y-D-.006)/.005,2.)));}
 // köprü: asma açıklık, yaklaşım ayakları; yolun iki ucu yakın tepelerin ardına girer
 float i1,i2,k2=yuz(vec2(b-.026,y-.0035),px,i2),k1=yuz(vec2(b,y),px,i1);float d=tabla(b),ic=step(-1.92,b)*step(b,1.16);
 float tb=ic*(1.-smoothstep(-px*.5,px*.5,abs(y-d)-.0046)),kir=0.;for(int i=0;i<2;i++){float T=i==0?T1:T2,h=tepe(T);for(int j=0;j<3;j++){float H=j==0?h-.008:j==1?mix(tabla(T),h,.5):tabla(T)-.016;kir=max(kir,kt(vec2(b,y),vec2(T+.013,H),vec2(.013,j==0?.0062:.0052),px));}}
 float yan=ic*(step(T1+.10,b)+step(b,T2-.10)),g2=.062,a2=(fract(b/g2)-.5)*g2;float ay=yan*step(y,d)*max(cz(a2,.0052,px),cz(a2-.011,.0040,px));
 vec3 kk=mix(kopru,uzak,.12);koy(c,mix(kk,uzak,.35),max(k2,ay*.9));koy(c,kk,max(max(k1,kir),tb));koy(c,mix(kk,yakin,.6),ic*(1.-smoothstep(-px*.5,px*.5,abs(y-d+.0042)-.0014)));
 float isi=max(i1,i2*.7)*lamba;koy(c,mix(vec3(1.,.55,.5),vec3(1.,.86,.78),i1*i1),isi*.95);koy(c,vec3(1.,.8,.5),lamba*.8*ic*exp(-pow((y-d-.004)/.0024,2.))*smoothstep(.42,.5,abs(fract(b/.0145)-.5)));
 // yakın sırt: korular, yalılar
 float ya=alti(y,s2,px),hc=floor(b*62.),hb=.010+.011*h2(vec2(hc,3.)),sr=smoothstep(.27,.23,abs(b+2.55)),yl=(1.-sr)*step(.25,h2(vec2(hc,9.)))*kt(vec2(fract(b*62.)-.5,y),vec2(0.,hb*.5),vec2(.44,hb*.5),px*20.)*step(y,hb+px);
 z=mix(z,uzak,.22*smoothstep(s2*.2,s2,y)+.16*n2(vec2(b*46.,y*90.)));z*=1.+.10*yamac(vec2(b+3.,y),32.)+.16*(n2(vec2(b*170.,y*190.))-.5);z=mix(z,vec3(.62,.38,.52)*(.5+.5*acik),.26*(1.-kar)*(1.-lamba*.85)*smoothstep(.62,.80,n2(vec2(b*34.,y*60.+4.))));
 z=mix(z,kr,kar*.5*smoothstep(.35,.8,n2(vec2(b*44.,y*110.))));koy(c,z,ya);koy(c,mix(z,mix(uzak,kr,.35+.3*h2(vec2(hc,5.))),.42),yl*.85);
 vec3 ts=mix(mix(kopru,uzak,.30),pirilti,.12-.06*lamba+.5*acik);
 // hisar: tepeyi saran surlar, üç büyük kule
 {float e=.0035*step(.5,fract(b*150.)),i=step(2.735,b)*step(b,3.075),a=i*step(s2-.006,y)*step(y,s2+.007+e);a=max(a,i*step(.004,y)*step(y,.017+e));a=max(a,step(y,s2)*step(0.,y)*max(cz(b-2.74+.10*(s2-y),.0085,px),cz(b-3.07-.10*(s2-y),.0085,px)));
  for(int j=0;j<3;j++){float X=j==0?2.765:j==1?2.905:3.035,Y=j==1?.004:yakinS(X)-.022,w=j==1?.0155:.0175,h=j==1?.046:.058;vec2 q=vec2(b-X,y-Y);float k=kt(q,vec2(0.,h*.5),vec2(w,h*.5),px);k=max(k,kt(q,vec2(0.,h-.002),vec2(w*1.12,.003),px));k=max(k,step(h,q.y)*step(q.y,h+.0045)*step(abs(q.x),w*1.1)*step(.45,fract(q.x*170.)));koy(c,mix(ts,z,.42)*mix(1.08,.74,smoothstep(-w,w,q.x)),k);}
  koy(c,mix(ts,z,.52)*(.93+.12*n2(vec2(b*260.,y*300.))),a);}
 // saray: uzun cephe, orta köşk, sıra pencereler
 {vec2 q=vec2(b+2.55,y);float a=kt(q,vec2(0.,.0145),vec2(.225,.0145),px);a=max(a,kt(q,vec2(0.,.020),vec2(.052,.020),px));for(int j=0;j<2;j++)a=max(a,kt(q,vec2(j==0?-.205:.205,.0175),vec2(.026,.0175),px));koy(c,ts*(.94+.08*step(.028,y)),a);koy(c,ts*.72,a*max(cz(y-.0292,.0016,px),cz(y-.0150,.0010,px)));
  vec2 G=vec2(.0092,.0135),h=floor(q/G),o=(fract(q/G)-.5)*G;koy(c,mix(mix(uzak,yakin,.6),vec3(1.,.80,.48),lamba),a*step(q.y,.0275)*kt(o,vec2(0.),vec2(.0019,.0038),px)*.9);koy(c,mix(ts,vec3(1.,.8,.5),.4),lamba*.35*a*exp(-y*60.));}
 // Kız Kulesi
 {vec2 q=vec2(b-1.52,y);float a=max(kt(q,vec2(0.,.0035),vec2(.036,.0035),px),kt(q,vec2(.006,.012),vec2(.021,.009),px));float k=kt(q,vec2(-.004,.032),vec2(.0088,.032),px);k=max(k,kt(q,vec2(-.004,.0615),vec2(.0116,.0022),px));k=max(k,step(.064,y)*kt(q,vec2(-.004,.070),vec2(.0066,.007),px));koy(c,ts*.80,a);koy(c,mix(ts,uzak,.5)*.7,step(.021,y)*cz(q.x-.006,.054*max(0.,1.-(y-.021)/.009),px)*step(y,.030));koy(c,ts*mix(1.06,.80,smoothstep(-.013,.005,q.x)),k);koy(c,mix(uzak,yakin,.7),step(.077,y)*cz(q.x+.004,.017*max(0.,1.-(y-.077)/.016),px));koy(c,ts,cz(q.x+.004,.0012,px)*step(.09,y)*step(y,.106));koy(c,vec3(1.,.82,.5),lamba*.9*kt(q,vec2(-.004,.070),vec2(.0046,.0034),px));}
 if(lamba>.01){vec2 G=vec2(.0098,.0078),h=floor(vec2(b,y)/G),o=(fract(vec2(b,y)/G)-.5-.5*(vec2(h2(h+3.),h2(h+8.))-.5))*G;float s=max(s1,s2),v=step(.62+.3*smoothstep(0.,s,y),h2(h))*step(y,s-.004)*(1.-sr*step(y,.045));float r=.00125+px*.45;koy(c,mix(vec3(1.,.74,.42),vec3(1.,.93,.8),h2(h+1.)),lamba*v*exp(-dot(o,o)/(r*r))*(.2+.6*pow(h2(h+5.),2.)));}
 c.rgb=mix(c.rgb,su1,(.34-.2*lamba)*exp(-max(y,0.)*26.)*(1.-sade));` };
const P3 = l => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(l), 3)); return g; };
export const tamEkran = m => { const x = new THREE.Mesh(P3([-1, -1, 0, 3, -1, 0, -1, 3, 0]), m); x.frustumCulled = false; return x; };
/* ---------- rıhtım: köşeleri kırık taş döşeme, deniz yanında fenerler ---------- */
const RU = { kar: KAR_G, gece: { value: 0 }, olc: { value: 1 } }, tasM = new THREE.MeshStandardMaterial({ roughness: .92 }); tasM.onBeforeCompile = s => { Object.assign(s.uniforms, RU); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float tur;varying float vT;varying vec3 vP,vM;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvT=tur;vP=position;vM=normal;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying float vT;varying vec3 vP,vM;uniform float kar,gece,olc;float r1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float r2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(r1(i),r1(i+vec2(1,0)),f.x),mix(r1(i+vec2(0,1)),r1(i+vec2(1,1)),f.x),f.y);}
vec3 rihtim(vec3 c){if(vT>1.5)return vec3(.95,.9,.8);if(vT>.5)return vec3(.05,.06,.07);vec2 p=vM.y>.5?vP.xz:vec2(vP.x+vP.z,vP.y*1.);p/=olc;vec2 b=vM.y>.5?vec2(1.7,1.15):vec2(1.9,.52);float s=floor(p.y/b.y);p.x+=mod(s,2.)*b.x*.5;vec2 h=vec2(floor(p.x/b.x),s),e=b*.5-abs(fract(p/b)-.5)*b;float k=min(b.x*.5-abs(fract(p.x/b.x)-.5)*b.x,b.y*.5-abs(fract(p.y/b.y)-.5)*b.y),w=fwidth(k)+1e-4;
 c*=.86+.2*r1(h)+.12*(r2(p*3.)-.5);c*=mix(.66,1.,smoothstep(0.,.035+w,k));if(vM.y<.5)c*=.62+.3*smoothstep(-1.1,0.,vP.y/olc);
 if(vM.y>.5&&kar>0.){float n=r2(p*.55)*.55+r2(p*1.7+7.)*.3+r2(p*6.)*.15;c=mix(c,vec3(.68,.74,.83)*(.88+.24*r2(p*.35)),smoothstep(1.02-kar*.92,1.3-kar*.92,n+.28*kar)*.93);}return c;}`).replace('#include <color_fragment>', 'diffuseColor.rgb=rihtim(diffuseColor.rgb);').replace('#include <opaque_fragment>', 'if(vT>1.5)outgoingLight=mix(outgoingLight,vec3(1.,.83,.52),gece);\n#include <opaque_fragment>'); };
export const rihtim = new THREE.Mesh(new THREE.BufferGeometry(), tasM); rihtim.castShadow = rihtim.receiveShadow = true; const kayit = new Map();
export const suBoyu = R => Math.max(.28, R * .078);
/* Yapının çevresinde kalan döşeme: denize bakan iki yanda geniş, arkada dar */
export function alan(k) { const R = Math.hypot(k.max.x - k.min.x, k.max.z - k.min.z) / 2; return { x0: k.min.x - R * .07, x1: k.max.x + R * .13, z0: k.min.z - R * .07, z1: k.max.z + R * .14, kk: R * .15, R }; }
export function rihtimKur(ad, k, renk, gece) {
  tasM.color.set(renk); RU.gece.value = gece; const a = alan(k), q = suBoyu(a.R); RU.olc.value = a.R / 14; if (kayit.has(ad)) { rihtim.geometry = kayit.get(ad); return q; }
  const { x0, x1, z0, z1, kk } = a, U0 = -.02, l = [[x0, z0 + kk * .5], [x0 + kk * .5, z0], [x1 - kk, z0], [x1, z0 + kk], [x1, z1 - kk], [x1 - kk, z1], [x0 + kk * .5, z1], [x0, z1 - kk * .5]], p = [], n = [], t = [], uc = (A, N, T = 0) => { for (const v of A) { p.push(...v); n.push(...N); t.push(T); } };
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; l.forEach(([x, z], i) => { const [X, Z] = l[(i + 1) % 8]; uc([[cx, U0, cz], [X, U0, Z], [x, U0, z]], [0, 1, 0]); const L = Math.hypot(X - x, Z - z), y = -q - .4; uc([[x, U0, z], [X, U0, Z], [X, y, Z], [x, U0, z], [X, y, Z], [x, y, z]], [(Z - z) / L, 0, -(X - x) / L].map(v => v * (((Z - z) * ((x + X) / 2 - cx) - (X - x) * ((z + Z) / 2 - cz)) < 0 ? -1 : 1))); });
  const o = a.R / 14, kutu = (x, y, z, w, h, T) => { const X = w / 2, F = [[[1, 0, 0], [[X, 0, -X], [X, 0, X], [X, h, X], [X, h, -X]]], [[-1, 0, 0], [[-X, 0, X], [-X, 0, -X], [-X, h, -X], [-X, h, X]]], [[0, 0, 1], [[X, 0, X], [-X, 0, X], [-X, h, X], [X, h, X]]], [[0, 0, -1], [[-X, 0, -X], [X, 0, -X], [X, h, -X], [-X, h, -X]]], [[0, 1, 0], [[-X, h, X], [X, h, X], [X, h, -X], [-X, h, -X]]]]; for (const [N, v] of F) { const g = v.map(c => [c[0] + x, c[1] + y, c[2] + z]); uc([g[0], g[1], g[2], g[0], g[2], g[3]], N, T); } };
  const m = .4 * o, fener = (x, z) => { kutu(x, 0, z, .2 * o, .16 * o, 1); kutu(x, .1 * o, z, .07 * o, 1.75 * o, 1); kutu(x, 1.85 * o, z, .24 * o, .3 * o, 2); kutu(x, 2.15 * o, z, .3 * o, .05 * o, 1); }; for (let i = 0; i < 4; i++) fener(x0 + kk + (x1 - x0 - kk * 2.2) * (i + .15) / 3.4, z1 - m); for (let i = 1; i < 4; i++) fener(x1 - m, z1 - kk - (z1 - z0 - kk * 2) * (i - .2) / 3.2);
  const g = P3(p); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n), 3)); g.setAttribute('tur', new THREE.BufferAttribute(new Float32Array(t), 1)); kayit.set(ad, g); rihtim.geometry = g; return q;
}
