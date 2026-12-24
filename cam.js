const rm = matchMedia('(prefers-reduced-motion:reduce)'), off = () => rm.matches || document.hidden;
/* Cam sekme çubuğu: damla parmağı yayla izler, hızlandıkça uzar, bırakınca en yakın sekmeye oturur. Konum tek bir yay ile hesaplanır, yalnız transform yazılır. */
export function cam(box,sec,git){const g=document.createElement('i');g.className='cam';box.prepend(g);box.classList.add('has');const tabs=()=>[...box.querySelectorAll('button')].filter(a=>a.offsetWidth),cur=()=>box.querySelector('[aria-current]');
  let x=null,v=0,w=0,vw=0,s=1,vs=0,hx=0,hw=0,hs=1,raf=0,t0=0,id=null,on=false,x0=0,son=null,ban=0;
  const yaz=()=>{const e=Math.min(.22,Math.abs(v)/5200);g.style.transform=`translate3d(${x.toFixed(2)}px,4px,0) scale(${(s*(1+e)).toFixed(4)},${(s*(1-e*.55)).toFixed(4)})`;g.style.width=w.toFixed(1)+'px'};
  const adim=t=>{let d=Math.min(.032,(t-t0)/1000||.008);t0=t;const k=on?900:420,c=on?52:34;for(;d>0;d-=.004){const h=Math.min(d,.004);v+=((hx-x)*k-v*c)*h;x+=v*h;vw+=((hw-w)*420-vw*38)*h;w+=vw*h;vs+=((hs-s)*480-vs*26)*h;s+=vs*h}
    if(!on&&Math.abs(hx-x)<.2&&Math.abs(v)<4&&Math.abs(hw-w)<.3&&Math.abs(hs-s)<.002){x=hx;w=hw;s=hs;v=vw=vs=0;raf=0;yaz();return}yaz();raf=requestAnimationFrame(adim)};
  const kos=()=>{if(off()){x=hx;w=hw;s=1;v=0;yaz();return}if(!raf){t0=performance.now();raf=requestAnimationFrame(adim)}};
  const yer=()=>{const a=cur();if(!a||!a.offsetWidth)return;hw=a.offsetWidth;g.style.height=a.offsetHeight+'px';if(!on)hx=a.offsetLeft;if(x==null){x=hx;w=hw;yaz()}else kos()};
  const altta=px=>{const r=box.getBoundingClientRect(),l=tabs(),q=px-r.left;return l.reduce((b,a)=>Math.abs(a.offsetLeft+a.offsetWidth/2-q)<Math.abs(b.offsetLeft+b.offsetWidth/2-q)?a:b)};
  const izle=e=>{const r=box.getBoundingClientRect(),l=tabs(),min=l[0].offsetLeft,max=l.at(-1).offsetLeft+l.at(-1).offsetWidth-hw,q=e.clientX-r.left-hw/2;hx=q<min?min-(min-q)*.18:q>max?max+(q-max)*.18:q};
  box.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button)return;id=e.pointerId;x0=e.clientX;on=false;son=null;if(cur()?.contains(e.target)){hs=1.1;box.classList.add('tut');kos()}});
  box.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;if(!on){if(Math.abs(e.clientX-x0)<6)return;on=true;hs=1.14;box.classList.add('tut');try{box.setPointerCapture(id)}catch{}}const a=altta(e.clientX);if(a!==cur()){sec(a)}son=a;izle(e);kos()});
  const bit=e=>{if(e.pointerId!==id)return;id=null;hs=1;box.classList.remove('tut');if(on){on=false;ban=e.timeStamp;yer();if(son)git(son)}kos()};
  for(const n of['pointerup','pointercancel'])box.addEventListener(n,bit);box.addEventListener('dragstart',e=>e.preventDefault());box.addEventListener('contextmenu',e=>e.preventDefault());
  box.addEventListener('click',e=>{if(ban&&e.timeStamp-ban<350){e.stopPropagation();e.preventDefault()}ban=0},true);
  new ResizeObserver(yer).observe(box);yer();return yer}
