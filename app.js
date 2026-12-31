const root=document.documentElement,btn=document.querySelector('.lang'),$=(s,e=document)=>[...e.querySelectorAll(s)];
function lang(l){root.lang=l;btn.textContent=l==='fr'?'English':'Français';document.title=document.body.dataset[l]||document.title;try{localStorage.setItem('lang',l)}catch{}window.ScrollTrigger?.refresh()}
let l=new URLSearchParams(location.search).get('lang');try{l??=localStorage.getItem('lang')}catch{}
btn.onclick=()=>lang(root.lang==='fr'?'en':'fr');
lang(l==='en'||l==='fr'?l:(navigator.language||'fr').startsWith('fr')?'fr':'en');
// Le don n'apparaît que si le lien est renseigné dans data-paypal.
const pay=document.body.dataset.paypal;if(pay){document.querySelector('.pay').href=pay;document.querySelector('.give').hidden=false}
// Numéro et poids de la dernière version, à côté des boutons.
const vers=$('.ver:not([data-fixed])');
if(vers.length)fetch('https://api.github.com/repos/ZakAuMiel/KDA-releases/releases/latest').then(r=>r.ok?r.json():null).then(v=>{const a=v?.assets?.find(a=>a.name==='KDA-Setup.exe');if(a)vers.forEach(e=>e.textContent=v.tag_name.replace(/^v/,'Version ')+', '+Math.round(a.size/1048576)+' Mo')}).catch(()=>{});

if(window.gsap&&document.querySelector('.stage')&&root.classList.contains('anim'))scene();else root.classList.remove('anim');
function scene(){
  gsap.registerPlugin(ScrollTrigger);history.scrollRestoration='manual';
  const stage=document.querySelector('.stage'),panes=$('.pane'),imgs=panes.map(p=>p.querySelector('img')),inks=panes.map(p=>p.querySelector('i')),hero=document.querySelector('.hero'),caps=$('.cap');
  // Les trois bandes, telles que dessinées dans le logo (34 x 26).
  const MARK=[[8,0,15,0,7,26,0,26],[17.5,0,24.5,0,20.5,13,13.5,13],[27,0,34,0,26,26,19,26]],SLOPE=8/26;
  const s={fill:[0,0,0],open:0,p:0,mx:0,my:0};let W,H,tall;
  const lerp=(a,b,t)=>a+(b-a)*t,mix=(A,B,t)=>A.map((v,i)=>lerp(v,B[i],t)),part=(p,a,b)=>gsap.utils.clamp(0,1,(p-a)/(b-a)),ease=gsap.parseEase('power3.inOut');
  const mark=(i,k,x,y)=>MARK[i].map((v,n)=>n%2?y+v*k:x+v*k),shift=(P,d)=>P.map((v,n)=>n%2?v:v+d);
  function size(){W=innerWidth;H=stage.clientHeight||innerHeight;tall=W<=820;const box=wide(),left=Math.min(box[0],box[6]),w=tall?W+30:(W-left)*.93;imgs.forEach(im=>{im.style.left=(tall?-10:left+(W*.43-left)*.62)+'px';im.style.top=(tall?box[1]:0)+'px';im.style.width=w+'px'})}
  /* Grande fenêtre d'un chapitre, avec la même pente que le logo. */
  function wide(){if(tall)return[0,H*.11,W,H*.11,W,H*.54,0,H*.54+W*.16];const L=W*.43,d=H*SLOPE/2;return[L+d,0,W+2,0,W+2,H,L-d,H]}
  function draw(){
    const p=s.p,F=wide(),k0=(tall?W*.24:Math.min(W*.1,170))/34,c0=[(W-34*k0)/2,(H-26*k0)/2],k1=(tall?Math.min(W*.66,H*.31*34/26):Math.min(W*.43,H*.82*34/26))/34,c1=tall?[(W-34*k1)/2,H*.125]:[W*.955-34*k1,(H-26*k1)/2+H*.02],out=W+H*SLOPE;
    panes.forEach((el,i)=>{
      const small=mark(i,k0,...c0),f=s.fill[i],start=i===1?mix([small[0],small[1],small[2],small[3],small[2],small[3],small[0],small[1]],small,f):mix([small[6],small[7],small[4],small[5],...small.slice(4)],small,f);
      const drift=(i-1)*(tall?0:1)*s.mx*16+s.mx*10,home=shift(mark(i,k1,...c1),drift).map((v,n)=>n%2?v+s.my*[14,-10,20][i]-p*H*[0,2.2,1.1][i]:v);
      let P=mix(start,home,s.open),ink=1-part(p,.05,.17);
      if(i===0)P=mix(P,F,ease(part(p,0,.2)));
      else{const a=ease(part(p,0,.18)),[u,v]=i===1?[.38,.54]:[.7,.86];P=p<.3?shift(P,a*out):shift(F,(1-ease(part(p,u,v)))*out);if(p>=.3)ink=1-part(p,v-.05,v+.03)}
      el.style.clipPath=`polygon(${P[0]}px ${P[1]}px,${P[2]}px ${P[3]}px,${P[4]}px ${P[5]}px,${P[6]}px ${P[7]}px)`;inks[i].style.opacity=ink;
      const im=imgs[i],room=Math.max(0,im.offsetHeight-(tall?H*.5:H)),pan=[part(p,.2,.4),part(p,.54,.72),part(p,.86,1)][i],reach=[tall?.42:.62,.35,.3][i];
      im.style.transform=`translate3d(${-s.mx*8}px,${-room*reach*pan-s.my*8}px,0)`;
    });
    const h=part(p,0,.09);hero.style.opacity=1-h;hero.style.visibility=h===1?'hidden':'';hero.style.translate=`0 ${-h*70}px`;
    [[.15,.21,.38,.43],[.5,.56,.7,.75],[.82,.88,2,3]].forEach(([a,b,c,d],i)=>{const on=part(p,a,b),off=part(p,c,d),o=on*(1-off);caps[i].style.opacity=o;caps[i].style.visibility=o?'visible':'hidden';caps[i].style.translate=`0 ${(1-on)*60-off*60}px`});
  }
  size();draw();gsap.ticker.add(draw);
  ScrollTrigger.create({trigger:stage,start:'top top',end:()=>'+='+innerHeight*4.2,pin:true,anticipatePin:1,onUpdate:t=>gsap.to(s,{p:t.progress,duration:.55,ease:'power2.out',overwrite:'auto'}),onRefresh:size});
  if(matchMedia('(hover:hover)').matches){const x=gsap.quickTo(s,'mx',{duration:1.1,ease:'power3'}),y=gsap.quickTo(s,'my',{duration:1.1,ease:'power3'});addEventListener('pointermove',e=>{x(e.clientX/W*2-1);y(e.clientY/H*2-1)})}
  // Chargement : les bandes se remplissent pendant que les images arrivent, puis s'ouvrent.
  root.style.overflow='hidden';scrollTo(0,0);
  const loaded=Promise.race([Promise.all([...imgs.map(i=>i.decode().catch(()=>{})),document.fonts.ready]),new Promise(r=>setTimeout(r,4000))]);
  const load=gsap.timeline();[0,1,2].forEach(i=>load.to(s.fill,{[i]:1,duration:.55,ease:'power2.inOut'},i*.22));
  Promise.all([loaded,load.then()]).then(()=>{
    root.classList.add('ready');const ln=$('.hero .ln i').filter(e=>e.offsetParent);
    gsap.timeline({onComplete(){root.style.overflow='';ScrollTrigger.refresh()}})
      .to(s,{open:1,duration:1.35,ease:'expo.inOut'},.1)
      .from(ln,{yPercent:115,duration:.95,ease:'expo.out',stagger:.09},.85).from('.lead,.hero .cta',{opacity:0,y:22,duration:.7,ease:'power2.out',stagger:.1},1.35).from('header',{opacity:0,duration:.6},1.35);
  });
  // Le reste reste calme : un seul mouvement par section.
  gsap.from('.film video',{scale:.82,ease:'none',scrollTrigger:{trigger:'.film',start:'top bottom',end:'center center',scrub:.6}});
  const n=document.querySelector('.num'),o={v:9.99},say=()=>{n.textContent=o.v<.005?'0':o.v.toFixed(2).replace('.',root.lang==='fr'?',':'.')};
  const price=gsap.timeline({scrollTrigger:{trigger:'.price',start:'top top',end:'+=130%',pin:true,scrub:.6}});
  $('.flood i').forEach((b,i)=>price.fromTo(b,{xPercent:-105,skewX:-17},{xPercent:0,skewX:-17,duration:.45,ease:'power2.inOut'},i*.1));
  price.fromTo('.price .in',{color:'#f5f6fb'},{color:'#07080d',duration:.1,ease:'none'},.24).fromTo(o,{v:9.99},{v:0,duration:.62,ease:'power2.inOut',onUpdate:say},.12).fromTo('.big,.give',{opacity:0,y:30},{opacity:1,y:0,duration:.16,stagger:.05},.72).to({},{duration:.12});say();
  addEventListener('load',()=>ScrollTrigger.refresh());
}
