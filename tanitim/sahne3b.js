// Filmin üç boyutlu sahnesi: uygulamadaki taşların aynısı, serbest kamera, gök, yansıma ve uçarak yerine oturan taşlar.
import * as THREE from 'three';
import { RoomEnvironment } from '/app/three/RoomEnvironment.js';
import { YAPILAR } from '/app/yapi.js';
import { TEMA } from '/app/veri.js';
const C = c => new THREE.Color(c), V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const W = 1080, H = 1920;
const O = { zen: { value: C('#000') }, uf: { value: C('#000') }, yil: { value: 0 }, par: { value: C('#000') }, gd: { value: V3(0, 0, 1) }, ay: { value: V3(-.32, .34, -1).normalize() }, ayG: { value: 0 }, sis: { value: new THREE.Vector2(120, 520) }, goz: { value: V3(0, 0, 0) }, saat: { value: 0 } };
const HAREKET = `attribute vec4 ken;attribute float pid;attribute vec2 bil;attribute vec3 mer;uniform float il,pen,uc,tek,tekY;varying vec4 vK;varying float vI;varying vec2 vB;varying vec3 vW,vNn,vD;
float hh(float n){return fract(sin(n*91.345)*47453.5453);}
vec3 uc3(vec3 q){float p=clamp((il-pid)/pen,0.,1.);if(abs(pid-tek)<.5)return q+vec3(0.,tekY,0.);if(p<=0.)return mer+vec3(0.,-50.,0.);if(p>=1.)return q;
 float e=1.-pow(1.-p,3.),k=1.-e,a=atan(mer.z,mer.x)+(hh(pid)-.5)*1.6,s=smoothstep(0.,.22,p);vec3 l=(q-mer)*s;float r=k*(2.+hh(pid+3.)*4.),c=cos(r),n=sin(r);l.xz=mat2(c,n,-n,c)*l.xz;float r2=k*(hh(pid+9.)-.5)*5.;c=cos(r2);n=sin(r2);l.xy=mat2(c,n,-n,c)*l.xy;
 float R=uc*(.55+hh(pid+5.)*.6);return mer+l+vec3(cos(a+k*1.1)*R,uc*(.25+.7*hh(pid+7.)),sin(a+k*1.1)*R)*k*k*(.4+.6*k)*1.6+vec3(0.,sin(e*3.14159)*uc*.05,0.);}`;
const GLSL = `varying vec4 vK;varying float vI;varying vec2 vB;varying vec3 vW,vNn,vD;uniform vec3 renk[5];uniform vec3 bugun,uf,goz;uniform vec2 sis;uniform float il,pen,iz,tek,isik,olcek,sisG;float gT;
float h1(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float gr(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 yuzey(){int t=int(vB.x+.5);gT=vB.x;vec3 c=t==0?renk[0]:t==1?renk[1]:t==2?renk[2]:t==3?renk[3]:renk[4];
 float y=t==3?0.:1.-smoothstep(0.,iz,il-pen-vI);if(abs(vI-tek)<.5)y=max(y,step(il,vI));
 float k=t==0?.30:t==4?.10:.16;c*=1.-k*.5+k*vB.y;
 if(t==0||t==4){float g=gr(vW*vec3(3.,5.,3.)+vB.y*31.),d=gr(vW*26.),p=smoothstep(.70,.80,gr(vW*17.+5.));c*=.86+.22*g;c*=.93+.13*d;c*=1.-.24*p*(t==0?1.:.3);}
 if(t==1){c*=.86+.26*gr(vW*vec3(2.,.8,2.)+vB.y*9.);}
 c=mix(c,bugun*(.92+.1*gr(vW*9.)),y*.85);
 float e=min(vK.z-abs(vK.x),vK.w-abs(vK.y)),px=fwidth(e)+1e-5;c*=mix(.50,1.,smoothstep(0.,.055*olcek+px*.6,e));
 return c;}`;
function malzeme(U) {
  const m = new THREE.MeshStandardMaterial({ roughness: .8, side: THREE.DoubleSide, shadowSide: THREE.BackSide });
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U, { uf: O.uf, goz: O.goz, sis: O.sis });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + HAREKET).replace('#include <begin_vertex>', 'vec3 transformed=uc3(position);vK=ken;vI=pid;vB=bil;vW=position;vNn=normal;vD=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + GLSL).replace('#include <color_fragment>', 'diffuseColor.rgb=yuzey();')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gT>1.5&&gT<2.5?.32:gT>.5&&gT<1.5?.52:.86;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=gT>1.5&&gT<2.5?.85:gT>.5&&gT<1.5?.3:0.;')
      .replace('#include <opaque_fragment>', 'bool yan=gT>2.5&&gT<3.5&&vB.y<isik;\n#include <opaque_fragment>')
      .replace('#include <colorspace_fragment>', 'if(yan)gl_FragColor.rgb=mix(vec3(1.,.50,.13),vec3(1.,.70,.32),fract(vB.y*7.3))*min(1.,(isik-vB.y)*9.);\ngl_FragColor.rgb=mix(gl_FragColor.rgb,uf,smoothstep(sis.x,sis.y,distance(vD,goz))*sisG);\n#include <colorspace_fragment>'); };
  return m;
}
function golge(U) { const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + HAREKET).replace('#include <begin_vertex>', 'vec3 transformed=uc3(position);'); }; return m; }

export function sahneKur(yerler) {
  const ren = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); ren.setPixelRatio(1); ren.setSize(W, H, false); ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFShadowMap; ren.toneMapping = THREE.NeutralToneMapping; ren.localClippingEnabled = true;
  const sah = new THREE.Scene(); sah.environment = new THREE.PMREMGenerator(ren).fromScene(new RoomEnvironment(), .04).texture;
  const gunes = new THREE.DirectionalLight('#fff', 2.5); gunes.castShadow = true; gunes.shadow.mapSize.set(4096, 4096); gunes.shadow.bias = -.0006; gunes.shadow.normalBias = .03; gunes.shadow.radius = 3; const dolgu = new THREE.DirectionalLight('#fff', .5), kandil = new THREE.PointLight('#ffae5a', 0, 0, 1.6); sah.add(gunes, gunes.target, dolgu, kandil);
  // gök
  const gok = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: O, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 d;uniform vec3 zen,uf,par,gd,ay;uniform float yil,ayG,saat;float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
    float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
    void main(){vec3 n=normalize(d);float y=max(n.y,0.);vec3 c=mix(uf,zen,pow(smoothstep(0.,.46,y),.7));float g=max(dot(n,normalize(gd)),0.);float uh=smoothstep(0.,.12,y);c+=par*(pow(g,5.)*.30+pow(g,30.)*.35)*uh;
    float b=n3(vec3(n.xz/(n.y+.14)*1.3+vec2(saat*.02,0.),1.))*.55+n3(vec3(n.xz/(n.y+.14)*3.1+vec2(saat*.03,0.),3.))*.3+n3(vec3(n.xz/(n.y+.14)*8.,7.))*.15;c+=(par*.35+uf*.25)*smoothstep(.45,.85,b)*smoothstep(.02,.2,n.y)*(1.-smoothstep(.3,.6,n.y));
    vec3 q=n*150.,i=floor(q),f=fract(q)-.5;float r=h(i);if(r>.955){vec3 o=vec3(h(i+3.),h(i+5.),h(i+9.))-.5;float s=length(f-o*.55);c+=vec3(.95,.93,1.)*smoothstep(.2,.0,s)*(.25+.75*(r-.955)/.045)*yil*smoothstep(.02,.2,n.y)*(.75+.25*sin(saat*(2.+r*900.-880.)+r*4e3));}
    vec3 A=normalize(ay),sg=normalize(cross(A,vec3(0,1,0))),yk=cross(sg,A);vec2 m=vec2(dot(n,sg),dot(n,yk))/.027;if(dot(n,A)>0.){float D=smoothstep(1.03,.97,length(m)),k=smoothstep(.93,1.,length(m-vec2(.42,.2)));c+=vec3(1.,.95,.82)*D*k*ayG*1.15;c+=vec3(.5,.5,.62)*exp(-length(m)*.42)*.16*ayG*uh;}
    gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}` })); gok.renderOrder = -10; gok.frustumCulled = false; sah.add(gok);
  // zemin: hafif yansıtan taş döşeme
  const ZU = { yans: { value: .12 }, mrk: { value: V3(0, 0, 0) } }, zm = new THREE.MeshStandardMaterial({ roughness: .95, transparent: true, color: '#26221c' });
  zm.onBeforeCompile = s => { Object.assign(s.uniforms, ZU, { uf: O.uf, goz: O.goz, sis: O.sis }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vD;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvD=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vD;uniform vec3 uf,goz;uniform vec2 sis;uniform float yans;float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n2(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}`)
      .replace('#include <color_fragment>', `float u=distance(vD,goz);vec2 q=vD.xz/1.8;q.x+=step(1.,mod(q.y,2.))*.5;vec2 ic=floor(q),fc=abs(fract(q)-.5);float w=max(fwidth(q.x),fwidth(q.y)),dz=smoothstep(.5-.018-w,.5-w*.2,max(fc.x,fc.y))*(1.-smoothstep(.08,.5,w));diffuseColor.rgb*=mix(1.,.82+.36*h2(ic),1.-smoothstep(.1,.6,w));diffuseColor.rgb*=.8+.4*n2(vD.xz*.7);diffuseColor.rgb*=1.-.55*dz;`)
      .replace('#include <opaque_fragment>', '#include <opaque_fragment>\nfloat fr=pow(1.-clamp(normalize(goz-vD).y,0.,1.),2.);gl_FragColor.a=1.-yans*(.35+fr)*(.75+.5*n2(vD.xz*.9));').replace('#include <colorspace_fragment>', 'float sf=smoothstep(sis.x*.55,sis.y*.8,u);gl_FragColor.rgb=mix(gl_FragColor.rgb,uf,sf);gl_FragColor.a=max(gl_FragColor.a,sf);\n#include <colorspace_fragment>'); };
  const zemin = new THREE.Mesh(new THREE.CircleGeometry(1400, 64).rotateX(-Math.PI / 2), zm); zemin.receiveShadow = true; zemin.renderOrder = 5; sah.add(zemin);
  // yapılar
  const Y = yerler.map(([x, z], i) => { const y = YAPILAR[i][2](), g = y.g, P = g.attributes.position.array, I = g.attributes.pid.array, n = I.length, M = new Float32Array(n * 3), t = new Float32Array(y.adet * 4); for (let j = 0; j < n; j++) { const k = I[j] * 4; t[k] += P[j * 3]; t[k + 1] += P[j * 3 + 1]; t[k + 2] += P[j * 3 + 2]; t[k + 3]++; } for (let j = 0; j < n; j++) { const k = I[j] * 4; for (let a = 0; a < 3; a++) M[j * 3 + a] = t[k + a] / t[k + 3]; } g.setAttribute('mer', new THREE.BufferAttribute(M, 3));
    const k = y.kutu, R = Math.hypot(k.max.x - k.min.x, k.max.z - k.min.z) / 2, U = { renk: { value: TEMA.tas.r.map(C) }, bugun: { value: C('#ffffff') }, il: { value: -1 }, pen: { value: Math.max(8, y.adet * .07) }, iz: { value: Math.max(6, y.adet * .05) }, uc: { value: R * 1.5 }, tek: { value: -1 }, tekY: { value: 0 }, isik: { value: 0 }, olcek: { value: Math.max(1, R / 9) }, sisG: { value: 1 } };
    const mat = malzeme(U), b = new THREE.Mesh(g, mat), a = new THREE.Mesh(g, mat); b.castShadow = b.receiveShadow = true; b.customDepthMaterial = golge(U); a.scale.y = -1; b.frustumCulled = a.frustumCulled = false; b.position.set(x, 0, z); a.position.set(x, -.02, z);
    const kes = new THREE.Plane(V3(0, 1, 0), 0), c = new THREE.LineSegments(y.cizgi, new THREE.LineBasicMaterial({ color: '#c9c2b4', transparent: true, opacity: .4, clippingPlanes: [kes] })); c.position.set(x, 0, z); c.frustumCulled = false; c.renderOrder = 6; sah.add(b, a, c); return { y, U, b, a, c, kes, x, z, R, H: k.max.y, k, mz: (k.min.z + k.max.z) / 2 }; });
  // toz
  const N = 260, tg = new THREE.BufferGeometry(), to = new Float32Array(N * 3), rs = n => { const s = Math.sin(n * 127.1) * 43758.5; return s - Math.floor(s); }; for (let i = 0; i < N; i++) to.set([rs(i + 1), rs(i + 500), rs(i + 900)], i * 3); tg.setAttribute('position', new THREE.BufferAttribute(to, 3));
  const TU = { t: { value: -1 }, m: { value: V3(0, 0, 0) }, b: { value: V3(1, 1, 1) }, kr: { value: C('#fff') }, px: { value: 1 } }, toz = new THREE.Points(tg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: TU, vertexShader: 'uniform float t,px;uniform vec3 m,b;varying float al;void main(){vec3 s=position;float a=s.x*6.2832,h=1.-exp(-t*(2.2+s.y*2.));vec3 p=m+vec3(cos(a),0.,sin(a))*b*(.55+h*(.5+s.z*1.6));p.y+=h*b.y*(.1+s.y*s.y*1.1)-t*t*.02;al=t<0.?0.:(1.-smoothstep(.2,1.6+s.z*1.4,t))*smoothstep(0.,.05,t)*(.04+.11*s.y);vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=px*(.25+h*1.1)*(.4+s.z)/-v.z;}', fragmentShader: 'uniform vec3 kr;varying float al;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(kr,al*smoothstep(1.,0.,r)*smoothstep(1.,.3,r));}' })); toz.frustumCulled = false; toz.renderOrder = 8; sah.add(toz);
  const kam = new THREE.PerspectiveCamera(26, W / H, .3, 3000);
  const kc = document.createElement('canvas'), kx = kc.getContext('2d'); kc.width = W / 4; kc.height = H / 4;
  /* y: her yapı için {o:0-1, isik, cizgi}; g: gök; k: kamera {i, yon, eg, uz, hx, hy, hz, fov}; */
  function ciz(ctx, { y, g, k, toz: tz, tek, yans = .16, parla = 1, saat = 0, ayY = .172 }) {
    const A = { ...Y[k.i], ...(k.R && { R: k.R, H: k.H }) }, cx = k.cx ?? A.x + (k.hx || 0), cz = k.cz ?? A.z + A.mz + (k.hz || 0);
    Y.forEach((q, i) => { const d = y[i] || {}, o = d.o ?? -1, v = o > -.5 || (tek && tek.i === i); q.b.visible = v; q.a.visible = v && !!d.y; q.c.visible = o >= 0 && o < 1 && (d.cizgi ?? 1) > 0; q.U.il.value = o < 0 ? -1 : o * (q.y.adet + q.U.pen.value + q.U.iz.value); q.U.isik.value = d.isik || 0; q.U.tek.value = tek && tek.i === i ? tek.p : -1; q.U.tekY.value = tek ? tek.y : 0; const s = Math.max(0, Math.min(q.y.adet - 1, Math.floor(q.U.il.value - q.U.pen.value * .5))); q.kes.constant = -(q.y.yk[s] + .1); q.c.material.opacity = .5 * (d.cizgi ?? 1); });
    O.zen.value.copy(g.zen); O.uf.value.copy(g.uf); O.par.value.copy(g.par); O.yil.value = g.yil; O.ayG.value = g.ay; O.saat.value = saat; ZU.yans.value = yans;
    const sun = k.yon - .95 + (g.az || 0); O.gd.value.set(Math.sin(k.yon + Math.PI + .22), .05, Math.cos(k.yon + Math.PI + .22)); O.ay.value.set(Math.sin(k.yon + Math.PI - .10), ayY, Math.cos(k.yon + Math.PI - .16));
    gunes.color.copy(g.gr); gunes.intensity = g.gg; sah.environmentIntensity = g.or; dolgu.color.copy(g.dr); dolgu.intensity = g.dg; const R = A.R * (k.golge || 1.15), HH = A.H;
    gunes.position.set(cx + Math.sin(sun) * R * 2.2, HH * Math.min(1, g.yk) + R * g.yk, cz + Math.cos(sun) * R * 2.2); gunes.target.position.set(cx, HH * .3, cz); const sc = gunes.shadow.camera, sr = Math.hypot(R, HH / 2) * 1.12; sc.left = sc.bottom = -sr; sc.right = sc.top = sr; sc.near = .5; sc.far = R * 9 + HH * 3; sc.updateProjectionMatrix(); dolgu.position.set(cx + Math.sin(k.yon + 1.4) * R * 3, HH, cz + Math.cos(k.yon + 1.4) * R * 3);
    kandil.position.set(A.x, A.H * .22, A.z + A.k.max.z * .72); kandil.intensity = (y[k.i]?.isik || 0) * A.R * 4.2; kandil.distance = A.R * 1.6;
    kam.fov = k.fov || 26; const e = k.eg; kam.position.set(cx + Math.sin(k.yon) * k.uz * Math.cos(e), (k.hy || 0) + k.uz * Math.sin(e), cz + Math.cos(k.yon) * k.uz * Math.cos(e)); kam.up.set(0, 1, 0); kam.lookAt(cx, k.hy || 0, cz); if (k.kay) kam.setViewOffset(W, H, 0, k.kay, W, H); else kam.clearViewOffset(); kam.far = 3000; kam.updateProjectionMatrix(); O.goz.value.copy(kam.position); O.sis.value.set(k.uz * 1.25, k.uz * 5); gok.position.copy(kam.position); gok.scale.setScalar(100);
    toz.visible = !!tz && tz.t >= 0; if (toz.visible) { TU.t.value = tz.t; TU.m.value.set(tz.x + A.x, tz.y, tz.z + A.z); TU.b.value.set(...tz.b); TU.px.value = H / 2 / Math.tan(kam.fov * Math.PI / 360) * tz.boy; TU.kr.value.copy(g.tz || C('#d8c9a8')); }
    ren.toneMappingExposure = g.poz ?? 1; ren.render(sah, kam); ctx.globalCompositeOperation = 'copy'; ctx.filter = 'none'; ctx.drawImage(ren.domElement, 0, 0); ctx.globalCompositeOperation = 'source-over';
    if (parla > 0) { kx.globalCompositeOperation = 'copy'; kx.filter = 'brightness(.92) contrast(2.6) blur(7px)'; kx.drawImage(ren.domElement, 0, 0, kc.width, kc.height); kx.filter = 'none'; ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = Math.min(1, .5 * parla * (g.pr ?? .4)); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(kc, 0, 0, W, H); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
  }
  return { ciz, Y, ren };
}
// Günün ışığı, sırayla: gece sonu, seher, gündüz, ikindi, akşam, yatsı
const G = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'string' ? C(v) : v]));
const AN = [
  [0, G({ gr: '#c8d2ee', gg: 1.35, or: .15, yk: 1.7, dr: '#8794bd', dg: .4, zen: '#050812', uf: '#151c33', par: '#0e1730', yil: 1.25, ay: 1, poz: 1.12, pr: 1, tz: '#9c948c' })],
  [.16, G({ gr: '#ffc3ac', gg: 1.7, or: .2, yk: .75, dr: '#7d9be6', dg: .7, zen: '#1b2c52', uf: '#a07a72', par: '#8a5030', yil: .25, ay: 0, poz: 1, pr: .3, tz: '#e8c0a8' })],
  [.36, G({ gr: '#fff0da', gg: 2.7, or: .4, yk: 1.6, dr: '#a9c2ee', dg: .55, zen: '#2a5b8e', uf: '#a9bcc6', par: '#6a5a3a', yil: 0, ay: 0, poz: .98, pr: .12, tz: '#e8dcc0' })],
  [.58, G({ gr: '#ffd49a', gg: 2.9, or: .32, yk: 1.0, dr: '#9db6e8', dg: .5, zen: '#2b4a74', uf: '#d3a878', par: '#c07a34', yil: 0, ay: 0, poz: 1, pr: .2, tz: '#f0d0a0' })],
  [.76, G({ gr: '#ffa673', gg: 2.3, or: .2, yk: .6, dr: '#8f93d0', dg: .6, zen: '#1c2148', uf: '#a65c46', par: '#8a4624', yil: .2, ay: .3, poz: 1, pr: .4, tz: '#f0b090' })],
  [1, G({ gr: '#c8d2ee', gg: 1.35, or: .15, yk: 1.7, dr: '#8794bd', dg: .4, zen: '#050812', uf: '#151c33', par: '#0e1730', yil: 1.25, ay: 1, poz: 1.12, pr: 1, tz: '#9c948c' })]];
export function an(u) { u = Math.max(0, Math.min(1, u)); let j = 0; while (j < AN.length - 2 && u > AN[j + 1][0]) j++; const [a, A] = AN[j], [b, B] = AN[j + 1]; let f = (u - a) / (b - a); f = f * f * (3 - 2 * f); return Object.fromEntries(Object.keys(A).map(k => [k, A[k].isColor ? A[k].clone().lerp(B[k], f) : A[k] + (B[k] - A[k]) * f])); }
