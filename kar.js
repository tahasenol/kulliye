// Kar: taneler ekranın önünde ve yapının arkasında iki derinlikte süzülür, parmağın ve aşağı çekişin rüzgârıyla savrulur; örtü taşların üstünde yavaş yavaş birikir.
import * as THREE from 'three';
export const KAR_G = { value: 0 }; // örtünün kalınlığı 0-1, taş ve zemin gölgelendiricileri okur
const N = 620, ARKA = 240, SAKIN = .42; // toplam tane, yapının arkasındakiler, sakin havada görünen pay
const T = Array.from({ length: N }, (_, i) => { const z = i < ARKA ? .15 + .3 * Math.random() : .45 + .55 * Math.random() ** 1.7; return { x: Math.random() * 1.3 - .65, y: Math.random(), z, u: 0, v: 0, f: Math.random() * 6.28, w: .5 + Math.random() * 1.1, s: Math.random() }; });
const yer = new Float32Array(N * 3), hal = new Float32Array(N * 3), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(yer, 3)); g.setAttribute('hal', new THREE.BufferAttribute(hal, 3));
const U = { renk: { value: new THREE.Color('#fff') }, kenar: { value: new THREE.Color('#fff') }, guc: { value: 1 }, d: { value: 1 } };
// hal: boy (piksel), görünürlük, dönüş. Yakın taneler altı kollu yıldıza, en yakınlar yumuşak beneğe döner
const mat = () => new THREE.ShaderMaterial({ uniforms: U, transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false, vertexShader: 'attribute vec3 hal;varying vec3 vH;void main(){vH=hal;gl_Position=vec4(position.xy,0.,1.);gl_PointSize=hal.x+2.;}', fragmentShader: `uniform vec3 renk,kenar;uniform float guc,d;varying vec3 vH;
void main(){float B=vH.x+2.;vec2 p=(gl_PointCoord-.5)*B/vH.x*2.;float r=length(p),e=2./vH.x,a=1.-smoothstep(.25,1.,r);
 float buyuk=smoothstep(8.6,9.2,vH.x/d)*(1.-smoothstep(12.,13.,vH.x/d));if(buyuk>0.){float f=atan(p.y,p.x)+vH.z,k=abs(mod(f,1.0471976)-.5235988);float S=abs(sin(.5235988-k))*r,n=.045+e*.35,kol=1.-smoothstep(n,n+e,S),dal=(1.-smoothstep(n,n+e,abs(S-(r-.42)*.62)*.85))*step(.42,r)*step(r,.72);float yl=max(kol*(1.-smoothstep(.86,.98,r)),dal*.8);a=mix(a,yl*.8+.22*(1.-smoothstep(0.,.75,r)),buyuk);}
 a*=vH.y*guc;if(a<.004)discard;gl_FragColor=vec4(mix(renk,kenar,max(smoothstep(.2,.9,r),buyuk))*a,a);}` });
const nokta = (a, n, r) => { const h = new THREE.BufferGeometry(); h.setAttribute('position', g.attributes.position); h.setAttribute('hal', g.attributes.hal); h.setDrawRange(a, n); const p = new THREE.Points(h, mat()); p.frustumCulled = false; p.renderOrder = r; return p; };
export const arkaKar = nokta(0, ARKA, 1), onKar = nokta(ARKA, N - ARKA, 3);

let acik = false, guc = 0, ortu = 0, firtina = 0, cekis = 0, saat = 0, ruz = 0, dinmek = false; const P = { x: 0, y: 0, u: 0, v: 0, g: 0 };
/* v: kar yağıyor mu. hemen: örtü birikmeyi beklemeden görünsün */
export const karAc = (v, hemen) => { acik = v; if (!v) { ortu = guc = 0; KAR_G.value = 0; } else if (hemen) ortu = Math.max(ortu, hemen); };
export const karDin = v => { dinmek = v; }; // uzun süre dokunulmazsa yağış diner, örtü kalır
export const ortuNe = () => ortu, karVar = () => acik && guc > .004, karSakin = () => firtina < .06 && !cekis && P.g < .05, karSerbest = () => firtina < .02 && ortu > .995;
/* Parmak: sahne eni cinsinden yer ve hız. Geçtiği yerdeki taneleri sürükler */
export const karParmak = (x, y, u, v) => { P.x = x; P.y = y; P.u = u; P.v = v; P.g = 1; };
/* Aşağı çekiş: taneler parmakla iner, ağırlaşıp havada asılır ve yapının çevresinde dönmeye başlar; örtü taşlarla birlikte kalkar */
export function karCek(o) { const d = o - cekis; cekis = o; for (const t of T) { t.v -= d * (1.1 + 2.1 * t.z); t.u += d * (.5 - t.s) * 1.2; } if (acik && d > 0) ortu = Math.min(ortu, 1 - .96 * o); }
/* Bırakış: asılı kar yukarı savrulur, dönerek yağar, dinginleşir */
export function karSavur(k = 1) { cekis = 0; if (!acik) return; firtina = Math.max(firtina, k); ortu = Math.min(ortu, 1 - k * .98); for (const t of T) { const q = t.x, a = .55 + t.s; t.v += k * a * (1.25 - .5 * Math.abs(q)) * (.6 + t.z); t.u += k * (q * 1.5 + (t.s - .5) * 1.1) * (.5 + t.z); } }
export const karBirak = () => { cekis = 0; };
export function karAdim(dt) {
  if (!acik) return; saat += dt; const hedef = dinmek ? 0 : 1; guc += (hedef - guc) * (1 - Math.exp(-dt * (dinmek ? 1.1 : 1.6))); firtina *= Math.exp(-dt * .62); if (firtina < .01) firtina = 0; P.g *= Math.exp(-dt * 7); ruz = .05 * Math.sin(saat * .23) + .03 * Math.sin(saat * .61 + 2);
  if (!cekis) ortu = Math.min(1, ortu + dt * (.075 + .2 * firtina)); const ask = 1 - .93 * cekis, donus = cekis * .75 + firtina * 1.5;
  for (const t of T) { const dx = t.x, dy = t.y - .42, R = Math.hypot(dx, dy) + .06, on = t.z > .45 ? 1 : -1; // önden gelenler sağa, arkadakiler sola: dönüş derinlikte okunur
    const hu = (ruz + firtina * .12 * Math.sin(saat * 2.1 + t.f)) * (.5 + t.z) + .028 * Math.sin(saat * t.w + t.f) + donus * on * .34 * Math.exp(-R * R * 3.2) * (.6 + t.s * .8), hv = -(.05 + .15 * t.z) * ask * (.85 + .3 * t.s) - firtina * .08 * t.z + (cekis + firtina) * .11 * Math.sin(saat * 1.7 * t.w + t.f * 2.3 + dx * 7), y = 1 - Math.exp(-dt * (1.5 + 1.3 * (1 - t.z)) * (1 - .45 * Math.min(1, firtina)));
    t.u += (hu - t.u) * y; t.v += (hv - t.v) * y; if (P.g > .02) { const X = t.x - P.x, Y = t.y - P.y, e = Math.exp(-(X * X + Y * Y) / .017) * P.g * (.35 + .8 * t.z) * Math.min(1, dt * 14); t.u += (P.u * .85 - t.u) * e - Y * e * .9 * Math.sign(P.u || 1); t.v += (P.v * .85 - t.v) * e + X * e * .9 * Math.sign(P.u || 1); }
    t.x += t.u * dt; t.y += t.v * dt; if (t.x > .66) t.x -= 1.32; else if (t.x < -.66) t.x += 1.32; if (t.y < -.06) { t.y += 1.14; t.v = hv; } else if (t.y > 1.1) t.y -= 1.14; }
}
/* W, Y: tuval, d: bir ekran noktasındaki piksel, alt: yer çizgisi 0-1; arkadakiler oraya inince kaybolur */
export function karYaz(W, Y, d, aydinlik, alt) {
  const oran = Math.min(W, Y * 1.15) / W, kac = SAKIN + (1 - SAKIN) * Math.min(1, firtina * 1.4 + cekis * .7); U.d.value = d; U.guc.value = guc * (aydinlik ? .95 : .92); U.renk.value.set(aydinlik ? '#ffffff' : '#fbfdff').convertLinearToSRGB(); U.kenar.value.set(aydinlik ? '#6685aa' : '#dfe8f6').convertLinearToSRGB();
  T.forEach((t, i) => { const j = i * 3, boy = t.z > .965 ? 15 : t.z > .925 ? 10.5 : t.z < .45 ? 1.4 + 2.6 * t.z : 2.2 + 4.6 * ((t.z - .45) / .475) ** 1.8, y = t.y, k = Math.max(0, Math.min(1, (kac - t.s) * 9)), hiz = Math.min(1, Math.hypot(t.u, t.v) * .5); yer[j] = t.x * 2 * Math.max(1, oran); yer[j + 1] = y * 2 - 1; hal[j] = boy * d; hal[j + 1] = k * (t.z > .965 ? .26 : t.z > .925 ? .75 : t.z < .45 ? .4 + 1.0 * t.z : .55 + .45 * t.z) * Math.min(1, (1 - y) * 7) * Math.min(1, Math.max(0, i < ARKA ? (y - alt) * 9 : y * 6)) * (1 - .25 * hiz); hal[j + 2] = t.f + saat * (t.s - .5) * .9; });
  g.attributes.position.needsUpdate = g.attributes.hal.needsUpdate = true;
}
