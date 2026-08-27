const screens=[...document.querySelectorAll('.screen')];
const screenOrder=screens.map(s=>s.id);
let current=0;
const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ================= progress thread ================= */
const threadKnots=[...document.querySelectorAll('.rakhi-thread .knot')];
const threadBow=document.querySelector('.thread-bow');
function updateThread(index){
  threadKnots.forEach((k,i)=>{
    k.classList.toggle('done',i<index);
    k.classList.toggle('current',i===index);
  });
  threadBow.classList.toggle('done',index>=screenOrder.length-1);
}

/* ================= screen navigation ================= */
function show(id){
  const n=document.getElementById(id),o=screens[current];
  if(n===o)return;
  o.classList.remove('active');o.classList.add('out');
  setTimeout(()=>o.classList.remove('out'),520);
  n.classList.add('active');current=screens.indexOf(n);
  updateThread(current);
  if(id==='s7')setTimeout(launchFinale,250);
}
updateThread(0);

document.querySelectorAll('[data-next]').forEach(b=>b.addEventListener('click',()=>show(b.dataset.next)));

document.addEventListener('keydown',e=>{
  if(e.key==='ArrowRight'&&current<screens.length-1)show(screens[current+1].id);
  if(e.key==='ArrowLeft'&&current>0)show(screens[current-1].id);
});

/* ================= preloader ================= */
(function initPreloader(){
  const pre=document.getElementById('preloader');
  const fill=document.getElementById('progressFill');
  const urls=[...document.querySelectorAll('.curtain-stage .poster')].map(i=>i.src);
  document.querySelectorAll('#s3 img').forEach(i=>urls.push(i.src));
  let loaded=0;
  const total=Math.max(urls.length,1);
  function bump(){loaded++;fill.style.width=Math.min(100,(loaded/total)*100)+'%';}
  urls.forEach(src=>{
    const im=new Image();
    im.onload=bump;im.onerror=bump;
    im.src=src;
  });
  const minTime=new Promise(res=>setTimeout(res,900));
  const imagesDone=new Promise(res=>{
    const check=setInterval(()=>{if(loaded>=total){clearInterval(check);res();}},60);
  });
  Promise.all([minTime,imagesDone]).then(()=>{
    fill.style.width='100%';
    setTimeout(()=>pre.classList.add('hide'),200);
  });
  // safety fallback in case something never fires
  setTimeout(()=>pre.classList.add('hide'),4500);
})();

/* ================= gift: press & hold to untie ================= */
(function initGift(){
  const btn=document.getElementById('giftBtn');
  const ring=document.getElementById('ringFill');
  const hint=document.getElementById('holdHint');
  const CIRC=2*Math.PI*64;
  ring.style.strokeDasharray=CIRC;
  ring.style.strokeDashoffset=CIRC;
  const HOLD_MS=1000;
  let raf=null,startT=null,holding=false,done=false;

  function frame(t){
    if(!holding)return;
    if(!startT)startT=t;
    const p=Math.min(1,(t-startT)/HOLD_MS);
    ring.style.strokeDashoffset=CIRC*(1-p);
    if(p>=1){complete();return;}
    raf=requestAnimationFrame(frame);
  }
  function start(e){
    if(done)return;
    e.preventDefault();
    holding=true;startT=null;
    hint.textContent='keep holding...';
    raf=requestAnimationFrame(frame);
  }
  function cancel(){
    if(done)return;
    if(holding && startT){
      const elapsed=performance.now()-startT;
      if(elapsed<HOLD_MS*0.97){
        btn.classList.add('shake');
        setTimeout(()=>btn.classList.remove('shake'),400);
        hint.textContent='press & hold';
      }
    }
    holding=false;
    cancelAnimationFrame(raf);
    ring.style.transition='stroke-dashoffset .4s ease';
    ring.style.strokeDashoffset=CIRC;
    setTimeout(()=>{ring.style.transition='stroke-dashoffset .05s linear';},400);
  }
  function complete(){
    done=true;holding=false;
    hint.style.opacity='0';
    btn.classList.add('opened');
    btn.setAttribute('aria-label','Surprise unlocked');
    setTimeout(()=>show('s2'),650);
  }
  btn.addEventListener('pointerdown',start);
  btn.addEventListener('pointerup',cancel);
  btn.addEventListener('pointerleave',cancel);
  btn.addEventListener('pointercancel',cancel);
})();

/* ================= photo cards: flip + tilt ================= */
(function initPhotoCards(){
  document.querySelectorAll('.photo-card').forEach(card=>{
    function toggle(){card.classList.toggle('flipped');}
    card.addEventListener('click',toggle);
    card.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle();}});

    if(!reduceMotion && window.matchMedia('(hover:hover)').matches){
      card.addEventListener('mousemove',e=>{
        const r=card.getBoundingClientRect();
        const px=(e.clientX-r.left)/r.width-0.5;
        const py=(e.clientY-r.top)/r.height-0.5;
        const base=card.classList.contains('flipped')?180:0;
        card.querySelector('.card-inner').style.transform=
          `rotateY(${base + px*14}deg) rotateX(${-py*14}deg)`;
      });
      card.addEventListener('mouseleave',()=>{
        card.querySelector('.card-inner').style.transform='';
      });
    }
  });
})();

/* ================= video curtains: lazy reveal ================= */
(function initCurtains(){
  document.querySelectorAll('.video-screen').forEach(section=>{
    const src=section.dataset.video;
    const stage=section.querySelector('.curtain-stage');
    const btn=section.querySelector('.curtain-btn');
    const video=section.querySelector('video');
    let opened=false;
    btn.addEventListener('click',()=>{
      if(opened)return;
      opened=true;
      stage.classList.add('open');
      video.src=src;
      video.load();
      setTimeout(()=>{
        video.play().catch(()=>{/* autoplay blocked, user can tap controls */});
      },500);
    });
  });
})();

/* ================= envelope: 3D open ================= */
(function initEnvelope(){
  const btn=document.getElementById('letterBtn');
  let opened=false;
  btn.addEventListener('click',()=>{
    if(opened)return;
    opened=true;
    btn.classList.add('opening');
    setTimeout(()=>show('s6'),640);
  });
})();

/* ================= restart ================= */
document.getElementById('restart').addEventListener('click',()=>{
  screens.forEach(s=>s.classList.remove('active','out'));
  current=0;
  document.getElementById('s1').classList.add('active');
  updateThread(0);

  const giftBtn=document.getElementById('giftBtn');
  giftBtn.classList.remove('opened');
  document.getElementById('holdHint').style.opacity='';
  document.getElementById('holdHint').textContent='press & hold';

  document.querySelectorAll('.photo-card.flipped').forEach(c=>c.classList.remove('flipped'));

  document.querySelectorAll('.video-screen').forEach(section=>{
    const stage=section.querySelector('.curtain-stage');
    const video=section.querySelector('video');
    stage.classList.remove('open');
    video.pause();
    video.removeAttribute('src');
    video.load();
  });

  document.getElementById('letterBtn').classList.remove('opening');

  document.getElementById('secretMsg').classList.remove('show');
  secretTaps=0;
});

/* ================= ambient drifting petals ================= */
(function initPetals(){
  const host=document.getElementById('petals');
  const glyphs=['❀','✦','🌼'];
  const colors=['#f2a65c','#ffd27a','#e8748f'];
  const count=reduceMotion?0:(window.innerWidth<700?8:14);
  for(let i=0;i<count;i++){
    const el=document.createElement('span');
    el.className='petal';
    el.textContent=glyphs[i%glyphs.length];
    el.style.left=(Math.random()*100)+'vw';
    el.style.color=colors[i%colors.length];
    el.style.fontSize=(10+Math.random()*14)+'px';
    const dur=14+Math.random()*14;
    el.style.animationDuration=dur+'s';
    el.style.animationDelay=(-Math.random()*dur)+'s';
    host.appendChild(el);
  }
})();

/* ================= secret heart easter egg ================= */
let secretTaps=0,secretTimer=null;
document.getElementById('secretHeart').addEventListener('click',e=>{
  e.currentTarget.classList.remove('pulse');
  void e.currentTarget.offsetWidth;
  e.currentTarget.classList.add('pulse');
  secretTaps++;
  clearTimeout(secretTimer);
  secretTimer=setTimeout(()=>{secretTaps=0;},1400);
  if(secretTaps>=3){
    document.getElementById('secretMsg').classList.add('show');
  }
});

/* ================= finale: confetti + fireworks ================= */
let finaleRunning=false;
function launchFinale(){
  if(finaleRunning)return;
  finaleRunning=true;
  const canvas=document.getElementById('confetti');
  const ctx=canvas.getContext('2d');
  function resize(){canvas.width=window.innerWidth;canvas.height=window.innerHeight;}
  resize();
  window.addEventListener('resize',resize);

  const colors=['#f2a65c','#ffd27a','#c9622e','#fff4e4','#8a3d1a'];
  const pieces=[];
  const N=reduceMotion?0:(window.innerWidth<700?60:110);
  for(let i=0;i<N;i++){
    pieces.push({
      x:Math.random()*canvas.width,
      y:-20-Math.random()*canvas.height*.5,
      w:6+Math.random()*6,
      h:8+Math.random()*10,
      color:colors[Math.floor(Math.random()*colors.length)],
      rot:Math.random()*360,
      vRot:(Math.random()-.5)*10,
      vy:2+Math.random()*3,
      vx:(Math.random()-.5)*2,
      sway:Math.random()*Math.PI*2
    });
  }

  const fireworks=[];
  function spawnFirework(x,y){
    const fCount=22;
    const color=colors[Math.floor(Math.random()*colors.length)];
    for(let i=0;i<fCount;i++){
      const ang=(Math.PI*2*i)/fCount;
      const speed=2+Math.random()*3;
      fireworks.push({x,y,vx:Math.cos(ang)*speed,vy:Math.sin(ang)*speed,life:1,color});
    }
  }
  if(!reduceMotion){
    spawnFirework(canvas.width*0.3,canvas.height*0.32);
    setTimeout(()=>spawnFirework(canvas.width*0.7,canvas.height*0.26),260);
    setTimeout(()=>spawnFirework(canvas.width*0.5,canvas.height*0.4),520);
  }

  let frame=0;
  const maxFrames=340;
  function tick(){
    frame++;
    ctx.clearRect(0,0,canvas.width,canvas.height);

    pieces.forEach(p=>{
      p.sway+=0.05;
      p.x+=p.vx+Math.sin(p.sway)*0.6;
      p.y+=p.vy;
      p.rot+=p.vRot;
      ctx.save();
      ctx.translate(p.x,p.y);
      ctx.rotate(p.rot*Math.PI/180);
      ctx.fillStyle=p.color;
      ctx.fillRect(-p.w/2,-p.h/2,p.w,p.h);
      ctx.restore();
    });

    for(let i=fireworks.length-1;i>=0;i--){
      const f=fireworks[i];
      f.x+=f.vx;f.y+=f.vy;f.vy+=0.03;f.life-=0.018;
      if(f.life<=0){fireworks.splice(i,1);continue;}
      ctx.save();
      ctx.globalAlpha=Math.max(f.life,0);
      ctx.fillStyle=f.color;
      ctx.beginPath();
      ctx.arc(f.x,f.y,2.4,0,Math.PI*2);
      ctx.fill();
      ctx.restore();
    }

    if(frame<maxFrames || fireworks.length){
      requestAnimationFrame(tick);
    }else{
      ctx.clearRect(0,0,canvas.width,canvas.height);
      finaleRunning=false;
    }
  }
  requestAnimationFrame(tick);
}
