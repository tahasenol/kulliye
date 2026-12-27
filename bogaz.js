// Boğaz: Ortaköy temasında yapının oturduğu rıhtım, çevresindeki deniz, karşı kıyı ve köprü. Kıyı ile su tek bir tam ekran geçişinde çizilir, resim dosyası kullanılmaz.
import * as THREE from 'three';
import { KAR_G } from './kar.js';
/* Her vakit: [uzak sırt, yakın sırt, ufuktaki su, öndeki su, sudaki ışık, köprü, kıyı ışıkları 0-1] */
const KOYU = { sabah: ['#6d6480', '#353a54', '#8f7480', '#152a40', '#ffd0b4', '#454d6b', .45], gunduz: ['#587b97', '#33586d', '#5b8ea9', '#123a53', '#e2f2fb', '#a9c0d0', 0], ikindi: ['#6f7a90', '#3d4c63', '#a08f80', '#17324b', '#ffe0a4', '#a9adb6', 0], aksam: ['#5d4766', '#2b2a48', '#a4695f', '#18233c', '#ffbe85', '#39355a', .75], gece: ['#1f2d50', '#111d39', '#2a3f6d', '#0b182e', '#cfd9ff', '#3a4b78', 1] };
const ACIK = { sabah: ['#c3b9cc', '#9a9fbb', '#edc9c0', '#9fbfd2', '#fff4ea', '#7f86a3', .1], gunduz: ['#b3cbdb', '#86a9bc', '#c4dde9', '#7fb0c6', '#ffffff', '#6f8ea3', 0], ikindi: ['#cdc6bd', '#a3a9a6', '#ecdcbc', '#94b7c2', '#fffaea', '#8b9296', 0], aksam: ['#c7a3b1', '#93809f', '#f2bd9c', '#8fa3bf', '#ffe8d2', '#75698c', .3], gece: ['#8794bd', '#6573a3', '#a9b5da', '#6f86b4', '#f4f6ff', '#56659a', .85] };
const TUR = 6.4; // manzaranın çevre uzunluğu, sahne eni cinsinden: yapı bir tur dönünce kıyı da bir tur geçer
export const U = { yansi: { value: null }, boy: { value: new THREE.Vector2() }, birim: { value: 1 }, ufuk: { value: .5 }, t: { value: 0 }, kay: { value: 0 }, ters: { value: new THREE.Matrix4() }, su: { value: 0 }, olc: { value: 1 }, kar: { value: 0 }, lamba: { value: 0 }, acik: { value: 0 }, ...Object.fromEntries(['uzak', 'yakin', 'su1', 'su2', 'pirilti', 'kopru'].map(k => [k, { value: new THREE.Color() }])) };
const mat = new THREE.ShaderMaterial({ uniforms: U, transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false, vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `
uniform sampler2D yansi;uniform vec2 boy;uniform float birim,ufuk,t,kay,su,olc,kar,lamba,acik;uniform mat4 ters;uniform vec3 uzak,yakin,su1,su2,pirilti,kopru;
const float TUR=${TUR.toFixed(1)};
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float kutu(vec2 p,vec2 o,vec2 b,float px){vec2 d=abs(p-o)-b;return 1.-smoothstep(-px*.5,px*.5,max(d.x,d.y));}
float cizgi(float d,float w,float px){return clamp((w*.5-abs(d))/px+.5,0.,1.);}
void koy(inout vec4 c,vec3 r,float a){c=vec4(mix(c.rgb,r,a),c.a+(1.-c.a)*a);}
// köprünün bir yüzü: ayak, halatlar, askılar; b kıyı boyunca, y sudan yükseklik
const float T1=.335,T2=-1.02;
float tabla(float b){return .112-.024*b;}
float tepe(float b){return .315-.045*b;}
float halat(float b){float u=(b-T2)/(T1-T2);if(b>T1)return mix(tepe(T1),tabla(T1+.33),(b-T1)/.33);if(b<T2)return mix(tepe(T2),tabla(T2-.4),(T2-b)/.4);return mix(tepe(T2),tepe(T1),u)-4.*u*(1.-u)*((tepe(T1)+tepe(T2))*.5-tabla(mix(T2,T1,.5))-.016);}
float yuz(vec2 p,float px,out float isik){float a=0.,y=halat(p.x),e=.0011;isik=0.;float ic=step(T2-.4,p.x)*step(p.x,T1+.33);
 float eg=length(vec2(1.,(halat(p.x+.002)-y)/.002));a=max(a,ic*cizgi((p.y-y)/eg,.0032,px));
 float g=.0215,q=abs(fract(p.x/g)-.5)*g;float arada=step(tabla(p.x),p.y)*step(p.y,y)*step(T2,p.x)*step(p.x,T1);a=max(a,arada*.75*cizgi(q-g*.5+0.,.0011,px));
 for(int i=0;i<2;i++){float T=i==0?T1:T2,k=i==0?.0066:.0088;a=max(a,kutu(p,vec2(T,tepe(T)*.5),vec2(k*(1.12-.24*p.y/tepe(T)),tepe(T)*.5+.004),px));}
 vec2 n=vec2((fract(p.x/g)-.5)*g,(p.y-y));isik=ic*exp(-dot(n,n)/(2.*.0019*.0019+px*px*.6));return a;}
vec4 manzara(vec2 p,float px,float sade){vec4 c=vec4(0.);float b=mod(p.x+TUR*.5,TUR)-TUR*.5,f=b/TUR*6.2831853,y=p.y;
 float pr=n2(vec2(b*95.,1.))*.5+n2(vec2(b*210.,7.))*.3;
 float s1=.092+.026*sin(f*3.+2.2)+.016*sin(f*7.+.6)+.006*sin(f*16.+1.)+pr*.0045;
 float s2=.036+.014*sin(f*2.+4.)+.012*sin(f*6.+1.4)+.005*sin(f*15.)+.075*exp(-pow((b-T1-.42)/.17,2.))+.07*exp(-pow((b-T2+.52)/.2,2.))+pr*.009;
 vec3 u=uzak,z=yakin,kr=mix(vec3(.62,.68,.78)*(.55+.45*acik),vec3(.9,.94,.98),acik);
 // uzak sırt: kule, cami
 float ku=cizgi(b+.52,.0042*(1.-smoothstep(.0,.3,y)*.75),px)*step(y,s1+.088)+kutu(vec2(b,y),vec2(-.52,s1+.052),vec2(.0055,.0085),px);
 vec2 q=vec2(b-.62,y-s1);float cm=(1.-smoothstep(-px,px,length(q-vec2(0.,.006))-.0125))+kutu(q,vec2(0.,.002),vec2(.02,.007),px);for(int i=0;i<4;i++)cm=max(cm,cizgi(q.x-(float(i)-1.5)*.0165,.0021,px)*step(q.y,.032));
 u=mix(u,kr,kar*.42*smoothstep(.25,.75,n2(vec2(b*30.,y*70.))));koy(c,u,clamp(max(max(ku,cm),(1.-smoothstep(s1-px,s1+px,y))),0.,1.));
 // köprü
 float i1,i2,k2=yuz(vec2(b-.026,y-.0035),px,i2),k1=yuz(vec2(b,y),px,i1);float d=tabla(b),ic=step(T2-.5,b)*step(b,T1+.42);
 float tb=ic*(1.-smoothstep(-px*.5,px*.5,abs(y-d)-.0046)),kir=0.;for(int i=0;i<2;i++){float T=i==0?T1:T2,h=tepe(T);for(int j=0;j<3;j++){float H=j==0?h-.008:j==1?mix(tabla(T),h,.5):tabla(T)-.016;kir=max(kir,kutu(vec2(b,y),vec2(T+.013,H),vec2(.013,j==0?.0062:.0052),px));}}
 float cat=smoothstep(.0,.05,y-(s2-.02));vec3 kk=mix(kopru,uzak,.12);koy(c,mix(kk,uzak,.35),k2);koy(c,kk,max(max(k1,kir),tb));koy(c,mix(kk,yakin,.6),ic*(1.-smoothstep(-px*.5,px*.5,abs(y-d+.0042)-.0014)));
 float isi=max(i1,i2*.7)*lamba;koy(c,mix(vec3(1.,.55,.5),vec3(1.,.86,.78),i1*i1),isi*.95);koy(c,vec3(1.,.8,.5),lamba*.8*ic*exp(-pow((y-d-.004)/.0024,2.))*smoothstep(.42,.5,abs(fract(b/.0145)-.5)));
 // yakın sırt, yalılar
 float ya=1.-smoothstep(s2-px,s2+px,y),hc=floor(b*62.),hb=.010+.011*h2(vec2(hc,3.)),yl=step(.25,h2(vec2(hc,9.)))*kutu(vec2(fract(b*62.)-.5,y),vec2(0.,hb*.5),vec2(.44,hb*.5),px*20.)*step(y,hb+px);
 z=mix(z,uzak,.22*smoothstep(s2*.2,s2,y)+.16*n2(vec2(b*46.,y*90.)));z=mix(z,kr,kar*.5*smoothstep(.35,.8,n2(vec2(b*44.,y*110.))));koy(c,z,ya);koy(c,mix(z,mix(uzak,kr,.35+.3*h2(vec2(hc,5.))),.42),yl*.85);
 if(lamba>.01){vec2 G=vec2(.0098,.0078),h=floor(vec2(b,y)/G),o=(fract(vec2(b,y)/G)-.5-.5*(vec2(h2(h+3.),h2(h+8.))-.5))*G;float s=max(s1,s2),v=step(.62+.3*smoothstep(0.,s,y),h2(h))*step(y,s-.004);float r=.00125+px*.45;koy(c,mix(vec3(1.,.74,.42),vec3(1.,.93,.8),h2(h+1.)),lamba*v*exp(-dot(o,o)/(r*r))*(.2+.6*pow(h2(h+5.),2.)));}
 c.rgb=mix(c.rgb,su1,(.34-.2*lamba)*exp(-max(y,0.)*26.)*(1.-sade));return c;}
void main(){vec2 uv=gl_FragCoord.xy/boy;float px=1./birim,x=(gl_FragCoord.x-boy.x*.5)*px,y=(gl_FragCoord.y-boy.y*ufuk)*px;
 if(y>=0.){vec4 m=manzara(vec2(x-kay,y),px,0.);float a=m.a*(1.-smoothstep(.93,1.,uv.y))*(1.-.62*smoothstep(.40,.12,uv.x)*smoothstep(.07,.13,y));gl_FragColor=vec4(m.rgb*a,a);return;}
 vec4 A=ters*vec4(uv*2.-1.,-1.,1.),B=ters*vec4(uv*2.-1.,1.,1.);vec3 a=A.xyz/A.w,b=B.xyz/B.w;vec3 w3=mix(a,b,clamp((a.y-su)/(a.y-b.y),0.,1.));vec2 w=w3.xz/olc;float D=-y,yk=smoothstep(.0,.5,D);
 float fw=length(fwidth(w)),uz=1.-smoothstep(.05,.9,fw);
 vec2 q1=w*mat2(.8,.6,-.6,.8)*.95+vec2(t*.20,-t*.13),q2=w*mat2(.6,-.8,.8,.6)*2.3+vec2(-t*.30,t*.22),q3=w*5.6+vec2(t*.5,t*.36);
 vec2 n=.42*(vec2(n2(q1),n2(q1+19.))-.5)+.5*(vec2(n2(q2),n2(q2+37.))-.5)+.42*uz*(vec2(n2(q3),n2(q3+53.))-.5);
 float k=smoothstep(0.,.30,D);vec3 c=mix(su1,su2,1.-pow(1.-clamp(D/.78,0.,1.),1.9));
 c*=1.+n.y*mix(.2,.72,k)*(1.-.5*acik);c+=su1*max(0.,n.x+n.y-.16)*.42*k*(1.-.6*acik);
 vec4 m=manzara(vec2(x-kay+n.x*mix(.006,.05,k),D*1.12+n.y*mix(.006,.07,k)),px*2.4,1.);c=mix(c,m.rgb,m.a*(.62-.2*acik)*(1.-smoothstep(.02,.36,D)));
 // yapının ve rıhtımın sudaki hâli
 vec4 r=vec4(0.);vec2 yy=vec2(n.x*.022,n.y*.046)*mix(.6,1.,yk)*birim/boy;for(int i=0;i<3;i++)r+=texture2D(yansi,uv+yy*(.6+.4*float(i))+vec2(0.,(float(i)-1.)*.0035));r/=3.;c=c*(1.-r.a*(.72-.12*acik))+r.rgb*(.66+.02*acik);
 // ışığın sudaki yolu
 float pi=n2(w*3.4+vec2(t*.45,-t*.3))*n2(w*7.1+vec2(-t*.5,t*.62)),yol=exp(-pow((x-.27)/mix(.09,.2,D/.7),2.))+.35*exp(-pow((x+.42)/.12,2.));float gl=smoothstep(.36,.6,pi)*yol*(1.-r.a*.8)*(1.-smoothstep(.45,.95,D));
 float uzp=(1.-uz)*yol*.16;c=mix(c,pirilti,clamp(gl*.72+uzp,0.,1.)*(.85-.25*acik));
 c=mix(c,su1,.5*exp(-D*70.));
 float al=smoothstep(0.,.2,uv.y);gl_FragColor=vec4(c*al,al);}` });
const P3 = l => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(l), 3)); return g; };
export const tamEkran = m => { const x = new THREE.Mesh(P3([-1, -1, 0, 3, -1, 0, -1, 3, 0]), m); x.frustumCulled = false; return x; };
export const kiyi = tamEkran(mat); kiyi.renderOrder = 0;
/* o: { W, Y: tuval, gok, acik, t: suyun saati, yon, kam, su: suyun yüksekliği, R: yapının yarıçapı, ufuk: kıyı çizgisi 0-1, yansi, kar } */
export function kiyiKur({ W, Y, gok, acik, yon, kam, su, R, ufuk, yansi, kar, renk }) {
  const p = renk || (acik ? ACIK : KOYU)[gok]; kiyi.material = mat; ['uzak', 'yakin', 'su1', 'su2', 'pirilti', 'kopru'].forEach((k, i) => U[k].value.set(p[i]).convertLinearToSRGB()); U.lamba.value = p[6]; U.acik.value = +acik; U.kar.value = kar; U.boy.value.set(W, Y); U.birim.value = Math.min(W, Y * 1.15); U.ufuk.value = ufuk; U.kay.value = (yon - .62) / Math.PI / 2 * TUR; U.ters.value.multiplyMatrices(kam.matrixWorld, kam.projectionMatrixInverse); U.su.value = su; U.olc.value = R / 14; U.yansi.value = yansi;
}
export const suSaat = t => { U.t.value = t; };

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
