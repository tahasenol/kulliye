// Temaların manzarası: ufuk, vakte göre renkler ve yapının önündeki su, ova ya da bulut. Resim dosyası kullanılmaz.
// Ufuk pahalıdır ama durur: bir kez çizilip dokuya alınır (ufukCiz), her karede yalnız önündeki su ya da bulut akar. Hareketsiz diyarlarda zemin de dokudadır, orada sürekli çizim gerekmez.
import * as THREE from 'three';
import { BOGAZ, KOYU, ACIK, tamEkran } from './bogaz.js';
const TUR = 6.4, C = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), kar3 = (a, b, p) => a.map((v, i) => v + (b[i] - v) * p), HEX = c => '#' + c.map(v => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, '0')).join('');
const U = { yansi: { value: null }, uf: { value: null }, ty: { value: 0 }, boy: { value: new THREE.Vector2() }, birim: { value: 1 }, ufuk: { value: .5 }, t: { value: 0 }, kay: { value: 0 }, ters: { value: new THREE.Matrix4() }, su: { value: 0 }, olc: { value: 1 }, kar: { value: 0 }, lamba: { value: 0 }, acik: { value: 0 }, ...Object.fromEntries(['uzak', 'yakin', 'su1', 'su2', 'pirilti', 'kopru'].map(k => [k, { value: new THREE.Color() }])) };

/* Gündüz renkleri [uzak, yakın, ufuktaki zemin, öndeki zemin, ışıltı, vurgu]; vakit bunların üstüne kendi ışığını ve pusunu koyar */
const DOGA = {
  karadeniz: ['#6f9188', '#1f4a3a', '#c3d2cf', '#5d7f7c', '#f2f7f4', '#2f5a44'], harput: ['#a88a78', '#8a5f45', '#c09a72', '#7a5638', '#ffe0b0', '#6b4a38'],
  medine: ['#b08f88', '#94685a', '#d9cbbd', '#a59a90', '#fff6e6', '#6f7a52'], japon: ['#93a69a', '#4a6a4c', '#a9b8b0', '#33484a', '#f4f6ee', '#b5392e'], halic: ['#6c7f9c', '#3a4a66', '#6d93b0', '#17374f', '#ffe6b8', '#50617e'],
  babur: ['#b59a94', '#4f5a44', '#d8b9a8', '#4d6a72', '#ffe9d2', '#a4533f'],
};
const ISIK = { sabah: [[1, .8, .86], .62, '#93748a', .45], gunduz: [[.95, 1, 1.05], .7, '#5f8fac', 0], ikindi: [[1.08, .95, .76], .74, '#a5917c', 0], aksam: [[1.04, .68, .62], .56, '#a8685e', .75], gece: [[.46, .56, .95], .38, '#2a3f6d', 1] };
const ISIKA = { sabah: [[1.05, .95, .97], 1.12, '#efcfc8', .1], gunduz: [[1, 1.02, 1.04], 1.18, '#cde2ee', 0], ikindi: [[1.08, 1.01, .9], 1.16, '#eedfc2', 0], aksam: [[1.1, .9, .85], 1.04, '#efbf9f', .3], gece: [[.72, .8, 1.12], .92, '#a4b0d8', .85] };
const vakitRenk = (ad, gok, acik) => { if (!DOGA[ad]) return (acik ? ACIK : KOYU)[gok]; const [t, g, pus, l] = (acik ? ISIKA : ISIK)[gok], P = C(pus), S = acik ? [.6, .42, .62, .34, .1, .34] : [.5, .16, .5, .1, 0, .12]; return [...DOGA[ad].map((h, i) => HEX(kar3(C(h).map((v, j) => v * (i === 4 ? 1 : t[j] * g)), P, S[i]))), l]; };

const ORTAK = `
uniform sampler2D yansi,uf;uniform vec2 boy;uniform float birim,ufuk,ty,t,kay,su,olc,kar,lamba,acik;uniform mat4 ters;uniform vec3 uzak,yakin,su1,su2,pirilti,kopru;
const float TUR=${TUR.toFixed(1)};
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return n2(p)*.52+n2(p*2.1+7.)*.27+n2(p*4.3+3.)*.14+n2(p*8.7)*.07;}
float kt(vec2 p,vec2 o,vec2 b,float px){vec2 d=abs(p-o)-b;return 1.-smoothstep(-px*.5,px*.5,max(d.x,d.y));}
float cz(float d,float w,float px){return step(1e-5,w)*clamp((w*.5-abs(d))/px+.5,0.,1.);}
float dr(vec2 p,float r,float px){return 1.-smoothstep(-px*.5,px*.5,length(p)-r);}
float alti(float y,float s,float px){return 1.-smoothstep(s-px*.5,s+px*.5,y);}
void koy(inout vec4 c,vec3 r,float a){a=clamp(a,0.,1.);c=vec4(mix(c.rgb,r,a),c.a+(1.-c.a)*a);}
// sivri külahlı ince minare ve kubbeli yapı siluetleri; s ölçek
float minr(vec2 q,float h,float w,float px){return max(kt(q,vec2(0.,h*.4),vec2(w,h*.4),px),max(kt(q,vec2(0.,h*.6),vec2(w*1.9,h*.012),px),step(h*.8,q.y)*cz(q.x,2.6*w*max(0.,1.-(q.y-h*.8)/(h*.2)),px)*step(q.y,h)));}
float kubb(vec2 q,float r,float k,float px){return step(0.,q.y)*(1.-smoothstep(-px*.5,px*.5,length(vec2(q.x,q.y/k))-r));}
float camii(vec2 q,float px){float a=kt(q,vec2(0.,.12),vec2(.42,.12),px);a=max(a,kt(q,vec2(0.,.27),vec2(.25,.05),px));a=max(a,kubb(q-vec2(0.,.31),.21,.9,px));a=max(a,kubb(q-vec2(.25,.22),.12,.9,px));a=max(a,kubb(q-vec2(-.25,.22),.12,.9,px));a=max(a,cz(q.x,.014,px)*step(q.y,.56)*step(.3,q.y));for(int i=0;i<4;i++){float x=i==0?-.47:i==1?.47:i==2?-.36:.36;a=max(a,minr(q-vec2(x,0.),i<2?.74:.66,.014,px));}return a;}
// dağınık pencere ışıkları
void isikl(inout vec4 c,vec2 p,vec2 G,float sik,float ust,float px){if(lamba<.02)return;vec2 h=floor(p/G),o=(fract(p/G)-.5-.5*(vec2(h2(h+3.),h2(h+8.))-.5))*G;float r=.0012+px*.42;koy(c,mix(vec3(1.,.72,.4),vec3(1.,.92,.78),h2(h+1.)),lamba*step(1.-sik,h2(h))*step(p.y,ust)*step(.002,p.y)*exp(-dot(o,o)/(r*r))*(.25+.65*h2(h+5.)));}
// dağ yüzü: ışık alan ve gölgede kalan yamaçlar, -1..1
float yamac(vec2 p,float F){vec2 q=vec2(p.x*F,p.y*F*.55);q.x+=.9*p.y*F*(n2(vec2(p.x*F*.33,3.))-.5)*2.;float a=n2(q)*.6+n2(q*2.3+4.)*.3+n2(q*5.+9.)*.16,o=n2(q+vec2(.22,.1))*.6+n2(q*2.3+4.+vec2(.22,.1))*.3+n2(q*5.+9.+vec2(.22,.1))*.16;return clamp((a-o)*7.,-1.,1.);}
float ladin(float b,float F,float s){float x=b*F,i=floor(x),r=h2(vec2(i,s)),f=abs(fract(x)-.5)*2.;return (.35+.65*r)*max(0.,1.-f*(1.05+.4*r));}
`;
const UFUK = {
  ortakoy: BOGAZ.ufuk,
  karadeniz: `for(int k=0;k<5;k++){float K=float(k),q=K/4.,F=mix(3.,2.,q);float s=mix(.235,.012,pow(q,.75))+(.05-.03*q)*sin(f*F+K*2.3)+(.022-.008*q)*sin(f*(F+4.)+K*1.7)+.008*sin(f*17.+K);s+=mix(.006,.052,q*q)*max(ladin(b,mix(120.,34.,q),K),.8*ladin(b+.31,mix(90.,25.,q),K+9.));vec3 r=mix(uzak,yakin,q*q*.9+.05);r*=1.+(.10+.05*q)*yamac(vec2(b,y),18.);{float F2=mix(210.,90.,q);r*=1.+.2*(n2(vec2(b*F2*1.25,y*F2*.95+K))-.5)+.16*(n2(vec2(b*F2*.4,y*F2*.5+K))-.5);}r=mix(r,vec3(.86,.9,.95)*(.5+.5*acik),kar*.42*smoothstep(.3,.7,n2(vec2(b*150.,y*120.+K))*.6+n2(vec2(b*22.,y*30.+K))*.4));koy(c,r,alti(y,s,px));
  float z=mix(.13,-.03,q)+.03*sin(f*3.+K*2.);float m=exp(-pow((y-z)/mix(.05,.032,q),2.))*smoothstep(.28,.72,fb(vec2(b*3.4+K*5.+t*.012*(1.+q),y*13.+K)));koy(c,su1,m*(.92-.25*q)*step(y,s+.02));}if(sade<.5&&acik<.5){float bl=smoothstep(.48,.78,fb(vec2(b*2.1-t*.006,y*7.+3.)))*smoothstep(.12,.24,y)*(1.-smoothstep(.36,.56,y));koy(c,mix(su1,uzak,.35),bl*.42);}c.rgb=mix(c.rgb,su1,.75*exp(-max(y,0.)*22.));`,
  harput: `for(int k=0;k<4;k++){float K=float(k),q=K/3.;float s=mix(.12,.02,q)+(.028-.012*q)*sin(f*(2.+K)+K*2.)+.014*sin(f*(6.+K)+K)+.03*(1.-q)*fb(vec2(b*7.,K*3.));float bk=0.;
  if(k==1){float t0=.105*exp(-pow((b-.40)/.13,4.))+.085*exp(-pow((b+1.9)/.2,4.));s+=t0;vec2 p2=vec2(b-.40,y);float H=s+.0;float w=step(abs(p2.x),.105);bk=w*step(y,H+.022+.006*step(.5,fract(b*90.)));bk=max(bk,kt(p2,vec2(-.07,H+.022),vec2(.016,.03),px));bk=max(bk,kt(p2,vec2(.012,H+.03),vec2(.02,.034),px));bk=max(bk,kt(p2,vec2(.09,H+.018),vec2(.013,.028),px));}
  vec3 r=mix(uzak,yakin,q);r*=1.+.13*yamac(vec2(b,y),mix(26.,14.,q));koy(c,mix(r,kopru,.5),bk);koy(c,r,alti(y,s,px));koy(c,su1,.35*(1.-q*.6)*exp(-pow((y-s*.35)/.03,2.))*step(y,s));}isikl(c,vec2(b,y),vec2(.013,.007),.34,.035,px);c.rgb=mix(c.rgb,su1,.4*exp(-max(y,0.)*30.));`,
  medine: `for(int k=0;k<4;k++){float K=float(k),q=K/3.,j=abs(n2(vec2(b*(9.+K*3.),K*4.))-.5)*.09*(1.-.5*q)+.045*fb(vec2(b*(16.+K*4.),K));float s=mix(.15,.0,q)+(.045-.022*q)*sin(f*(2.+K)+K*2.4+.8)+j;vec3 r=mix(uzak,yakin,q*.85);r*=1.+.2*yamac(vec2(b+K,y),mix(26.,16.,q));koy(c,r,alti(y,s,px));koy(c,su1,.5*(1.-.5*q)*exp(-pow((y-s*.2)/.035,2.))*step(y,s));}
  // hurmalık
  {for(int k=0;k<2;k++){float F=k==0?13.:8.,x=b*F+float(k)*.4,i=floor(x),r=h2(vec2(i,6.+float(k)));if(r>.35){float h=(k==0?.045:.075)*(.7+.5*r);vec2 q=vec2((fract(x)-.5-.3*(r-.6))/F,y);float a=cz(q.x-.004*sin(y*40.),.0035,px)*step(y,h)*step(0.,y);vec2 d=q-vec2(0.,h);float L=length(d),w=atan(d.y+.35*abs(d.x)*abs(d.x)/.012,d.x),yp=.5+.5*cos(w*9.);a=max(a,step(L,.026)*smoothstep(.45,.7,yp)*(1.-smoothstep(.016,.026,L)));koy(c,mix(kopru*.6,uzak,k==0?.45:.15),a);}}}
  isikl(c,vec2(b,y),vec2(.014,.007),.4,.02,px);c.rgb=mix(c.rgb,su1,.55*exp(-max(y,0.)*30.));`,
  japon: `float s0=.17+.04*sin(f*2.+1.)+.025*sin(f*5.)+.012*ladin(b,60.,3.);koy(c,mix(uzak,su1,.35),alti(y,s0,px)*.6);koy(c,su1,.6*exp(-pow((y-.06)/.06,2.)));
  // bambu korusu: üç derinlik, aralarında sis
  for(int k=0;k<4;k++){float K=float(k),q=K/3.,F=mix(74.,17.,q),x=b*F+K*3.1,i=floor(x),R=h2(vec2(i,K)),W=mix(.0024,.0115,q)*(.7+.5*R),X=(fract(x)-.5+.4*(R-.5))/F+.03*(R-.5)*y;float ust=.34+.2*R;vec3 r=mix(mix(uzak,su1,.4),yakin,.15+.75*q);r=mix(r,r*1.35+vec3(.03,.05,0.),.4*R);float a=step(.25+.25*q,R)*cz(X,W,px)*step(0.,y)*(1.-smoothstep(ust-.12,ust,y));float bo=fract(y*mix(24.,11.,q)+R*7.);koy(c,r*mix(1.2,.72,smoothstep(-W*.5,W*.5,X))*(1.-.45*smoothstep(.93,.97,bo)),a);
  float yF=mix(60.,26.,q);vec2 yq=vec2(b*yF+K*9.,y*yF*.9);float yk1=fb(yq*.34),yv=n2(vec2(yq.x*2.6+yq.y*2.2,yq.y*1.1-yq.x*.9)),yv2=n2(vec2(yq.x*2.8-yq.y*2.4,yq.y*1.1+yq.x)+17.);float yg=smoothstep(.10,.34,y)*(1.-smoothstep(.36,.56,y));koy(c,r*(.82+.5*yv),smoothstep(.50,.62,max(yv,yv2)*.62+yk1*.62*yg)*yg*.78);koy(c,su1,(.42-.09*K)*exp(-pow((y-.03)/.06,2.))+.3*(1.-q)*smoothstep(.45,.75,fb(vec2(b*3.+t*.012+K,y*9.)))*exp(-y*7.));}
  // kıyıda akçaağaçlar ve çalılar
  {float s=.02+.03*fb(vec2(b*11.,3.))+.045*smoothstep(.45,.8,n2(vec2(b*5.,9.)));float n=fb(vec2(b*60.,y*70.));koy(c,mix(kopru,yakin,smoothstep(.42,.5,n2(vec2(b*5.+2.,1.))))*(.45+.55*n+.4*n2(vec2(b*190.,y*210.))),alti(y,s+.016*n2(vec2(b*120.,2.)),px*2.));}c.rgb=mix(c.rgb,su1,.45*exp(-max(y,0.)*26.));`,
  halic: `float s0=.052+.022*sin(f*2.+.4)+.012*sin(f*5.+2.),s1=.02+.014*sin(f*3.+2.4)+.006*sin(f*8.);float te=.055*exp(-pow((b-.36)/.26,2.))+.045*exp(-pow((b+1.15)/.35,2.))+.05*exp(-pow((b-2.2)/.4,2.));s0+=te;float ev0=.012*h2(vec2(floor(b*70.),1.)),ev1=.014*h2(vec2(floor(b*46.),2.))+.004*step(.5,h2(vec2(floor(b*92.),5.)));
  float a=0.;for(int i=0;i<4;i++){float X=i==0?.36:i==1?-.37:i==2?-1.3:2.15,s=i==0?.23:i==1?.17:i==2?.25:.24;float T=.05+.012*sin(X/TUR*12.566+.4);T+=.055*exp(-pow((X-.36)/.26,2.))+.045*exp(-pow((X+1.15)/.35,2.))+.05*exp(-pow((X-2.2)/.4,2.));a=max(a,camii(vec2(b-X,y-T+.012)/s,px/s));}
  vec3 u=mix(uzak,kopru,.35);koy(c,u,max(a,alti(y,s0+ev0,px)));{vec2 q=vec2(b-1.2,y);float g=max(kt(q,vec2(0.,.07),vec2(.017,.07),px),step(.14,y)*cz(q.x,.046*max(0.,1.-(y-.14)/.045),px));g=max(g,kt(q,vec2(0.,.128),vec2(.0195,.003),px));koy(c,mix(uzak,yakin,.5),g);}
  koy(c,mix(c.rgb,vec3(1.,.8,.5),.5),lamba*a*.5*exp(-pow((y-.12)/.05,2.)));koy(c,mix(uzak,yakin,.6),alti(y,s1+ev1,px));isikl(c,vec2(b,y),vec2(.0098,.0078),.42,max(s0+ev0,s1+ev1)-.004,px);c.rgb=mix(c.rgb,su1,(.34-.2*lamba)*exp(-max(y,0.)*26.));`,
  babur: `// uzak ova ve alçak tepeler
  for(int k=0;k<2;k++){float K=float(k);float s=mix(.082,.05,K)+(.016-.006*K)*sin(f*(3.+K*2.)+K*2.+1.)+.008*sin(f*9.+K);vec3 r=mix(uzak,su1,.5-.2*K);koy(c,r*(1.+.07*yamac(vec2(b,y),20.)),alti(y,s,px));koy(c,su1,.5*exp(-pow((y-.02)/.03,2.))*step(y,s));}
  // karşı kıyıda beyaz türbe: soğan kubbe, dört minare, kızıl kapı köşkleri
  for(int i=0;i<2;i++){float X=i==0?.385:-1.75,s=i==0?.22:.2;vec2 q=(vec2(b-X,y-.018))/s;float P=px/s;if(abs(q.x)<1.1&&q.y<1.&&q.y>-.1){vec3 mr=mix(pirilti,uzak,.18+.34*step(.95,lamba))*(.80+.2*smoothstep(.25,-.3,q.x)),go=mix(mr,uzak*.62,.62);vec4 d=c;
   koy(c,mix(mr,kopru,.25),kt(q,vec2(0.,.03),vec2(.62,.03),P));koy(c,mr*.94,kt(q,vec2(0.,.10),vec2(.54,.045),P));koy(c,mr,kt(q,vec2(0.,.265),vec2(.29,.125),P));koy(c,mr*1.03,kt(q,vec2(0.,.285),vec2(.105,.155),P));
   for(int j=0;j<5;j++){float J=float(j)-2.;if(j==2){vec2 e=q-vec2(0.,.15);koy(c,go,step(0.,e.y)*cz(e.x,.132*sqrt(max(0.,1.-pow(max(0.,(e.y-.10)/.13),1.6)))*step(e.y,.23),P));}else for(int m=0;m<2;m++){vec2 e=q-vec2(abs(J)>1.5?sign(J)*.245:sign(J)*.155,.155+.115*float(m));koy(c,go,step(0.,e.y)*cz(e.x,.054*sqrt(max(0.,1.-pow(max(0.,(e.y-.04)/.045),1.6)))*step(e.y,.085),P));}}
   for(int j=0;j<3;j++){vec2 e=q-vec2(j==0?0.:j==1?-.2:.2,.39);float R=j==0?.135:.052,T=e.y/R;koy(c,mr*.97,kt(e,vec2(0.,R*.3),vec2(R*.84,R*.32),P));T=(T-.6)/2.1;float w=T<0.||T>1.?0.:R*(T<.24?mix(.84,1.,sin(T/.24*1.5708)):pow(max(0.,1.-pow((T-.24)/.76,1.5)),.85));koy(c,mr*(1.06-.3*smoothstep(-.2,1.,e.x/R)),step(1e-4,w)*alti(abs(e.x),w,P));koy(c,mr,cz(e.x,R*.1,P)*step(e.y,R*3.05)*step(R*2.5,e.y));}
   for(int j=0;j<4;j++){float x=j==0?-.5:j==1?.5:j==2?-.4:.4,h=j<2?.56:.5;vec2 e=q-vec2(x,.14);float w=.026*(1.-.25*e.y/h);koy(c,mr*(j<2?1.:.92),step(0.,e.y)*step(e.y,h)*alti(abs(e.x),w,P));for(int m=1;m<4;m++)koy(c,mr*.82,kt(e,vec2(0.,h*float(m)/3.),vec2(.036,.008),P));koy(c,mr,kubb(e-vec2(0.,h+.008),.027,1.7,P));}
   koy(c,vec3(1.,.82,.56),lamba*.16*step(.001,c.a)*(1.-step(length(c.rgb-d.rgb),.02)));}
  }
  // kızıl kale: burçlu uzun sur, üstünde köşkler
  {float t=exp(-pow((b+.50)/.27,8.))+exp(-pow((b-1.6)/.55,8.));if(t>.3){float u=b*9.,r=abs(fract(u)-.5),S=.062+.022*step(r,.13);float di=.0045*step(.5,fract(b*130.));vec3 k2=mix(kopru,uzak,.42);k2*=.9+.16*smoothstep(.13,-.13,fract(u)-.5)*step(r,.13);koy(c,k2,alti(y,S+di,px));koy(c,mix(k2,pirilti,.3),cz(y-S+.012,.0022,px));vec2 e=vec2((fract(u)-.5)/9.,y-S);koy(c,k2,kt(e,vec2(0.,.011),vec2(.010,.0025),px)*step(r,.13));for(int j=0;j<3;j++)koy(c,k2,cz(e.x-float(j-1)*.0075,.0022,px)*step(0.,e.y)*step(e.y,.012));koy(c,mix(k2,pirilti,.55),kubb(e-vec2(0.,.013),.0095,1.5,px));}}
  // mango korusu ve palmiyeler
  for(int k=0;k<3;k++){float K=float(k),F=mix(34.,20.,K/2.),i=floor(b*F),s=.010+.004*K,dd=0.;for(int j=-1;j<2;j++){float I=i+float(j),q=h2(vec2(I,21.+K)),R=(.56+.34*q)/F,d=(b-(I+.5+.6*(h2(vec2(I,31.+K))-.5))/F)/R;if(abs(d)<1.){float t=.006+.003*K+R*(.55+.75*q)*pow(1.-d*d,.5);if(t>s){s=t;dd=d;}}}s=s*(k==2?.72:1.)+.0035*n2(vec2(b*F*9.,K));
   float yp=n2(vec2(b*210.,y*240.+K*9.))*.6+n2(vec2(b*90.,y*110.+K))*.4;vec3 r=mix(mix(uzak,su1,.25),yakin,.38+.27*K);r*=.80-.16*dd+.30*smoothstep(s-.03,s,y)+.42*(yp-.5);koy(c,r,alti(y,s,px*1.4));koy(c,su1,.36*(1.-.3*K)*exp(-pow((y-.004)/.010,2.)));}
  for(int k=0;k<2;k++){float F=k==0?7.:4.3,x=b*F+float(k)*.37,i=floor(x),r=h2(vec2(i,11.+float(k)));if(r>.5){float h=(k==0?.06:.085)*(.7+.5*r);vec2 q=vec2((fract(x)-.5-.3*(r-.6))/F,y);float a=cz(q.x-.006*sin(y*26.+r*6.),.0032,px)*step(y,h)*step(0.,y);vec2 d=q-vec2(.006*sin(h*26.+r*6.),h);float L=length(d),w=atan(d.y+.35*d.x*d.x/.012,d.x),yp=.5+.5*cos(w*9.);a=max(a,step(L,.026)*smoothstep(.45,.7,yp)*(1.-smoothstep(.015,.026,L)));koy(c,mix(yakin*.7,uzak,k==0?.4:.15),a);}}
  // akşamüstü sürüleri
  if(lamba<.9)for(int i=0;i<9;i++){float I=float(i);vec2 o=vec2(.05+.035*I-.02*mod(I,3.),.33+.018*sin(I*2.1)+.009*I);vec2 q=vec2(b,y)-o;float s=.0062*(.7+.5*h2(vec2(I,2.)));koy(c,yakin*.6,(1.-smoothstep(px*.4,px*1.5,abs(q.y-s*.7*sin(min(1.,abs(q.x)/s)*2.4)+s*.3)))*step(abs(q.x),s)*.75);}
  isikl(c,vec2(b,y),vec2(.012,.007),.3,.03,px);c.rgb=mix(c.rgb,su1,(.5-.2*lamba)*exp(-max(y,0.)*34.));`,
};
/* Ufkun önündeki zemin. D: ufuktan aşağı, w: dünyadaki yer, n: dalga; c rengi, pay: yansıma payı */
const SU = { ortakoy: 'su', karadeniz: 'bulut', harput: 'toprak', medine: 'tas', japon: 'gol', halic: 'su', babur: 'gol' }, DURUR = { toprak: 1, tas: 1 };
// Harput ovasında tarlalar
const HARPUT = `{vec2 k=mat2(.94,.34,-.34,.94)*w*vec2(.085,.16)+(vec2(fb(w*.05),fb(w*.05+9.))-.5)*1.6;vec2 i=floor(k),f2=fract(k);float r=h2(i),e2=min(min(f2.x,1.-f2.x)*1.9,min(f2.y,1.-f2.y)),u2=1.-smoothstep(.02,.22,length(fwidth(k)));c*=mix(1.,.80+.42*r,u2);c=mix(c,c*vec3(.84,.98,.70),step(.72,h2(i+4.))*.8*u2);c*=mix(1.,.74,(1.-smoothstep(.015,.05,e2))*u2);}`;
const ZEMIN = {
  su: g => `vec2 q1=w*mat2(.8,.6,-.6,.8)*.95+vec2(t*.20,-t*.13),q2=w*mat2(.6,-.8,.8,.6)*2.3+vec2(-t*.30,t*.22),q3=w*5.6+vec2(t*.5,t*.36);vec2 n=${g}*(.42*(vec2(n2(q1),n2(q1+19.))-.5)+.5*(vec2(n2(q2),n2(q2+37.))-.5)+.42*uz*(vec2(n2(q3),n2(q3+53.))-.5));
 float k=smoothstep(0.,.30,D);vec3 c=mix(su1,su2,1.-pow(1.-clamp(D/.78,0.,1.),1.9));c*=1.+n.y*mix(.2,.72,k)*(1.-.5*acik);c+=su1*max(0.,n.x+n.y-.16)*.42*k*(1.-.6*acik);
 {vec4 m=uz2(vec2(x+n.x*mix(.006,.05,k),D*1.12+n.y*mix(.006,.07,k)));float K=(.66-.2*acik)*(1.-smoothstep(.02,.40,D));c=c*(1.-m.a*K)+m.rgb*K;}float pay=1.;`,
  bulut: () => `vec2 q=w*vec2(.075,.1);float a=fb(q+vec2(t*.010,-t*.006)),e=n2(q*2.6+vec2(-t*.016,t*.01)+a*2.4)*.65+n2(q*5.6+a*3.)*.35,n1=a*.62+e*.38;vec2 n=vec2(0.);float ys=n2(q*2.6+vec2(-t*.016,t*.01)+a*2.4+vec2(-.3,-.24))*.65+n2(q*5.6+a*3.+vec2(-.3,-.24))*.35;vec3 c=mix(su2,su1,smoothstep(.24,.62,n1));c*=1.+(e-ys)*.55*(1.-.45*acik);c=mix(c,pirilti*mix(.62,1.,acik)*(.55+su1),.34*smoothstep(.52,.78,n1)*(1.-lamba*.7));c=mix(su1,c,smoothstep(0.,.10,D));float pay=0.;`,
  tas: () => `vec2 n=(vec2(n2(w*.9),n2(w*.9+9.))-.5)*.10;vec2 K=vec2(2.6),j=w+vec2(mod(floor(w.y/K.y),2.)*K.x*.5,0.),h=floor(j/K);vec2 e2=K*.5-abs(fract(j/K)-.5)*K;float e=min(e2.x,e2.y),dz=smoothstep(.02,.05+fw*1.2,e);vec3 c=mix(su1,su2,smoothstep(0.,.5,D));float gor=1.-smoothstep(.5,2.4,fw);c*=1.+gor*((h2(h)-.5)*.2+.12*(fb(w*1.6+h2(h)*20.)-.5));c*=mix(1.,mix(.72,1.,dz),gor);c=mix(c,vec3(.8,.85,.93)*(.4+.6*acik),kar*.7*smoothstep(.42,.6,fb(w*.35)));vec4 m=manzara(vec2(x-kay,D*1.1),px*3.,1.);c=mix(c,m.rgb,m.a*.3*(1.-smoothstep(.0,.2,D)));float pay=.62*dz;`,
  toprak: () => `vec2 n=vec2(0.);float a=fb(w*.07),e=fb(w*.3),g=fb(w*2.1),yk2=1.-smoothstep(.25,1.4,fw);vec3 c=mix(su1,su2,smoothstep(0.,.55,D)*.85+.15*a);${HARPUT} c*=1.+(e-.5)*.32;c*=1.+(g-.5)*.5*yk2;float ot=smoothstep(.60,.72,n2(w*1.9)*.6+n2(w*.5)*.4)*(1.-smoothstep(.4,2.,fw));c=mix(c,mix(yakin,su2,.4)*.62,ot*.6);c=mix(c,vec3(.8,.85,.93)*(.4+.6*acik),kar*.8*smoothstep(.36,.62,e+.1*g));c=mix(su1,c,smoothstep(0.,.07,D));float pay=0.;`,
};
const KENAR = 'm*=(1.-smoothstep(.93,1.,uv.y))*(1.-.74*smoothstep(.44,.14,uv.x)*smoothstep(.08,.15,y));';
const zeminG = tur => `vec4 A=ters*vec4(uv*2.-1.,-1.,1.),B=ters*vec4(uv*2.-1.,1.,1.);vec3 a3=A.xyz/A.w,b3=B.xyz/B.w;vec3 w3=mix(a3,b3,clamp((a3.y-su)/(a3.y-b3.y),0.,1.));vec2 w=w3.xz/olc;float D=-y,yk=smoothstep(.0,.5,D),fw=length(fwidth(w)),uz=1.-smoothstep(.05,.9,fw);
 ${ZEMIN[tur === 'gol' ? 'su' : tur](tur === 'gol' ? '.34' : '1.')}
 ${tur === 'bulut' || tur === 'toprak' ? '' : `vec4 r=vec4(0.);vec2 yy=vec2(n.x*.022,n.y*.046)*mix(.6,1.,yk)*birim/boy;for(int i=0;i<3;i++)r+=texture2D(yansi,uv+yy*(.6+.4*float(i))+vec2(0.,(float(i)-1.)*.0035));r/=3.;c=c*(1.-r.a*(.72-.12*acik)*pay)+r.rgb*(.66+.02*acik)*pay;`}
 ${tur === 'su' || tur === 'gol' ? `float pi=n2(w*3.4+vec2(t*.45,-t*.3))*n2(w*7.1+vec2(-t*.5,t*.62)),yol=exp(-pow((x-.27)/mix(.09,.2,D/.7),2.))+.35*exp(-pow((x+.42)/.12,2.));float gl=smoothstep(.36,.6,pi)*yol*(1.-r.a*.8)*(1.-smoothstep(.45,.95,D));c=mix(c,pirilti,clamp(gl*${tur === 'gol' ? '.3' : '.72'}+(1.-uz)*yol*.16,0.,1.)*(.85-.25*acik));` : ''}
 c=mix(c,su1,.5*exp(-D*70.));`;
const BAS = 'vec2 uv=gl_FragCoord.xy/boy;float px=1./birim,x=(gl_FragCoord.x-boy.x*.5)*px,y=(gl_FragCoord.y-boy.y*ufuk)*px;';
// dokuya: ufuk, hareketsiz diyarda zeminle birlikte
const ufukG = ad => `${ad === 'ortakoy' ? BOGAZ.on : ''}vec4 manzara(vec2 p,float px,float sade){vec4 c=vec4(0.);float b=mod(p.x+TUR*.5,TUR)-TUR*.5,f=b/TUR*6.2831853,y=p.y;${UFUK[ad]}return c;}
void main(){${BAS}if(y>=0.){vec4 m=manzara(vec2(x-kay,y),px,0.);gl_FragColor=vec4(m.rgb*m.a,m.a);return;}
 ${DURUR[SU[ad]] ? zeminG(SU[ad]) + 'gl_FragColor=vec4(c,1.);' : 'gl_FragColor=vec4(0.);'}}`;
// ekrana: saklanan ufuk, önünde akan zemin
const onG = ad => `vec4 uz2(vec2 p){vec2 q=vec2(p.x*birim/boy.x+.5,max(p.y*birim/boy.y,ty)+ufuk);return texture2D(uf,q)*(1.-smoothstep(.93,1.,q.y));}
void main(){${BAS}if(y>=0.){vec4 m=texture2D(uf,vec2(uv.x,max(uv.y,ufuk+ty)));${KENAR}gl_FragColor=m;return;}
 ${DURUR[SU[ad]] ? 'vec3 c=texture2D(uf,uv).rgb;' : zeminG(SU[ad])}float al=smoothstep(0.,.2,uv.y);gl_FragColor=vec4(c*al,al);}`;
const yap = (g, o) => new THREE.ShaderMaterial({ uniforms: U, depthTest: false, depthWrite: false, vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: ORTAK + g, ...o });
const mats = new Map(), matAl = ad => { if (!mats.has(ad)) mats.set(ad, [yap(ufukG(ad), { blending: 0 }), yap(onG(ad), { transparent: true, premultipliedAlpha: true })]); return mats.get(ad); };
export const kiyi = tamEkran(null); kiyi.renderOrder = 0;
const ufukQ = tamEkran(null), ufukS = new THREE.Scene(); ufukS.add(ufukQ);
export const suSaat = t => { U.t.value = t; };
/* ad: temanın manzarası, W, Y: tuval, yon: bakış, kam: kamera, su: suyun yüksekliği, R: yapının yarıçapı, ufuk: kıyı çizgisi 0-1, yansi: yapının baş aşağı resmi */
export function manzaraKur(ad, { W, Y, gok, acik, yon, kam, su, R, ufuk, yansi, kar }) {
  const p = vakitRenk(ad, gok, acik); ['uzak', 'yakin', 'su1', 'su2', 'pirilti', 'kopru'].forEach((k, i) => U[k].value.set(p[i]).convertLinearToSRGB()); U.lamba.value = p[6]; U.acik.value = +acik; U.kar.value = kar; U.boy.value.set(W, Y); U.birim.value = Math.min(W, Y * 1.15); U.ufuk.value = ufuk; U.kay.value = (yon - .62) / Math.PI / 2 * TUR; U.ters.value.multiplyMatrices(kam.matrixWorld, kam.projectionMatrixInverse); U.su.value = su; U.olc.value = R / 14; U.yansi.value = yansi; [ufukQ.material, kiyi.material] = matAl(ad);
}
/* Ufku b kat küçük çizer; çağıran onu dokuya alıp ufukVer ile geri verir */
export function ufukCiz(ren, kam, W, Y, b) { const w = Math.floor(W / b), y = Math.floor(Y / b), v = U.birim.value; U.boy.value.set(w, y); U.birim.value = v / b; ren.setViewport(0, 0, w, y); ren.render(ufukS, kam); ren.setViewport(0, 0, W, Y); U.boy.value.set(W, Y); U.birim.value = v; return [w, y]; }
export const ufukVer = t => { U.uf.value = t; U.ty.value = 1 / t.image.height; };
export const yansir = ad => SU[ad] !== 'bulut' && SU[ad] !== 'toprak';
/* Manzara kendi başına kıpırdıyor mu */
export const akar = T => !!T.su && !DURUR[SU[T.eser || 'ortakoy']];
