/* Homepage behaviour. Runs after three.js and Lenis load (see SiteScript.tsx). */
{
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), mix=(a,b,t)=>a+(b-a)*t, ease=t=>{t=clamp(t);return t*t*(3-2*t)};
const calm=matchMedia('(prefers-reduced-motion: reduce)');
const coarse=matchMedia('(pointer:coarse)').matches;let lastW=innerWidth;
// Phones fire resize whenever the address bar slides in or out. Only re-lay the page out when the width really changes.
addEventListener('resize',()=>{if(coarse&&innerWidth===lastW)return;lastW=innerWidth;dispatchEvent(new Event('relayout'))});
const mouse={x:0,y:0,tx:0,ty:0};
let wrongTotal=22, opened=0, paintTiles=()=>{};
addEventListener('pointermove',e=>{mouse.tx=e.clientX/innerWidth*2-1;mouse.ty=e.clientY/innerHeight*2-1},{passive:true});

const nav=$('nav'), inside=$('#inside'), bad=$('#bad'), all=$$('section'), first=$('.first'), last=$('.last');
let was=0;
const fill=$('.fill');fill.setAttribute('aria-label',fill.textContent);fill.innerHTML=fill.textContent.split(' ').map(w=>`<i aria-hidden="true">${w}</i>`).join(' ');
const words=[...fill.children];
/* Experience: the role you are reading lights up, and its start year sits pinned on the left */
const rows=$$('#experience .row'),yr=$('#yr');let lit=-1;
/* Moments: pick one from the list and its photo wipes in, then turns to colour. It moves on by itself until someone takes over */
/* Moments grid: photos turn to colour on hover, or when they reach the middle of the screen on touch devices */
if(!matchMedia('(hover:hover)').matches){const mio=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('on',e.isIntersecting)),{rootMargin:'-35% 0px -35% 0px'});$$('.mo-grid figure').forEach(f=>mio.observe(f))}
function focusRow(){const mid=innerHeight*.55;let n=0;rows.forEach((r,i)=>{if(r.getBoundingClientRect().top<mid)n=i});if(n===lit)return;lit=n;rows.forEach((r,i)=>r.classList.toggle('on',i===n));
  const y=rows[n].querySelector('.role span').textContent.match(/\d{4}/)[0];if(yr.textContent!==y){yr.textContent=y;if(!calm.matches&&yr.animate)yr.animate([{transform:'translateY(60%)',opacity:0},{transform:'none',opacity:1}],{duration:600,easing:'cubic-bezier(.2,.8,.2,1)'})}}
/* the name shrinks and flies into the menu as the hero leaves */
const me=$('nav .me'),meParts=[...me.querySelectorAll(':scope>span')],menu=$('.menu');let from=null,to=null,D=1;
function measure(){
  [first,last].forEach(s=>s.style.transform='');
  const had=nav.className,tr=nav.style.transition;nav.style.transition='none';nav.classList.add('named');nav.classList.remove('away','open');
  from=[first,last].map(s=>{const r=s.getBoundingClientRect();return{l:r.left,cy:r.top+scrollY+r.height/2,fs:parseFloat(getComputedStyle(s).fontSize)}});
  to=meParts.map(s=>{const r=s.getBoundingClientRect();return{l:r.left,cy:r.top+r.height/2,fs:parseFloat(getComputedStyle(s).fontSize)}});
  nav.className=had;void nav.offsetWidth;nav.style.transition=tr;D=innerHeight*.7;
}
function fly(){
  if(!from)measure();
  const s=scrollY,p=calm.matches?(s>innerHeight*.5?1:0):clamp(s/D),f=clamp(p/.88),e=ease(f),gone=clamp((p-.88)/.12);
  if(calm.matches||p>=1)[first,last].forEach(el=>{el.style.transform='';el.style.opacity=p>=1?0:1});
  else{
    const[a,b]=from,[ta,tb]=to,k=ta.fs/a.fs,sc=mix(1,k,e),
      ax=mix(a.l,ta.l,e),ay=mix(a.cy-s,ta.cy,e),                 // Nileet heads straight for its spot
      ex=ease(clamp((f-.25)/.4)),ey=ease(clamp((f-.6)/.4)),      // Savale slides right first, then rises beside it
      bx=ax+(tb.l-ta.l)/k*sc*ex,by=ay+(b.cy-a.cy)*sc*(1-ey)+(tb.cy-ta.cy)*ey;
    [[first,a,ax,ay],[last,b,bx,by]].forEach(([el,o,x,y])=>{el.style.opacity=1-gone;el.style.transform=`translate(${x-o.l}px,${y-(o.cy-s)}px) scale(${sc})`});
  }
  meParts.forEach(s=>s.style.opacity=calm.matches?p:gone);
  const at=innerWidth<=820?.5:.88;nav.classList.toggle('named',p>at);
}
function closeMenu(){nav.classList.remove('open');menu.setAttribute('aria-expanded','false')}
menu.addEventListener('click',()=>{const o=!nav.classList.contains('open');nav.classList.toggle('open',o);menu.setAttribute('aria-expanded',o)});
$$('#links a').forEach(a=>a.addEventListener('click',closeMenu));
addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
addEventListener('relayout',()=>{from=null;fly()});
document.fonts&&document.fonts.ready.then(()=>{from=null;fly()});
/* a red stain spreads through the name around the cursor, then dries back */
if(matchMedia('(hover:hover)').matches){const h=$('#home h1'),sp=[first,last];let st=[],lx=-1e4,ly=-1e4,raf=0,prev=0;
  /* stains land on the letters where the cursor passes, soak outward, then dry and fade where they fell */
  const R=()=>Math.min(200,h.getBoundingClientRect().height*.32),BLOB=[[0,0,1],[.58,.22,.62],[-.55,.42,.46]];
  addEventListener('scroll',()=>{if(!st.length)return;if(scrollY>innerHeight*.3){st=[];sp.forEach(el=>el.style.backgroundImage='')}else st.forEach(s=>s.hurry=2)},{passive:true});
  const kick=()=>{if(!raf){prev=performance.now();raf=requestAnimationFrame(tick)}};
  function drop(x,y){const loc=sp.map(s=>{const b=s.getBoundingClientRect(),q=b.width/s.offsetWidth||1;return[(x-b.left)/q,(y-b.top)/q,q]});st.push({loc,max:R()/loc[0][2]*(.55+Math.random()*.45),age:0,a:Math.random()*6.28,hurry:0});const live=st.filter(s=>!s.hurry);if(live.length>8)live[0].hurry=1;if(st.length>12)st.shift()}
  addEventListener('pointermove',e=>{const b=h.getBoundingClientRect(),pad=10;if(scrollY>innerHeight*.3||e.clientX<b.left-pad||e.clientX>b.right+pad||e.clientY<b.top-pad||e.clientY>b.bottom+pad)return;if(Math.hypot(e.clientX-lx,e.clientY-ly)<R()*.3)return;lx=e.clientX;ly=e.clientY;drop(lx,ly);kick()},{passive:true});
  function tick(now){const dt=Math.min(.05,(now-prev)/1000);prev=now;const c=calm.matches;
    st.forEach(s=>{s.age+=dt*(s.hurry?3*s.hurry:1);if(s.hurry&&s.age<2.2)s.age=Math.min(2.2,s.age+dt*4)});st=st.filter(s=>s.age<5);
    sp.forEach((el,j)=>{if(!st.length){el.style.backgroundImage='';return}const L=[];st.forEach(s=>{const g=c?1:1-(1-clamp(s.age/.8))**3,inA=c?1:clamp(s.age/.12),dry=ease(clamp((s.age-2.2)/2.8)),r=s.max*g*(1-.15*dry),al=(inA*(1-dry)).toFixed(3),[x,y]=s.loc[j],co=Math.cos(s.a),si=Math.sin(s.a);
      BLOB.forEach(([ox,oy,k])=>{const px=x+(ox*co-oy*si)*r,py=y+(ox*si+oy*co)*r;L.push(`radial-gradient(circle ${(r*k).toFixed(1)}px at ${px.toFixed(1)}px ${py.toFixed(1)}px,rgba(242,51,13,${al}) 64%,rgba(242,51,13,0) 74%)`)})});
      L.push('linear-gradient(var(--bone),var(--bone))');el.style.backgroundImage=L.join(',')});
    raf=st.length?requestAnimationFrame(tick):0}}
if(false){let x=-999,y=-999,tx=x,ty=y,r=0,on=false,raf=0;const h=$('#home h1'),sp=[];
  const R=()=>Math.min(200,h.getBoundingClientRect().height*.32);
  const kick=()=>{if(!raf)raf=requestAnimationFrame(tick)};
  addEventListener('pointermove',e=>{const b=h.getBoundingClientRect(),pad=40;on=scrollY<innerHeight*.3&&e.clientX>b.left-pad&&e.clientX<b.right+pad&&e.clientY>b.top-pad&&e.clientY<b.bottom+pad;tx=e.clientX;ty=e.clientY;if(x<-900){x=tx;y=ty}kick()},{passive:true});
  document.addEventListener('mouseout',e=>{if(!e.relatedTarget){on=false;kick()}});
  function tick(){const c=calm.matches,k=c?1:.16;x+=(tx-x)*k;y+=(ty-y)*k;const goal=on?R():0;r+=(goal-r)*(c?1:on?.05:.035);
    sp.forEach(s=>{const b=s.getBoundingClientRect(),q=b.width/s.offsetWidth||1;s.style.setProperty('--x',((x-b.left)/q).toFixed(1)+'px');s.style.setProperty('--y',((y-b.top)/q).toFixed(1)+'px');s.style.setProperty('--r',r.toFixed(1)+'px')});
    raf=(Math.abs(goal-r)>.5||Math.abs(tx-x)>.5||Math.abs(ty-y)>.5)?requestAnimationFrame(tick):0}}
function page(){
  const y=scrollY;if(Math.abs(y-was)>6||y<80){nav.classList.toggle('away',y>was&&y>innerHeight*.95&&!nav.classList.contains('open'));was=y}
  const vh=innerHeight;
  {const b=fill.getBoundingClientRect(),q=clamp((vh*.86-b.top)/(b.height+vh*.34))*words.length;words.forEach((w,i)=>w.style.opacity=calm.matches?1:mix(.2,1,clamp(q-i)))}
  const under=all.find(s=>{const b=s.getBoundingClientRect();return b.top<=34&&b.bottom>34})||all[0];
  nav.classList.toggle('lit',under.classList.contains('black')); nav.classList.toggle('top',under.id==='home');focusRow();
  fly();
}
/* ---------- project reel: a native sideways scroller, the 3D ring follows it ---------- */
let shown=0,tally=0;
function count22(){cancelAnimationFrame(tally);const from=shown,o=opened,t0=performance.now(),ms=calm.matches?0:o<1?1300:450;
  const step=t=>{const k=ms?clamp((t-t0)/ms):1;opened=mix(o,1,k);shown=mix(from,wrongTotal,o<1?ease((opened-.3)/.65):ease(k));bad.textContent=Math.round(shown);paintTiles();if(k<1)tally=requestAnimationFrame(step)};tally=requestAnimationFrame(step)}
new IntersectionObserver((es,io)=>{if(es.some(e=>e.isIntersecting)){io.disconnect();count22()}},{threshold:.45}).observe(inside);
const reel=$('#reel'),real=[...reel.children],N=real.length,count=$('#count'),names=$('#names');
// Endless: a copy of the set sits on each side, and the scroller quietly steps back to the middle one when it rests
real.forEach(c=>{const b=document.createElement('button');b.type='button';b.className='more';b.textContent='Details';b.setAttribute('aria-label',c.querySelector('h3').textContent+' details');c.querySelector('div').append(b)});
const copy=()=>real.map(c=>{const d=c.cloneNode(true);d.setAttribute('aria-hidden','true');d.querySelectorAll('a,button').forEach(a=>a.tabIndex=-1);return d});
reel.prepend(...copy());reel.append(...copy());
const cards=[...reel.children],pitch=()=>cards[1].offsetLeft-cards[0].offsetLeft,wrap=n=>((n%N)+N)%N;
real.forEach((c,i)=>{const b=document.createElement('button');b.type='button';b.textContent=c.querySelector('h3').textContent;b.setAttribute('aria-label',b.textContent);b.addEventListener('click',()=>{stop();const d=wrap(i-Math.round(spot));go(Math.round(spot)+(d>N/2?d-N:d))});names.append(b)});
const dots=[...names.children];
let spot=N,rest=0,spin=0,held=false;
/* the ring: you stand in its middle, so the screens either side curve toward you */
const ringEl=$('#ring'),devs=[...ringEl.children],work=$('#work');let RW=600;
function sizeRing(){const wr=work.getBoundingClientRect(),top=$('#work .bar').getBoundingClientRect().bottom-wr.top,
    low=Math.min(...real.map(c=>c.querySelector('h3').getBoundingClientRect().top))-wr.top,small=innerWidth<=820,
    room=Math.max(160,low-top-(small?36:48)),W=Math.min(small?innerWidth*.9:innerWidth*.52,(room)/(.625)+0,940);
  RW=W;const H=W*.625+26;work.style.setProperty('--W',W+'px');work.style.setProperty('--H',H+'px');work.style.setProperty('--P',W*1.4+'px');work.style.setProperty('--cy',(top+low)/2+'px');
  devs.forEach(d=>{if(d.classList.contains('phone')){d.style.height=(W*.457+28)+'px';d.style.top=`calc(var(--cy) - ${(W*.457+28)/2}px)`}})}
function spinRing(){const R=RW*1.6;devs.forEach((d,k)=>{let o=wrap(k-spot);if(o>N/2)o-=N;const a=o*.6,f=Math.abs(o);
    if(f>1.75){d.style.visibility='hidden';return}d.style.visibility='';
    d.style.zIndex=String(10-Math.round(f*4));d.style.transform=`translate3d(${R*Math.sin(a)}px,0,${R*(1-Math.cos(a))-RW*.2*Math.min(f,1)}px) rotateY(${-a}rad)`;
    d.style.filter=`brightness(${(1-Math.min(f,1.2)*.5).toFixed(3)}) blur(${(Math.min(f,1.75)**2*4).toFixed(2)}px)`;d.style.setProperty('--gl',(.55+Math.min(f,1)*.45).toFixed(3));d.style.setProperty('--ga',(115+o*30).toFixed(1)+'deg');d.style.opacity=clamp((1.75-f)/.35)})}
function turn(){spot=reel.scrollLeft/pitch();const n=wrap(Math.round(spot));spinRing();
  const s=`${n+1} of ${N}`;if(count.textContent!==s)count.textContent=s;dots.forEach((d,i)=>d.setAttribute('aria-current',i===n));
  cards.forEach((c,i)=>{const a=Math.abs(i-spot),k=clamp(1-a*2.2);c.style.visibility=a<1.8?'':'hidden';c.classList.toggle('side',a>.5);[...c.children].forEach((e,j)=>{e.style.opacity=j?k:Math.max(.34,k);e.style.visibility=j&&!k?'hidden':''})});
  paintTiles();clearTimeout(rest);rest=setTimeout(home2,140)}
function home2(){if(held||spin)return;const m=Math.round(spot);if(m<N||m>=2*N){reel.scrollTo({left:reel.scrollLeft+(m<N?N:-N)*pitch(),behavior:'instant'})}}
const go=n=>reel.scrollTo({left:n*pitch(),behavior:calm.matches?'instant':'smooth'});
function stop(){if(spin){cancelAnimationFrame(spin);spin=0;reel.classList.remove('drag')}}
const by=d=>{stop();go(Math.round(spot)+d)};
$('#back').addEventListener('click',()=>by(-1));$('#next').addEventListener('click',()=>by(1));
reel.addEventListener('scroll',turn,{passive:true});
sizeRing();document.fonts&&document.fonts.ready.then(()=>{sizeRing();turn()});let seat=pitch();addEventListener('relayout',()=>{sizeRing();const n=Math.round(spot);reel.scrollTo({left:n*pitch(),behavior:'instant'});turn()});
reel.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target===reel){e.preventDefault();openP(Math.round(spot));return}const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();by(d)}});
{let from=null,at=0,moved=0;
reel.addEventListener('pointerdown',e=>{stop();if(e.pointerType!=='mouse'||e.button||e.target.closest('a'))return;from=e.clientX;at=reel.scrollLeft;moved=0;held=true});
addEventListener('pointermove',e=>{if(from===null)return;moved=e.clientX-from;if(Math.abs(moved)>4){reel.classList.add('drag');reel.scrollLeft=at-moved*1.2}});
addEventListener('pointerup',()=>{if(from===null)return;from=null;held=false;if(reel.classList.contains('drag')){go(Math.round(spot-Math.sign(moved)*(Math.abs(moved)>50?.35:0)));setTimeout(()=>{if(!spin)reel.classList.remove('drag')},450)}});
reel.addEventListener('click',e=>{const i=cards.indexOf(e.target.closest('.item'));if(i<0||Math.abs(moved)>=5||e.target.closest('a'))return;const c=Math.round(spot);if(e.target.closest('.more')||c===i)openP(i);else by(i-c)})}
/* project details: the screen grows out of the ring into a full view with its links */
const pd=$('#pd'),pdShot=$('.pd-shot',pd),pdText=$('.pd-text',pd),EZ='cubic-bezier(.2,.8,.2,1)';let pdN=0,pdBusy=0;
const pdFrom=()=>{const a=devs[pdN].getBoundingClientRect(),b=pdShot.getBoundingClientRect();return`translate(${a.left-b.left}px,${a.top-b.top}px) scale(${a.width/b.width},${a.height/b.height})`};
function openP(i){if(pd.open)return;pdN=wrap(i);const src=real[pdN];$('img',pdShot).src=$('img',devs[pdN]).src;$('h3',pd).textContent=src.querySelector('h3').textContent;$('p',pdText).textContent=src.querySelector('p').textContent;
  const go=$('.pd-go',pd);go.innerHTML='';src.querySelectorAll('div a').forEach(a=>{const l=a.cloneNode(true);l.target='_blank';l.rel='noopener';go.append(l)});
  pd.showModal();window.glide&&glide.stop();document.documentElement.style.overflow='hidden';if(calm.matches)return;
  pdShot.animate([{transform:pdFrom()},{transform:'none'}],{duration:700,easing:EZ});pd.animate([{backgroundColor:'rgba(10,10,10,0)'},{backgroundColor:'rgba(10,10,10,.94)'}],{duration:450});
  pdText.animate([{opacity:0,transform:'translateY(24px)'},{opacity:1,transform:'none'}],{duration:600,delay:250,easing:EZ,fill:'backwards'})}
function closeP(){if(!pd.open||pdBusy)return;const done=()=>{pd.close();pdBusy=0;document.documentElement.style.overflow='';window.glide&&glide.start()};if(calm.matches)return done();pdBusy=1;
  const SOFT='cubic-bezier(.65,0,.35,1)';
  pdText.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(16px)'}],{duration:300,easing:'ease-in',fill:'forwards'});$('.pd-x',pd).animate([{opacity:1},{opacity:0}],{duration:250,fill:'forwards'});
  pd.animate([{backgroundColor:'rgba(10,10,10,.94)'},{backgroundColor:'rgba(10,10,10,0)'}],{duration:650,delay:80,easing:'ease-out',fill:'forwards'});
  const an=pdShot.animate([{transform:'none',opacity:1},{opacity:1,offset:.82},{transform:pdFrom(),opacity:0}],{duration:720,easing:SOFT,fill:'forwards'});an.onfinish=()=>{done();pd.getAnimations({subtree:true}).forEach(x=>x.cancel())}}
$('.pd-x',pd).addEventListener('click',closeP);pd.addEventListener('cancel',e=>{e.preventDefault();closeP()});pd.addEventListener('click',e=>{if(e.target===pd||e.target===$('.pd-card',pd))closeP()});
// It arrives spinning, so it reads as a carousel before anyone touches it
reel.scrollTo({left:(calm.matches?N:N+4)*pitch(),behavior:'instant'});turn();
if(!calm.matches)new IntersectionObserver((es,io)=>{if(!es.some(e=>e.isIntersecting))return;io.disconnect();const a=reel.scrollLeft,z=N*pitch(),t0=performance.now();reel.classList.add('drag');
  const f=t=>{const k=clamp((t-t0)/1500);reel.scrollLeft=mix(a,z,1-(1-k)**4);if(k<1)spin=requestAnimationFrame(f);else{spin=0;reel.classList.remove('drag');turn()}};spin=requestAnimationFrame(f)},{threshold:.5}).observe($('#work'));
if(!calm.matches&&window.Lenis)window.glide=new Lenis({autoRaf:true,anchors:true,lerp:.11});
$$('.pick button').forEach(b=>b.addEventListener('click',()=>{$$('.pick button').forEach(x=>x.setAttribute('aria-pressed',x===b));wrongTotal=+b.dataset.n;count22()}));
addEventListener('scroll',page,{passive:true}); addEventListener('relayout',page); page();
const seen=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.remove('wait');seen.unobserve(e.target)}}),{threshold:.25});
$$('.wait').forEach(e=>seen.observe(e));
{const f=$('#ask'),st=$('.status',f);f.addEventListener('input',e=>e.target.removeAttribute('aria-invalid'));f.addEventListener('submit',e=>{e.preventDefault();const bad=[...f.elements].find(x=>x.required&&!x.checkValidity());if(bad){st.textContent=bad.name==='email'&&bad.value?'That email address doesn’t look right.':'Please fill in your '+bad.name+'.';bad.setAttribute('aria-invalid','true');bad.focus();return}const btn=f.querySelector('button[type=submit]');btn.disabled=true;st.textContent='Sending…';
  fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:f.elements.name.value.trim(),email:f.elements.email.value.trim(),message:f.elements.message.value.trim()})})
   .then(r=>{if(!r.ok)throw 0;f.reset();st.textContent='Thanks. Your message is on its way, and I’ll reply by email.'})
   .catch(()=>{st.textContent='That didn’t send. Please try again, or email savalenileet@gmail.com.'})
   .finally(()=>{btn.disabled=false})})}

/* ---------- objects: one per section, each a plain picture of what the project does ---------- */
function objects(){
  const canvas=$('#bot'), T=THREE, col=h=>new T.Color(h).convertSRGBToLinear();
  const gl=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});
  gl.outputEncoding=T.sRGBEncoding; gl.shadowMap.enabled=true; gl.shadowMap.type=T.PCFSoftShadowMap;
  const scene=new T.Scene(), cam=new T.PerspectiveCamera(28,1,.1,60); cam.position.z=10;
  const room=new T.Scene(); room.background=col('#030303');
  const lamp=(i,w,h,x,y,z)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(i,i,i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);room.add(m)};
  lamp(5,4,1.2,-3.5,6,3.5); lamp(5,.5,8,-7,0,2.5); lamp(4,.5,8,7,1,-1.5);
  scene.environment=new T.PMREMGenerator(gl).fromScene(room,.03).texture;
  const key=new T.DirectionalLight('#fff',.95); key.position.set(-4,6,6); key.castShadow=true;
  key.shadow.mapSize.set(2048,2048); key.shadow.bias=-.0006; key.shadow.normalBias=.025; key.shadow.radius=5;
  Object.assign(key.shadow.camera,{left:-6,right:6,top:5,bottom:-5,near:1,far:22}); scene.add(key);
  const rim=new T.DirectionalLight(col('#F2330D'),1.5); rim.position.set(6,1,-2.5); scene.add(rim);
  const RED=col('#F22A04'), BONE=col('#DEDDD6'), INK=col('#070707'), WHITE=new T.Color(1,1,1);
  const coat=c=>new T.MeshPhysicalMaterial({color:c,roughness:.34,reflectivity:.25,envMapIntensity:.75,clearcoat:.6,clearcoatRoughness:.14,side:T.DoubleSide});
  const red=coat(RED), bone=coat(BONE), ink=coat(INK);
  const mesh=(g,m,p,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
  function block(w,h,d,r,b,lite){const x=w/2-b,y=h/2-b,s=new T.Shape();s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r);s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);s.lineTo(-x+r,y);s.quadraticCurveTo(-x,y,-x,y-r);s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y);
    const g=new T.ExtrudeGeometry(s,{depth:d-2*b,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:lite?2:4,curveSegments:lite?3:10});g.translate(0,0,-d/2+b);return g}
  const glaze=new T.MeshStandardMaterial({color:WHITE,roughness:.34,metalness:0,envMapIntensity:.75});glaze.shadowSide=T.DoubleSide;
  const many=(g,n,p,mat)=>{const m=new T.InstancedMesh(g,mat||coat(WHITE),n);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;p.add(m);return m};
  const D=new T.Object3D(), C=new T.Color(), items=[], ring=[], KEY=col('#2B2B2B');
  scene.fog=new T.Fog(col('#0A0A0A'),10.35,13.4);
  const proj=(s,make)=>{const g=new T.Group(),turn=new T.Group();g.add(turn);scene.add(g);ring.push({g,turn,s,step:make(turn)})};
  const add=(pose,wide,tall,make)=>{const sec=$(`[data-pose=${pose}]`),g=new T.Group(),turn=new T.Group();g.add(turn);scene.add(g);items.push({sec,pin:$('.pin,.hold',sec),g,turn,wide,tall,step:make(turn)})};

  // 100 fixes that passed. The wrong ones turn red and step out of line
  add('inside',[.235,.0,1],[0,.03,.52],p=>{
    const m=many(block(.29,.29,.29,.035,.02),100,p),tone=new Float32Array(100),order=[...Array(100).keys()];let s=11;
    for(let i=99;i;i--){s=s*16807%2147483647;const j=s%(i+1);[order[i],order[j]]=[order[j],order[i]]}
    for(let i=0;i<100;i++)m.setColorAt(i,BONE);
    return(o,t,dt)=>{o.rotation.set(.34+mouse.y*.1,-.62+mouse.x*.2+Math.sin(t*.4)*.04,0);const on=wrongTotal*ease((opened-.3)/.65);
      order.forEach((id,n)=>{tone[id]+=(clamp(on-n)-tone[id])*Math.min(1,dt*6);const k=ease(tone[id]);D.position.set((id%10-4.5)*.315,(4.5-Math.floor(id/10))*.315,k*(.55+.55*((n*7)%5)/5));D.rotation.set(0,0,0);D.scale.setScalar(1);D.updateMatrix();m.setMatrixAt(id,D.matrix);m.setColorAt(id,C.copy(BONE).lerp(RED,k))});
      m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true}});

  // Stamp'd: a hand of travel documents opening
  proj(.92,p=>{
    const g=block(1.55,2.3,.09,.16,.03),cards=[];for(let i=0;i<6;i++){const c=new T.Group();p.add(c);c.position.set(0,-1.25,(i-2.5)*.17);const f=mesh(g,i===5?bone:red,c,0,1.25,0);if(i===5){mesh(new T.TorusGeometry(.36,.045,20,72),red,f,0,.32,.06);for(const y of[-.42,-.62])mesh(block(y<-.5?.5:.85,.07,.04,.02,.01),ink,f,y<-.5?-.175:0,y,.05)}cards.push(c)}
    return(o,t,dt,e,h)=>{o.rotation.set(-.12+mouse.y*.1,-.5+mouse.x*.25,.05);cards.forEach((c,i)=>{c.rotation.z=(2.6-i)*mix(.02,.25,ease(h))+Math.sin(t*.7+i*.5)*.012})}});

  // Loop Runner: one loop writes, the second checks it
  proj(.98,p=>{const g=new T.TorusGeometry(1,.31,56,140),a=mesh(g,bone,p,-.52),b=mesh(g,red,p,.52);
    return(o,t,dt,e,h)=>{o.rotation.set(.35+mouse.y*.15,-.35+mouse.x*.3+t*.12+h*1.2,.35);a.rotation.set(0,0,0);b.rotation.set(Math.PI/2,0,0)}});

  // Interface: the same keys, pressed in the same order, every time
  proj(.86,p=>{const k=many(block(.62,.62,.42,.1,.045),16,p),path=[4,5,9,10,6,2,3,7,11,15],down=new Float32Array(16);for(let i=0;i<16;i++)k.setColorAt(i,KEY);mesh(block(3.1,3.1,.3,.22,.05),ink,p,0,0,-.34);
    return(o,t,dt)=>{o.rotation.set(-.5+mouse.y*.12,.5+mouse.x*.2,.12);const at=calm.matches?3:Math.floor(t*2.2)%(path.length+3);for(let i=0;i<16;i++){down[i]+=((path[at]===i?1:0)-down[i])*Math.min(1,dt*(path[at]===i?16:4));D.position.set((i%4-1.5)*.71,(1.5-Math.floor(i/4))*.71,.12-down[i]*.2);D.rotation.set(0,0,0);D.scale.setScalar(1);D.updateMatrix();k.setMatrixAt(i,D.matrix);k.setColorAt(i,C.copy(KEY).lerp(RED,down[i]))}k.instanceMatrix.needsUpdate=k.instanceColor.needsUpdate=true}});

  // Log pipeline: records keep moving through every stage
  proj(.78,p=>{const path=new T.CatmullRomCurve3([[-2.6,-1.5,-.6],[-1.5,-1.0,.4],[-.5,.15,.5],[.5,-.15,-.3],[1.4,.95,0],[2.5,1.55,.6]].map(a=>new T.Vector3(...a))),z=new T.Vector3(0,0,1);
    for(let i=0;i<6;i++){const u=.1+i*.16,r=mesh(new T.TorusGeometry(.6,.15,36,90),bone,p);r.position.copy(path.getPointAt(u));r.quaternion.setFromUnitVectors(z,path.getTangentAt(u))}
    const n=13,balls=[];for(let i=0;i<n;i++)balls.push(mesh(new T.SphereGeometry(.25,40,28),red,p));
    return(o,t)=>{o.rotation.set(.1+mouse.y*.12,-.42+mouse.x*.25,0);balls.forEach((b,i)=>{const u=(i/n+t*.035)%1;path.getPointAt(u,b.position);b.scale.setScalar(ease(Math.min(u,1-u)*14)||.001)})}});

  // Suits: two sides that only make a whole once they line up
  proj(.98,p=>{const half=(m,f)=>{const h=new T.Group();p.add(h);mesh(new T.SphereGeometry(1.35,96,48,0,Math.PI*2,0,Math.PI/2),m,h).rotation.x=f?Math.PI:0;const c=mesh(new T.CircleGeometry(1.35,96),m,h);c.rotation.x=f?-Math.PI/2:Math.PI/2;return h},a=half(bone,0),b=half(red,1);
    return(o,t,dt,e,h)=>{const k=1-ease(h*1.05);o.rotation.set(.5+mouse.y*.15,.3+mouse.x*.2,-.62);a.position.set(-.62*k,.05+.34*k+Math.sin(t*.8)*.03*k,0);b.position.set(.62*k,-.05-.34*k-Math.sin(t*.8)*.03*k,0)}});


  // Hushdock: a flip clock showing the visitor's own time
  proj(.9,p=>{const g=block(1.72,1.22,.34,.16,.045),mk=x=>{const c=document.createElement('canvas');c.width=c.height=512;const tx=new T.CanvasTexture(c);tx.encoding=T.sRGBEncoding;tx.anisotropy=8;const o=new T.Group();p.add(o);o.position.x=x;mesh(g,bone,o,0,.625);mesh(g,bone,o,0,-.625);
      const f=new T.Mesh(new T.PlaneGeometry(1.6,2.3),new T.MeshBasicMaterial({map:tx,transparent:true,fog:true}));f.position.z=.176;o.add(f);mesh(new T.BoxGeometry(1.74,.03,.36),ink,o);return{c,tx}},a=mk(-.95),b=mk(.95);mesh(new T.SphereGeometry(.07,24,16),red,p,1.66,-1.08,.17);let was='';
    const put=(d,s)=>{const x=d.c.getContext('2d');x.clearRect(0,0,512,512);x.save();x.scale(1,.7);x.fillStyle='#0A0A0A';x.font='700 400px Archivo,Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(s,256,384);x.restore();d.tx.needsUpdate=true};
    return(o,t)=>{o.rotation.set(-.08+mouse.y*.12,-.38+mouse.x*.25,0);const n=new Date(),s=((n.getHours()+11)%12+1)+':'+String(n.getMinutes()).padStart(2,'0');if(s!==was&&document.fonts.check('700 40px Archivo')){was=s;const[x,y]=s.split(':');put(a,x);put(b,y)}}});

  // mini-claude: a prompt, waiting
  proj(1,p=>{const bar=block(1.75,.46,.46,.1,.05),a=mesh(bar,bone,p,-.75,.5),b=mesh(bar,bone,p,-.75,-.5);a.rotation.z=-.72;b.rotation.z=.72;const c=mesh(block(1.35,.42,.46,.1,.05),red,p,1.05,-.86);
    return(o,t)=>{o.rotation.set(.12+mouse.y*.15,-.5+mouse.x*.3,0);c.scale.y=calm.matches?1:mix(.25,1,ease(Math.sin(t*3.2)*2+.5))}});

  // Service desk: the slice of time lost to handoffs
  proj(.98,p=>{const wedge=(a,b,m,d)=>{const s=new T.Shape(),g=.035;s.absarc(0,0,1.45,a+g,b-g,false);s.absarc(0,0,.68,b-g*2,a+g*2,true);const e=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:3,curveSegments:48});return mesh(e,m,p)},T2=Math.PI*2;wedge(0,T2*.36,bone,.42);wedge(T2*.36,T2*.6,bone,.42);wedge(T2*.6,T2*.76,bone,.42);const x=wedge(T2*.76,T2,red,.7),m=T2*.88;
    return(o,t,dt,e,h)=>{o.rotation.set(-.62+mouse.y*.12,.3+mouse.x*.25,t*.08);const k=.34*ease(h);x.position.set(Math.cos(m)*k,Math.sin(m)*k,0)}});

  // LangViz: data becoming a surface
  proj(.92,p=>{const n=8,m=many(block(.29,.29,1,.04,.02),n*n,p);
    return(o,t)=>{o.rotation.set(-.95+mouse.y*.12,0,.6+mouse.x*.2);for(let i=0;i<n*n;i++){const x=i%n-3.5,y=Math.floor(i/n)-3.5,v=.5+.5*Math.sin(Math.hypot(x,y)*.95-t*1.3),q=.25+v*1.250;D.position.set(x*.34,y*.34,q/2-.6);D.rotation.set(0,0,0);D.scale.set(1,1,q);D.updateMatrix();m.setMatrixAt(i,D.matrix);m.setColorAt(i,C.copy(BONE).lerp(RED,ease((v-.72)*4)))}m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true}});

  // Smart Dustbin: it knows how full it is
  proj(.84,p=>{const l=(a,m)=>mesh(new T.LatheGeometry(a.map(q=>new T.Vector2(q[0],q[1])),96),m,p);l([[0,-1.35],[.86,-1.35],[.92,-1.3],[1.1,.78],[1.16,.8],[1.16,.88],[1.08,.9],[1.02,.86],[.84,-1.24],[0,-1.24]],bone);const f=mesh(new T.CylinderGeometry(1,1,.16,72),red,p),lid=new T.Group();p.add(lid);mesh(new T.CylinderGeometry(1.12,1.18,.12,96),bone,lid);mesh(new T.SphereGeometry(.1,32,20),red,lid,0,.12);
    return(o,t,dt,e,h)=>{o.rotation.set(.62+mouse.y*.12,mouse.x*.3,-.16);const k=calm.matches?.8:.5+.5*Math.sin(t*.7-1.2),y=mix(-1.05,.6,k);f.position.y=y;const w=mix(.86,1.0,(y+1.05)/1.65);f.scale.set(w,1,w);lid.position.set(0,mix(1.0,1.62,ease(h)),0);lid.rotation.z=.16*ease(h)}});


  // The wall behind the name: most blocks sit flush, a few will not. It opens the page and closes it
  const wall=new T.Group();scene.add(wall);const WN=34,WM=20,bricks=many(block(.48,.48,.62,.05,.025,true),WN*WM,wall,glaze),brick=[];
  {let s=77;const R=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<WN*WM;i++){const bad=R()<.075;brick.push({x:(i%WN-WN/2+.5)*.52,y:(Math.floor(i/WN)-WM/2+.5)*.52,bad,ph:R()*6.28,amp:.35+R()*.7,z:0,from:R()});bricks.setColorAt(i,bad?RED:C.copy(col('#1A1A1A')).lerp(col('#0E0E0E'),R()))}}
  const ray=new T.Raycaster(),flat=new T.Plane(),hit=new T.Vector3(),N3=new T.Vector3(),P3=new T.Vector3(),M2=new T.Vector2();let rise=calm.matches?1:0,mode='';
  const lens=(m)=>{if(m===mode)return;mode=m;const w=m==='wall';scene.fog.near=w?8.5:10.6;scene.fog.far=w?18.5:15;const c=key.shadow.camera,k=w?12:6;c.left=-k;c.right=k;c.top=w?9:5;c.bottom=w?-9:-5;c.far=w?34:22;c.updateProjectionMatrix();rim.intensity=w?.25:1.5;key.intensity=w?1.35:.95;
    // sharper shadow texture for the 100-block sections; the 680-brick wall keeps 2048
    const q=w?2048:4096;if(key.shadow.mapSize.x!==q){key.shadow.mapSize.set(q,q);if(key.shadow.map){key.shadow.map.dispose();key.shadow.map=null}}};
  function stepWall(top,v,small,t,dt){
    rise=Math.min(1,rise+dt/1.8);const off=clamp(-top/v);
    wall.position.set(small?.6:2.7,(small?.9:0)-top/v*H,small?-2.2:-1.3);wall.rotation.set(.1-mouse.y*.03,-.82+mouse.x*.05+off*.18,.06);wall.updateMatrixWorld();
    M2.set(mouse.x,-mouse.y);ray.setFromCamera(M2,cam);N3.set(0,0,1).applyQuaternion(wall.quaternion);P3.setFromMatrixPosition(wall.matrixWorld);flat.setFromNormalAndCoplanarPoint(N3,P3);const on=ray.ray.intersectPlane(flat,hit);if(on)wall.worldToLocal(hit);
    const k=1-Math.exp(-dt*7);
    brick.forEach((b,i)=>{const d=on&&!small?(b.x-hit.x)**2+(b.y-hit.y)**2:99,in_=ease(rise*1.7-b.from*.7);
      const to=b.bad?b.amp*(.62+.38*Math.sin(t*.55+b.ph))+off*1.1:.42*Math.exp(-d/.9)+.03*Math.sin(t*.4+b.ph);
      b.z+=(to-b.z)*k;D.position.set(b.x,b.y,b.z-(1-in_)*3.2);D.rotation.set(0,0,0);D.scale.setScalar(1);D.updateMatrix();bricks.setMatrixAt(i,D.matrix)});
    bricks.instanceMatrix.needsUpdate=true;
  }
  const him=$('.him');let W=1,H=1,last=0,clock=0,dprCap=coarse?1:1.25,slow=0,seen=0;
  function size(){const w=innerWidth,v=canvas.clientHeight||innerHeight;gl.setPixelRatio(Math.min(devicePixelRatio||1,dprCap));gl.setSize(w,v,false);cam.aspect=w/v;cam.updateProjectionMatrix();H=2*cam.position.z*Math.tan(cam.fov*Math.PI/360);W=H*cam.aspect}
  function frame(ms){
    const still=calm.matches,dt=still?1:Math.min(.05,(ms-last)/1000||.016);last=ms;if(!still)clock+=dt;
    const m=still?0:1-Math.exp(-dt*4);mouse.x+=(mouse.tx-mouse.x)*m;mouse.y+=(mouse.ty-mouse.y)*m;
    const v=innerHeight,small=cam.aspect<1;let any=false;const heroMove=!still&&scrollY<v?[(-mouse.x*10).toFixed(1)+'px',(scrollY*.12).toFixed(1)+'px']:null;
    items.forEach(i=>{const r=i.pin.getBoundingClientRect(),s=i.sec.getBoundingClientRect();i.g.visible=r.top<v&&r.bottom>0;if(!i.g.visible)return;any=true;
      const[x,y,z]=small?i.tall:i.wide,e=clamp(1-r.top/v),h=clamp(-s.top/Math.max(1,s.height-v)),fit=small?1:Math.min(1,cam.aspect/1.6);
      i.g.position.set(x*W,y*H-r.top/v*H,0);i.g.scale.setScalar(z*fit*(still?1:mix(.8,1,ease(e))));i.step(i.turn,clock,dt,e,h)});
    const a0=$('#home').getBoundingClientRect(),a1=$('#contact').getBoundingClientRect(),wt=a0.bottom>0?a0.top:a1.top<v?a1.top:null;
    wall.visible=wt!==null;lens(wall.visible?'wall':'rest');canvas.style.clipPath=wall.visible?`inset(${Math.max(0,wt)}px 0 ${Math.max(0,v-(wt+(a0.bottom>0?a0:a1).height))}px)`:'';if(wall.visible){any=true;stepWall(wt,v,small,clock,dt)}
    const wv=false,wr=null;
    if(wv){any=true;const R=small?W*1.250:Math.min(W*.5,4.6),y=(small?.075:.1)*H-wr.top/v*H,base=small?Math.min(.5,W/5.4):.78*Math.min(1,cam.aspect/1.3);
      ring.forEach((q,i)=>{const w=wrap(i-spot),d=w>N/2?w-N:w,a=Math.abs(d);q.g.visible=a<1.7;if(!q.g.visible)return;const th=d*.72;q.g.position.set(Math.sin(th)*R*1.250,y,(Math.cos(th)-1)*R*1.150);q.g.rotation.y=-th*.55;q.g.scale.setScalar(q.s*base*mix(.82,1,ease(1-a)));q.step(q.turn,clock,dt,1,clamp(1-a*1.2))})}
    else ring.forEach(q=>q.g.visible=false);
    canvas.style.visibility=any?'':'hidden';if(any)gl.render(scene,cam);
    // if frames keep running long, render at 1x instead
    if(any&&!still&&dprCap>1){seen++;if(dt>.024)slow++;if(seen>=90){if(slow>45){dprCap=1;size()}seen=slow=0}}
    if(heroMove)him.style.setProperty('--hx',heroMove[0]),him.style.setProperty('--hy',heroMove[1]);
    if(!still&&!document.hidden)requestAnimationFrame(frame);
  }
  const once=()=>requestAnimationFrame(frame);
  paintTiles=()=>{if(calm.matches)once()};
  addEventListener('relayout',()=>{size();if(calm.matches)once()});
  addEventListener('scroll',()=>{if(calm.matches)once()},{passive:true});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){last=performance.now();once()}});
  calm.addEventListener('change',once);
  size();once();
}
try{objects()}catch(e){$('#bot').remove();console.warn('3D unavailable:',e.message)}
}
