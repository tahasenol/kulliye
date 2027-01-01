// Yapı sahnesi: tek çizici bütün tuvalleri çizer, yalnız istendiğinde çalışır.
import * as THREE from 'three';
import { RoomEnvironment } from './three/RoomEnvironment.js';
import { YAPILAR } from './yapi.js';
import { mahya } from './mahya.js';
import { bahce } from './bahce.js';
import { ciniRenk } from './muhur.js';
import { ortakoy } from './camiler.js';
import { rihtim, rihtimKur, tamEkran, alan } from './bogaz.js';
import { ESERLER } from './eserler.js';
import { kiyi, manzaraKur, ufukCiz, ufukVer, suSaat, yansir, akar } from './manzara.js';
import { taban as set, tabanKur, PAY } from './cevre.js';
import { KAR_G, arkaKar, onKar, karYaz } from './kar.js';
export * as kar from './kar.js'; export { YAPILAR, akar };

const C = c => new THREE.Color(c);
const U = { renk: { value: Array.from({ length: 5 }, () => C('#fff')) }, bugun: { value: C('#fff') }, arz: { value: new THREE.Vector4() }, dusus: { value: new THREE.Vector2(1e9, 0) }, akis: { value: new THREE.Vector3(1e9, 1, 0) }, stil: { value: 0 }, isik: { value: 0 }, olcek: { value: 1 }, sus: { value: new THREE.Vector3() }, cinir: { value: C('#fff') }, kar: KAR_G, ek: { value: Array.from({ length: 5 }, () => C('#fff')) }, dok: { value: new THREE.Vector2(0, 1) } };
/* Taşın yeri: son konan taş düşer, kurulan taşlar alttan üste sıra sıra örülür. x taşın yolda kalan payıdır: 1 uçta, 0 yerinde. Taş yuvasının hemen üstünde belirir, hafif eğik iner ve oturur */
const YER_B = `attribute vec4 ken;attribute float pid;attribute vec2 bil;attribute vec3 orta;uniform vec2 dusus;uniform vec3 akis;
void yerles(inout vec3 p,inout vec3 n){if(pid>=dusus.x-.5)p.y+=dusus.y;float x=min(1.,(pid-akis.x)/akis.y);if(x<=0.)return;
 float r=fract(bil.y*7.31),a=(r-.5)*.9*x*x,c=cos(a),s=sin(a);mat2 m=mat2(c,s,-s,c);vec3 o=p-orta;o.xy=m*o.xy;n.xy=m*n.xy;p=orta+o*(1.-smoothstep(.2,1.,x));p.y+=akis.z*(.7+.6*r)*x*x;}
`;
const mat = new THREE.MeshStandardMaterial({ roughness: .8, side: THREE.DoubleSide, shadowSide: THREE.BackSide });
mat.onBeforeCompile = s => {
  Object.assign(s.uniforms, U);
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + YER_B + 'varying vec4 vK;varying float vI;varying vec2 vB;varying vec3 vW,vNn;')
    .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvec3 yP=position;yerles(yP,objectNormal);').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed=yP;vK=ken;vI=pid;vB=bil;vW=position;vNn=normal;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec4 vK;varying float vI;varying vec2 vB;varying vec3 vW,vNn;uniform vec3 renk[5];uniform vec3 bugun;uniform vec4 arz;uniform float stil,isik,olcek;uniform vec3 sus,cinir;uniform float kar;uniform vec3 ek[5];uniform vec2 dok;float gT,gY,gA,gI,gK;
float h1(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float gr(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
// Süsleme: duvar sırasında cemaatle çini, sünnetle oyma; kubbe tepesinde geciktirmedikçe altın. Oran kadar taş süslenir
vec3 susle(vec3 c,int t){gA=0.;float ny=normalize(vNn).y,sr=mod(floor((vW.y-vK.y)/.62+.01),4.),en=max(1.,floor(vK.z/vK.w+.5));vec2 p=vec2(fract((vK.x/vK.z*.5+.5)*en)*2.-1.,vK.y/vK.w),q=abs(p);float s=min(max(q.x,q.y),(q.x+q.y)*.7071),f=fwidth(vK.y/vK.w)+1e-4,k=max(q.x,q.y);
 if(t==0&&abs(ny)<.35&&vK.z<8.5){if(sr==2.&&vB.y<sus.x){gA=2.;c=mix(renk[4],cinir,smoothstep(.46-f,.46+f,s));c=mix(renk[2],c,smoothstep(.2-f,.2+f,s));c=mix(c,renk[4],.8*smoothstep(.93-f,.93+f,k));}
  if(sr==1.&&vB.y<sus.z){float o=1.-smoothstep(.07,.07+f*1.4,abs(s-.62)),i=1.-smoothstep(.06,.06+f*1.4,abs(s-.3));c=renk[4]*(1.-.5*max(o,i));}}
 if((t==1||t==12)&&sus.y>0.&&ny<.995&&ny>mix(1.,.74,sus.y)){gA=1.;c=renk[2];}return c;}
// diyar temalarının malzemeleri: 7 ahşap, 8 tuğla, 9 çini, 10 kiremit, 11 ikinci taş, 12 sır
vec3 malzeme(int m){
 if(m==7){bool yt=vK.z>=vK.w;float L=yt?vK.x:vK.y,A=yt?vK.y:vK.x,h=yt?vK.w:vK.z,q=clamp(A/max(h,1e-3),-1.,1.),fw=fwidth(A);vec3 c=ek[0]*(.70+.5*vB.y);float d=gr(vec3(L*.9,A*13.+vB.y*40.,vB.y*9.)),i=gr(vec3(L*2.6,A*42.,vB.y*30.));c*=.80+.36*d+(1.-smoothstep(.01,.05,fw))*(i-.5)*.32;return c*mix(.58,1.12,sqrt(max(0.,1.-q*q)));}
 if(m==8){vec3 c=mix(ek[2],ek[2]*vec3(1.12,.92,.82),vB.y)*(.74+.46*fract(vB.y*7.3));return c*(.86+.26*gr(vW*vec3(9.,14.,9.)));}
 if(m==9){float en=max(1.,floor(vK.z/vK.w+.5)),by=max(1.,floor(vK.w/vK.z+.5));vec2 p=vec2(fract((vK.x/vK.z*.5+.5)*en),fract((vK.y/vK.w*.5+.5)*by))*2.-1.,q=abs(p);float s=min(max(q.x,q.y),(q.x+q.y)*.7071),k=max(q.x,q.y),kd=(q.x+q.y),f=fwidth(p.x)+fwidth(p.y)+1e-4;vec3 z=ek[4]*(.72+.42*vB.y),c=z;c=mix(c,ek[3],smoothstep(1.36-f,1.36+f,kd));c=mix(c,renk[4],1.-smoothstep(.05,.05+f,abs(s-.62)));c=mix(c,ek[3]*1.1,1.-smoothstep(.40,.40+f,s));c=mix(c,renk[4],1.-smoothstep(.035,.035+f,abs(s-.40)));c=mix(c,renk[2],1.-smoothstep(.12,.12+f,s));c=mix(c,renk[4]*.9,.75*smoothstep(.94-f,.94+f,k));return mix(c,mix(z,renk[4],.34),smoothstep(.45,1.3,f));}
 if(m==10){float u=(vK.x+vK.z)/.29,o=abs(fract(u)-.5)*2.,h=fract(sin(floor(u)*12.9+vB.y*78.)*43758.5),w=fwidth(u);vec3 c=ek[2]*(.68+.55*h);return mix(c*mix(1.18,.42,o*o),c*.86,smoothstep(.35,.9,w))*(.9+.2*gr(vW*6.));}
 if(m==11){return ek[1]*(.84+.3*vB.y);}
 return ek[3]*(.80+.34*vB.y)*(.86+.26*gr(vW*vec3(3.,.9,3.)+vB.y*9.));}
vec3 yuzey(){int t=int(vB.x+.5);bool kafes=t==5,pembe=t==6;if(kafes)t=3;if(pembe)t=0;gT=float(t);gK=0.;vec3 c=pembe?renk[0]*vec3(.98,.60,.55):t==0?renk[0]:t==1?renk[1]:t==2?renk[2]:t==3?renk[3]:renk[4];
 if(kafes&&vK.z<0.){vec2 g=vec2(vK.x+vK.y,vK.x-vK.y)*.7071/.3,a=abs(fract(g)-.5);float w=fwidth(g.x),k=1.-smoothstep(.1,.1+w*1.2,.5-max(a.x,a.y));k=max(k,1.-smoothstep(.07,.07+w*.3,-vK.z*.5-abs(vK.x)));c=mix(c,renk[2]*.8,mix(k,.42,smoothstep(.25,.7,w)));}
 int mz=t==0&&!pembe?int(dok.x+.5):t==1?int(dok.y+.5):t;if(mz>6){c=malzeme(mz);gT=float(mz);}else if(mz!=t){c=renk[mz];}
 c=susle(c,t);gY=(vI>=arz.x-.5&&vI<arz.y-.5&&t!=3)?1.:0.;
 if(stil>2.5&&t==0){float b=mod(floor(vW.y/.62+.01),4.);if(b<.5)c=mix(vec3(.022,.07,.36),vec3(.018,.23,.33),step(.5,fract(vB.y*7.)));}
 if(stil<.5||stil>2.5){float k=mz==9?.0:t==0?.30:t==4?.10:.16;c*=1.-k*.5+k*vB.y;}else if(stil<1.5)c*=.97+.05*vB.y;else c*=.93+.09*step(.5,vB.y);
 if(stil<.5&&(t==0||t==4||t==11)&&mz!=7&&mz!=10&&mz!=12){float g=gr(vW*vec3(3.,5.,3.)+vB.y*31.),fw=length(fwidth(vW)),d=gr(vW*26.),i=gr(vW*vec3(70.,95.,70.)),kt=gr(vW*vec3(5.,38.,5.)+vB.y*17.),p=smoothstep(.72,.78,gr(vW*41.+5.)),ya=1.-smoothstep(.006,.022,fw);c*=.86+.22*g;c*=.94+.11*d;c*=1.+ya*((i-.5)*.13+(kt-.5)*(t==0?.13:.05)-.2*p*(t==0?1.:.25));}
 if(stil<.5&&t==1&&mz==1){c*=.86+.26*gr(vW*vec3(2.,.8,2.)+vB.y*9.);}
 if(gY>.5)c=bugun*(stil<.5?.92+.1*gr(vW*9.):1.);
 float e=min(vK.z-abs(vK.x),vK.w-abs(vK.y)),px=fwidth(e)+1e-5;float derz=stil>1.5&&stil<2.5?smoothstep(px*.35,px*1.2,e):smoothstep(0.,(stil<.5?.03:.055)*olcek+px*.6,e);if(stil<.5&&t!=3){float ke=.05*olcek;c*=1.+.16*smoothstep(ke*.5,ke,e)*(1.-smoothstep(ke,ke*2.1,e))*(1.-smoothstep(.006,.03,px));}
 c*=mix(stil>1.5&&stil<2.5?.34:stil>.5&&stil<1.5?.72:.50,1.,derz);
 gI=t==3?clamp((isik*1.14-vB.y)/.14,0.,1.):0.;if(gI>0.){vec3 sn=c;c=vec3(.95,.55,.16);if(vK.z<0.){vec2 q=vec2(vK.x/-vK.z,vK.y/vK.w);c=mix(vec3(1.,.72,.33),vec3(.80,.38,.09),smoothstep(.1,.8,length((q-vec2(0.,.42))*vec2(1.25,1.))));
  float ad=.19*clamp(-vK.z/1.5,.55,1.);vec2 g=vec2(vK.x+vK.y,vK.x-vK.y)*.7071/ad,a=abs(fract(g)-.5);float w=fwidth(g.x)+fwidth(g.y)*.0,k=1.-smoothstep(.055,.055+w*1.2,.5-max(a.x,a.y)),kn=1.-smoothstep(.02,.02+w*ad,min(-vK.z*.5-abs(vK.x),1.));c=mix(c,vec3(.16,.085,.03),max(k,kn)*.86*(1.-smoothstep(.18,.5,w)));}c=mix(sn,c,gI);}
 // kar: yukarı bakan yüzlerde birikir, kenarı düz değil öbek öbektir
 if(kar>0.&&t!=3){float ny=normalize(vNn).y;if(ny>.02){vec3 q=vW/olcek;float n=gr(q*1.1)*.5+gr(q*3.7+9.)*.32+gr(q*13.)*.18;gK=smoothstep(0.,.16,ny*1.05+(n-.5)*.62-mix(1.42,.40,kar));c=mix(c,stil>1.5&&stil<2.5?vec3(.93,.96,1.):vec3(.83,.885,.96)*(.93+.12*n),gK*.97);}}
 return c;}`)
    .replace('#include <color_fragment>', 'diffuseColor.rgb=yuzey();')
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gK>.4?.95:gA>.5?.3:gT>8.5&&gT<9.5||gT>11.5?.3:gT>1.5&&gT<2.5&&stil<.5||gT>1.5&&gT<2.5&&stil>1.5?.32:gT>.5&&gT<1.5&&stil<.5?.52:gT>.5&&gT<1.5&&stil>2.5?.3:.86;')
    .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=gK>.4?0.:gA>.5&&gA<1.5?.85:gT>1.5&&gT<2.5&&(stil<.5||stil>2.5)?.85:gT>.5&&gT<1.5&&stil<.5?.3:0.;')
    .replace('#include <opaque_fragment>', 'if(stil>1.5&&stil<2.5){vec3 q=normalize(vNn);float g=q.x<-.35?.90:q.x>.35?.62:1.;if(q.y>.6)g=1.08;outgoingLight=diffuseColor.rgb*g;}\noutgoingLight=mix(outgoingLight,diffuseColor.rgb,gI);\n#include <opaque_fragment>');
};

export let ren = null;
try { ren = new THREE.WebGLRenderer({ antialias: true, alpha: true }); ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFShadowMap; ren.toneMapping = THREE.NeutralToneMapping; ren.localClippingEnabled = true; } catch { ren = null; }
const sah = new THREE.Scene(); // zemin saydamdır, rengi ve gökyüzü çizimden önce tuvale konur
const govde = new THREE.Mesh(new THREE.BufferGeometry(), mat); govde.castShadow = govde.receiveShadow = true; govde.customDepthMaterial = new THREE.MeshDepthMaterial(); govde.customDepthMaterial.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + YER_B).replace('#include <begin_vertex>', '#include <begin_vertex>\nvec3 yN=vec3(0.);yerles(transformed,yN);'); }; govde.frustumCulled = false; // inen taşın gölgesi de onunla iner
const kes = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), cizgi = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: '#8b8b96', transparent: true, opacity: .55, clippingPlanes: [kes] })); cizgi.frustumCulled = false;
const gunes = new THREE.DirectionalLight('#fff0da', 2.5); gunes.castShadow = true; gunes.shadow.mapSize.set(2048, 2048); gunes.shadow.bias = -.0006; gunes.shadow.normalBias = .03; gunes.shadow.radius = 2.5;
const dolgu = new THREE.DirectionalLight('#a9c2ee', .5);
const zemin = new THREE.Mesh(new THREE.CircleGeometry(1, 80).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ roughness: .95 })); zemin.receiveShadow = true;
const zeminKar = { value: 0 }; zemin.material.onBeforeCompile = s => { s.uniforms.kar = zeminKar; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vD;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvD=position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vD;uniform float kar;float k1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float k2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(k1(i),k1(i+vec2(1,0)),f.x),mix(k1(i+vec2(0,1)),k1(i+vec2(1,1)),f.x),f.y);}`).replace('#include <color_fragment>', 'if(kar>0.){float n=k2(vD.xz*7.)*.55+k2(vD.xz*19.+7.)*.3+k2(vD.xz*60.)*.15;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.60,.665,.76)*(.86+.28*k2(vD.xz*4.+3.)),smoothstep(1.02-kar*.9,1.34-kar*.9,n+.3*kar-.34*smoothstep(.62,1.,length(vD.xz)))*.9);}'); };
const halka = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 120 }, (_, i) => new THREE.Vector3(Math.cos(i / 120 * Math.PI * 2), 0, Math.sin(i / 120 * Math.PI * 2)))), new THREE.LineBasicMaterial({ color: '#3c3c43' }));
const dunya = new THREE.Object3D(); dunya.add(govde, cizgi, zemin, halka, rihtim, set, mahya(0, ''), bahce(0, null, '')); sah.add(dunya, gunes, gunes.target, dolgu);
/* Katmanlar: yapı bir kez çizilip saklanır; kıyı, su ve kar onun arkasında ve önünde her karede ucuza yeniden akar */
const resim = { bina: null, yansi: null, ufuk: null, ufukK: null }, binaM = new THREE.ShaderMaterial({ uniforms: { bina: { value: null }, boy: { value: new THREE.Vector2() } }, transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false, vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'uniform sampler2D bina;uniform vec2 boy;void main(){gl_FragColor=texture2D(bina,gl_FragCoord.xy/boy);}' }), binaQ = tamEkran(binaM); binaQ.renderOrder = 2;
const kat = new THREE.Scene(); kat.add(kiyi, arkaKar, binaQ, onKar); let sonK = null, ozel = null, katVar = null; // katVar: tarayıcı çizimi dokuya kopyalayabiliyor mu; ilk denemede belli olur, olmazsa kar ve deniz kapanır, yapı eskisi gibi çizilir
const kopya = (ad, W, H) => { let t = resim[ad]; if (!t || t.image.width !== W || t.image.height !== H) { t?.dispose(); t = resim[ad] = new THREE.FramebufferTexture(W, H); if (ad !== 'bina') t.minFilter = t.magFilter = 1006; } ren.copyFramebufferToTexture(t); return t; };
const boya = (c, s, arka, saydam, taban, yer) => { const e = ren.domElement; if (c.width !== e.width || c.height !== e.height) { c.width = e.width; c.height = e.height; } const x = c.getContext('2d'); if (saydam) x.clearRect(0, 0, c.width, c.height); else { x.fillStyle = s.bg; x.fillRect(0, 0, c.width, c.height); } arka?.(x, c.width, c.height, taban, yer); x.drawImage(e, 0, 0); };
/* Ufuk yalnız bakış, vakit, boy ya da kar değişince yeniden çizilir. Yapı dönerken art arda değişir: o sırada yarı keskinlikte çizilir, durunca tam keskin hâli gelir */
let ufukN = '', ufukT = -1e9, ufukB = 1, ufukS = 0, sonT = 0;
function ufukHazir() {
  const { W, Y, ad } = sonK, z = performance.now(), yeni = ad !== ufukN; if (!yeni && (ufukB === 1 || z - ufukT < 200)) return;
  const b = yeni && z - ufukT < 700 ? 2 : 1, [w, y] = ufukCiz(ren, kp, W, Y, b); ufukVer(kopya(b > 1 ? 'ufukK' : 'ufuk', w, y)); if (yeni) ufukT = z; ufukN = ad; ufukB = b;
  clearTimeout(ufukS); if (b > 1) ufukS = setTimeout(() => sonK && sonK.ad === ad && sonK.c.isConnected && kare(sonT), 280);
}
/* Son canlı sahnenin katmanlarını yeniden birleştirir; yapıyı yeniden çizmez. t: suyun saati, sn */
export const canliOlabilir = () => katVar !== false;
export function kare(t, hedef) {
  if (!sonK || (hedef && sonK.c !== hedef) || !ren || ren.getContext().isContextLost()) return false; const { c, s, arka, W, Y, d, saydam, manzara, taban, yer, oturak } = sonK, e = ren.domElement; if (e.width !== W || e.height !== Y) ren.setSize(W, Y, false);
  sonT = t; suSaat(t); if (manzara) ufukHazir(); kiyi.visible = manzara; arkaKar.visible = onKar.visible = !!yer; if (yer) karYaz(W, Y, d, s.acik, yer.alt); binaM.uniforms.bina.value = resim.bina; binaM.uniforms.boy.value.set(W, Y); ren.render(kat, kp); boya(c, s, arka, saydam, taban, oturak); return true;
}
const ortam = () => { sah.environment = new THREE.PMREMGenerator(ren).fromScene(new RoomEnvironment(), .04).texture; };
let geldi = null; export const geriGelince = f => { geldi = f; }; // telefon çizim belleğini geri alıp yeniden verince ortam ışığı baştan kurulur
if (ren) { ortam(); sah.environmentIntensity = .36; ren.toneMappingExposure = .98; ren.domElement.addEventListener('webglcontextrestored', () => { sonK = null; ufukN = ''; ortam(); geldi?.(); }); }
const kp = new THREE.PerspectiveCamera(16, 1, 1, 900), ko = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 900), onb = [];
/* Kurulumun hızı: ilerleme yarı taş sayısı, yarı yükseklikle ölçülür. Yalnız taş sayılsa duvarlar ağır, minareler birden yükselirdi.
   ol(n): n taşın ilerlemesi 0-1, tasi(v): o ilerlemede örülmüş taş; uçların dışında aynı hızla sürer. on(n): ince çizgilerin silindiği yükseklik, basamaksız */
const ozelSira = []; const yapi = i => { // 5: Ortaköy Camii, ad verilirse o diyarın yapısı; Haliç'te yükselen selatin camiidir
  if (i === 'halic') i = 3; if (i === 5 || ESERLER[i]) { const j = ozelSira.indexOf(i); if (j >= 0) ozelSira.splice(j, 1); ozelSira.push(i); if (ozelSira.length > 2) { const e = ozelSira.shift(); onb[e].g.dispose(); onb[e].cizgi.dispose(); delete onb[e]; } } // her biri 3-24 MB: son iki temanınki tutulur
  if (onb[i]) return onb[i]; const y = onb[i] = ESERLER[i] ? ESERLER[i]() : i === 5 ? ortakoy() : YAPILAR[i][2](), n = y.adet, k = Math.max(2, Math.round(n * .015)), t = [0]; for (const q of y.yk) t.push(t.at(-1) + q);
  const ara = (f, x) => { const a = Math.max(0, Math.min(n - 1, x)), b = Math.floor(a); return f(b) + (f(Math.min(n - 1, b + 1)) - f(b)) * (a - b); }, ort = j => { const p = Math.max(0, j - k), z = Math.min(n, j + k + 1); return (t[z] - t[p]) / (z - p); }, H0 = ort(0), H = ort(n - 1) - H0;
  y.on = x => ara(ort, x); const V = Array.from({ length: n + 1 }, (_, j) => .5 * j / n + .5 * (ort(Math.min(n - 1, j)) - H0) / H); y.ol = x => V[Math.max(0, Math.min(n, Math.round(x)))];
  y.tasi = v => { const e = Math.max(1, n >> 5); if (v <= 0) return v * e / V[e]; if (v >= 1) return n + (v - 1) * e / (1 - V[n - e]); let a = 0, z = n; while (z - a > 1) { const o = (a + z) >> 1; if (V[o] <= v) a = o; else z = o; } return a + (v - V[a]) / Math.max(1e-9, V[z] - V[a]); }; return y;
};

/* i: yapı, konan ve dun: vakit sayısı, dus: son vaktin taşlarının yüksekliği 0-1, ust: yazıya ayrılan boşluk,
   kurulum: konan vakitlerin 0-1 arası örülen bölümü, pay: bir taşın inişinin kurulum içindeki süresi,
   eg: bakış açısının yüksekliği, enD: ekran keskinliğinin üst sınırı, P: yapının kaç vakitte bittiği (verilmezse kendi süresi),
   asil: deniz temasında da selatin camiinin kendisi çizilir, yalin: yapının altındaki yuvarlak zemin çizilmez.
   Yapının tuvalde oturduğu yeri döndürür: { x, y, r } nokta, r taban yarıçapı; arka da bunu beşinci olarak alır */
// Vakte göre ışık: [güneş rengi, güç, ortam, güneş yüksekliği, dolgu rengi, dolgu gücü]
const GOK = { gunduz: ['#fff0da', 2.5, .36, 1.7, '#a9c2ee', .5], sabah: ['#ffcfc0', 1.9, .27, .75, '#7d9be6', .8], ikindi: ['#ffd9a0', 2.6, .31, 1.05, '#9db6e8', .5], aksam: ['#ffb585', 2.3, .22, .6, '#8f93d0', .6], gece: ['#cfd6ea', 1.45, .2, 1.8, '#8794bd', .45] };
export function ciz(c, tema, { i, konan, dun = konan, yon = .62, dus = 0, ust = 0, gok = 'gunduz', isik, boy, alt = 0, kurulum = null, pay: sur = .07, arka, saydam, yazi = '', sus, avlu = '', avluBoy = 1, eg = tema.su ? .21 : .30, enD = 3, manzara = false, kar: ort = 0, tane = false, t: saat = 0, P: sureP, asil = false, yalin = false }) {
  const [w, h] = boy || [c.clientWidth, c.clientHeight]; if (!ren || !w || !h || ren.getContext().isContextLost()) return;
  const es = tema.eser, dy = tema.su ? es : null, no = i === 3 && !asil ? es || (tema.su ? 5 : i) : i; if (!boy) ozel = es || (tema.su ? 5 : null); const y = yapi(no), deniz = manzara && !!tema.su && katVar !== false, P = sureP || y.gun * 5, kac = q => Math.min(y.adet, Math.round(q / P * y.adet)), hep = kac(konan), aralik = kurulum !== null && kurulum < 1, son = y.ol(hep), us = aralik ? y.tasi(kurulum * (1 + sur) * son) : 0, inen = aralik ? y.tasi((kurulum * (1 + sur) - sur) * son) : hep, sim = aralik ? Math.max(0, Math.min(hep, Math.ceil(us))) : hep, k = y.kutu, tam = sim >= y.adet, s = tema;
  govde.geometry = y.g; y.g.setDrawRange(0, sim ? y.son[sim - 1] : 0); govde.visible = sim > 0; cizgi.geometry = y.cizgi; cizgi.visible = inen < y.adet; kes.constant = -(inen <= 0 ? -1 : aralik ? y.on(inen) : y.yk[Math.min(inen, y.adet - 1)] + .05); U.akis.value.set(aralik ? inen : 1e9, Math.max(1, us - inen), Math.min(.9, k.max.y * .06));
  U.arz.value.set(kac(dun), sim, 0, 0); U.dusus.value.set(dus ? kac(konan - 1) : 1e9, dus * k.max.y * .22); U.isik.value = isik ?? (tam || gok === 'gece' || (tema.su && gok === 'aksam') ? 1 : 0); const G = GOK[gok]; gunes.color.set(G[0]); gunes.intensity = G[1]; sah.environmentIntensity = G[2]; dolgu.color.set(G[4]); dolgu.intensity = G[5]; if (s.acik) { gunes.intensity = Math.max(2.1, G[1]); sah.environmentIntensity = Math.max(.5, G[2] + .16); }
  if (s.su && gok === 'gece' && !s.acik) { gunes.color.set('#ffd2a0'); gunes.intensity = 1.75; dolgu.color.set('#5f79c4'); dolgu.intensity = .6; } KAR_G.value = ort; zeminKar.value = s.su ? 0 : ort; // deniz kar tutmaz
  s.r.forEach((q, j) => U.renk.value[j].set(q)); U.bugun.value.set(s.b); s.ek?.forEach((q, j) => U.ek.value[j].set(q)); U.dok.value.set(...(no !== es && s.dok || [0, 1])); U.sus.value.set(...(sus || [0, 0, 0])); U.cinir.value.set(ciniRenk(s)); U.stil.value = s.stil; cizgi.material.opacity = s.duz ? .8 : .5;
  const mx = (k.min.x + k.max.x) / 2, mz = (k.min.z + k.max.z) / 2, R = Math.hypot(k.max.x - k.min.x, k.max.z - k.min.z) / 2, H = k.max.y; U.olcek.value = Math.max(1, R / 9);
  // ışık kamerayla döner: sol yüz aydınlık, sağ yüz gölgede
  const q = yon - .95; gunes.position.set(mx + Math.sin(q) * R * 2.2, H * Math.min(1, G[3]) + R * G[3], mz + Math.cos(q) * R * 2.2); gunes.target.position.set(mx, H * .3, mz); const sc = gunes.shadow.camera, sr = Math.hypot(R * (dy ? PAY : 1), H / 2) * 1.08; sc.left = sc.bottom = -sr; sc.right = sc.top = sr; sc.near = .5; sc.far = R * 8 + H * 2; sc.updateProjectionMatrix(); dolgu.position.set(mx + Math.sin(yon + 1.4) * R * 3, H, mz + Math.cos(yon + 1.4) * R * 3);
  zemin.material.color.set(s.acik || s.bg !== '#000000' || gok === 'gunduz' || gok === 'ikindi' ? s.zemin : '#121214'); halka.material.color.set(s.acik ? s.v : '#3c3c43'); halka.material.transparent = true; halka.material.opacity = s.acik ? .3 : 1; cizgi.material.color.set(s.acik ? s.v : '#8b8b96'); for (const z of [zemin, halka]) { z.scale.setScalar(R * 1.12); z.position.set(mx, z === zemin ? -.02 : -.01, mz); z.visible = !s.duz && !deniz && !yalin; } rihtim.visible = !!s.su && !dy; set.visible = !!dy; const fen = gok === 'gece' || gok === 'aksam' ? 1 : gok === 'sabah' ? .5 : 0, suY = dy ? -tabanKur(dy, no, k, fen) : s.su ? -rihtimKur(no, k, s.rihtim, fen) : 0; if (s.su) { zemin.position.y = halka.position.y = suY; for (const z of [zemin, halka]) z.scale.setScalar(R * 1.24); }
  if (deniz) alt += h * .1; const pay = Math.min(24, h * .06); let kam;
  if (s.duz) { const o = Math.max((k.max.x - k.min.x + 1) / (w * .91), H / (h - ust - alt - pay * 1.5)); kam = ko; ko.left = -w / 2 * o; ko.right = w / 2 * o; ko.bottom = -(pay * 1.1 + alt) * o; ko.top = (h - pay * 1.1 - alt) * o; ko.position.set(mx, 0, 300); ko.updateProjectionMatrix(); }
  else { const rr = dy ? R * PAY * .985 : s.su && !deniz ? R * 1.14 : R, gor = H * Math.cos(eg) + 2 * rr * Math.sin(eg), o = Math.max(2 * rr * 1.1 / (w * .98), gor / (h - ust - alt - pay * .6)), uz = o * h / 2 / Math.tan(Math.PI / 180 * 8), my = H * .5; kam = kp; kp.aspect = w / h; kp.position.set(mx + Math.sin(yon) * uz * Math.cos(eg), my + uz * Math.sin(eg), mz + Math.cos(yon) * uz * Math.cos(eg)); kp.lookAt(mx, my, mz); kp.setViewOffset(w, h, 0, -(h / 2 - pay - alt - gor / 2 / o), w, h); kp.far = uz * 3; kp.updateProjectionMatrix(); }
  kam.updateMatrixWorld(); const d = boy ? 1 : Math.min(enD, 3, Math.max(2, devicePixelRatio || 1)), o1 = new THREE.Vector3(mx, 0, mz).project(kam), o2 = new THREE.Vector3(mx + Math.cos(yon) * R, 0, mz - Math.sin(yon) * R).project(kam), oturak = { x: (o1.x + 1) / 2 * w * d, y: (1 - o1.y) / 2 * h * d, r: Math.abs(o2.x - o1.x) / 2 * w * d }; mahya(no === 'halic' ? 3 : no, yazi || (s.mahya && tam && no !== i ? 'HOŞ GELDİN' : ''), s, h * d / 2); bahce(i, k, s.duz || avluBoy < .01 ? '' : avlu, gok === 'gece' || gok === 'aksam', s.su && alan(k), ort).scale.y = Math.max(.01, avluBoy); const W = Math.floor(w * d), Y = Math.floor(h * d), e = ren.domElement; if (e.width !== W || e.height !== Y) ren.setSize(W, Y, false); /* aynı boyda yeniden ayırmak kare düşürür */ if (katVar === null && (deniz || tane)) { const gl = ren.getContext(); ren.render(sah, kam); gl.getError(); kopya('bina', W, Y); katVar = !gl.getError(); }
  if ((!deniz && !tane) || !katVar) { ren.render(sah, kam); if (sonK?.c === c) sonK = null; boya(c, s, arka, saydam, undefined, oturak); return oturak; }
  // yapı saydam zemine çizilip saklanır; denizde önce baş aşağı küçük bir hâli suya yansımak için alınır
  let ufuk = 0; if (deniz || tane) kam.updateMatrixWorld(); if (deniz) { const v = new THREE.Vector3(mx - Math.sin(yon) * R * 2.7, suY, mz - Math.cos(yon) * R * 2.7).project(kam); ufuk = Math.max(.3, Math.min(.74, v.y * .5 + .5)); const G2 = gunes.position.y, T2 = gunes.target.position.y, cv = cizgi.visible; dunya.scale.y = -1; dunya.position.y = 2 * suY; gunes.position.y = 2 * suY - G2; gunes.target.position.y = 2 * suY - T2; gunes.shadow.intensity = 0; cizgi.visible = false; ren.shadowMap.autoUpdate = false; const w2 = W >> 1, y2 = Y >> 1; ren.setViewport(0, 0, w2, y2); if (!dy || yansir(dy)) ren.render(sah, kam); kopya('yansi', w2, y2); ren.setViewport(0, 0, W, Y); ren.shadowMap.autoUpdate = true; gunes.shadow.intensity = 1; cizgi.visible = cv; dunya.scale.y = 1; dunya.position.y = 0; gunes.position.y = G2; gunes.target.position.y = T2; }
  ren.render(sah, kam); kopya('bina', W, Y); if (deniz) { const o = { W, Y, gok, acik: s.acik, yon, kam, su: suY, R, ufuk, yansi: resim.yansi, kar: ort }; manzaraKur(dy || 'ortakoy', o); }
  const yer = tane && { alt: s.duz ? .1 : new THREE.Vector3(mx, 0, mz).project(kam).y * .5 + .5 }; sonK = { ad: deniz && [dy, gok, s.acik, yon.toFixed(4), W, Y, ufuk.toFixed(4), Math.round(ort * 20), yansir(dy || 'ortakoy') && !akar(s) ? [no, sim, isik, R, sus, avlu] : ''].join(), c, s, arka, W, Y, d, saydam, manzara: deniz, taban: deniz ? 1 - ufuk : undefined, yer, oturak }; kare(saat); return oturak;
}
// Yapılar boş anda önceden kurulur, sekme geçişinde takılmasın. mesgul: ekranda bir hareket varken bekler, yoksa hareket ortasında donar
export function hazirla(mesgul, j = 0) { if (j >= YAPILAR.length || !ren) return void (ozel && ren && yapi(ozel)); if (mesgul()) return void setTimeout(hazirla, 500, mesgul, j); const hazir = !!onb[j] || (j === 3 && !!ozel && ozel !== 'halic'); if (!hazir) yapi(j); setTimeout(hazirla, hazir ? 0 : 150, mesgul, j + 1); }
