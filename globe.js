// A locally rendered orthographic globe. The lit arcs are decorative, not live traffic.
(() => {
  const view = document.getElementById('globe');
  const motion = document.getElementById('motion');
  const ctx = view.getContext('2d');
  if (!ctx || typeof landPoints === 'undefined') return;
  const buffer = document.createElement('canvas'), bg = buffer.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const {PI, sin, cos, sqrt, max, min} = Math, rad = PI/180, TAU = PI*2;
  let seed = 1593;
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  // City centres in longitude, latitude order. Buldana is the home marker.
  const cities = {
    Buldana: [76.18457, 20.52933], // https://www.geonames.org/1275117/buldana.html
    Frankfurt: [8.6821, 50.1109],
    Paris: [2.3522, 48.8566],
    'New York': [-74.0060, 40.7128],
    Shanghai: [121.4737, 31.2304],
    Tokyo: [139.6503, 35.6762],
    Yellowknife: [-114.3725, 62.4541],
    Zurich: [8.5417, 47.3769],
    Edinburgh: [-3.1883, 55.9533],
    Giza: [31.2086, 30.0094],
    Dubai: [55.2708, 25.2048]
  };
  const names = Object.keys(cities);
  // Short first-person aspirations for each place.
  const notes = {
    Buldana: ['India · Hometown', 'Lonar Crater Lake · Buldana district',
      'I’d love to come home and run a hands-on security workshop where students build their first honeypot.'],
    Frankfurt: ['Germany', 'Frankfurt skyline · Commerzbank Tower',
      'I’d love to visit an internet exchange in Frankfurt on my way to Saarbrücken, where I hope to study cybersecurity.'],
    Paris: ['France', 'Eiffel Tower',
      'I hope to present a paper at a security conference in Paris, then spend the evening walking along the Seine.'],
    'New York': ['United States', 'Statue of Liberty',
      'I want to see the Statue of Liberty from the Staten Island Ferry and photograph the Manhattan skyline on the way back.'],
    Shanghai: ['China', 'Oriental Pearl Tower · Pudong',
      'I want to walk the Bund at dusk and learn how engineers keep busy port networks running through an outage.'],
    Tokyo: ['Japan', 'Tokyo Tower · Mount Fuji',
      'On Tokyo’s trains, I’d love to study which alerts people notice. I keep asking the same question about security warnings.'],
    Yellowknife: ['Canada', 'Northern lights · Great Slave Lake',
      'I want to spend a winter night by Great Slave Lake with a camera, waiting for the northern lights.'],
    Zurich: ['Switzerland', 'Grossmünster · Limmat riverfront',
      'I’d like to compare notes with researchers working on trustworthy machine learning, then walk along the Limmat to the lake.'],
    Edinburgh: ['Scotland', 'Edinburgh Castle',
      'I’d love to share my keystroke research at a seminar, then walk up Arthur’s Seat for a view of the city.'],
    Giza: ['Egypt', 'Great Sphinx · Giza pyramids',
      'I want to see the pyramids in the early light and sketch the Sphinx by hand, away from a screen.'],
    Dubai: ['United Arab Emirates', 'Burj Khalifa',
      'I’d like to meet the people who secure connected buildings and see the city from the Burj Khalifa after dark.']
  };
  const stars = Array.from({length:490},()=>[rnd(),rnd(),rnd(),rnd()]);
  const land = [];
  for (const [x,y] of landPoints) {
    const lat = (90-y*180)*rad;
    const count = cos(lat)<.38?1:2;
    for(let v=0;v<2;v++) for(let u=0;u<count;u++){
      const a=(360*x-180+(u-(count-1)/2)*1.12)*rad,b=lat+(v-.5)*1.12*rad;
      land.push([sin(a)*cos(b),sin(b),cos(a)*cos(b),rnd(),rnd()]);
    }
  }
  const glyphs = '0101010011:+/{}<>×';
  // A northern view keeps every marker visible on load and on reset.
  const home = {angle:51,tilt:51};
  const roll=-9*rad,cr=cos(roll),sr=sin(roll);
  let w,h,dpr,r,cx,cy,angle=home.angle,tilt=home.tilt,cl,sl,ct,st,nodes,signature;
  let selected=null;
  let paused=reduce.matches,onScreen=true,drag=null,raf=0,last=0,elapsed=0;
  function proj(lon,lat){
    const t=lon*rad, p=lat*rad;
    return rotate(sin(t)*cos(p),sin(p),cos(t)*cos(p));
  }
  function rotate(a,b,c){
    const z=a*sl+c*cl;
    const x=a*cl-c*sl,y=z*st-b*ct;
    return [x*cr-y*sr,x*sr+y*cr,z*ct+b*st];
  }
  function line(g,pts,col,sw=1){
    g.beginPath();
    let gap=true;
    for(const p of pts){
      if(!p||p[2]<-.01){gap=true;continue;}
      const x=p[0]*r,y=p[1]*r;
      if(gap)g.moveTo(x,y);else g.lineTo(x,y);
      gap=false;
    }
    g.lineWidth=sw;g.strokeStyle=col;g.stroke();
  }
  function circle(g,x,y,sz,c,sw=0){
    g.beginPath();g.arc(x,y,sz,0,TAU);
    if(sw){g.strokeStyle=c;g.lineWidth=sw;g.stroke();}
    else{g.fillStyle=c;g.fill();}
  }
  function glow(g,x,y,sz,intensity){
    const gradient=g.createRadialGradient(x,y,0,x,y,sz);
    gradient.addColorStop(0,'rgba(255,50,64,'+intensity+')');
    gradient.addColorStop(.24,'rgba(255,28,50,'+intensity*.47+')');
    gradient.addColorStop(1,'rgba(255,25,38,0)');
    circle(g,x,y,sz,gradient);
  }
  function arc(a,b,alt){
    const omega=Math.acos(min(1,max(-1,a.reduce((s,v,j)=>s+v*b[j],0))));
    return Array.from({length:121},(_,n)=>{
      const f=n/120, k=(1+alt*sin(PI*f))/sin(omega);
      let p=a.map((v,j)=>(v*sin(omega*(1-f))+b[j]*sin(omega*f))*k);
      if(p[2]<0 && p[0]**2+p[1]**2>1)p[2]=.0001;
      return p;
    });
  }
  function render(){
    cl=cos(angle*rad);sl=sin(angle*rad);ct=cos(tilt*rad);st=sin(tilt*rad);
    const g=bg;
    g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,w,h);g.translate(cx,cy);
    for(const [a,b,c,d] of stars){
      const x=(a-.5)*w,y=(b-.5)*h;
      if(Math.hypot(x,y)<r||Math.abs(x)>.44*w)continue;
      g.globalAlpha=d*.57;
      g.fillStyle=c>.93?'#fa424b':'#bfc6df';
      g.fillRect(x,y,c*1.8+.2,c*1.8+.2);
    }
    g.globalAlpha=1;
    const scale=r/235;
    // Astronomical dial and four sight marks.
    g.setLineDash([1,5]);circle(g,0,0,r*1.21,'#73768265',.95);g.setLineDash([]);
    circle(g,0,0,r*1.10,'#9295a22b',.75);
    for(let n=0;n<180;n++){
      const a=TAU*n/180, k=n%15===0?1.15:n%5===0?1.13:1.114;
      line(g,[[cos(a)*1.1,sin(a)*1.1],[cos(a)*k,sin(a)*k]],n%15===0?'#ff4a56a0':'#b1b7c652',.8);
    }
    for(const a of [-1,1])for(const b of [-1,1]){
      const x=a*1.13,y=b*.88;
      line(g,[[x-.02,y],[x+.02,y]],'#9a9fa992');line(g,[[x,y-.02],[x,y+.02]],'#9a9fa992');
    }
    const grad=g.createRadialGradient(-r*.4,-r*.42,r*.03,0,0,r);
    grad.addColorStop(0,'#252730');grad.addColorStop(.47,'#161921');grad.addColorStop(.84,'#101118');grad.addColorStop(.986,'#191922');grad.addColorStop(1,'#33333d');
    g.shadowBlur=34*scale*dpr;g.shadowColor='#c9d5ff17';
    circle(g,0,0,r,grad);g.shadowBlur=0;
    g.save();g.beginPath();g.arc(0,0,r,0,TAU);g.clip();
    for(let j=-75;j<=75;j+=15)line(g,Array.from({length:181},(_,i)=>proj(i*2-180,j)),'#abc3ea39',.58);
    for(let j=-180;j<180;j+=15)line(g,Array.from({length:91},(_,i)=>proj(j,i*2-90)),'#abc3ea39',.58);
    g.textAlign='center';g.textBaseline='middle';
    g.font='600 '+max(3.2,r*.021)+'px Jet, monospace';
    g.fillStyle='#e9edf8';
    for(const [a,b,c,l,q] of land){
      const [x,y,z]=rotate(a,b,c);
      if(z<=.015)continue;
      const light=max(.08,.50-y*.34-x*.16+z*.31);
      g.globalAlpha=min(.95,(.41+.59*l)*light*(z<.32?.62:1));
      if(z>.38&&q>.28)g.fillText(glyphs[Math.floor(l*glyphs.length)],r*x,r*y);
      else {const sz=(.004+l*.006)*r;g.fillRect(r*x-sz/2,r*y-sz/2,sz,sz);}
    }
    g.globalAlpha=1;
    const shade=g.createLinearGradient(0,-r,0,r);
    shade.addColorStop(0,'#090a0c00');shade.addColorStop(.5,'#090a0c00');shade.addColorStop(1,'#06070ce3');
    g.fillStyle=shade;g.fillRect(-r,-r,2*r,2*r);g.restore();
    circle(g,0,0,r,'#c0cada65',.8);
    nodes=Object.fromEntries(names.map(name=>[name,proj(...cities[name])]));
    // The two valleys of the signature are Giza and Buldana. The upper
    // glint is a bend in the stroke, never a twelfth geographic marker.
    const ny=nodes['New York'], end=nodes.Tokyo;
    const bend=[(nodes.Giza[0]+nodes.Buldana[0])/2,(ny[1]+end[1])/2+.16,1];
    signature=[ny,nodes.Giza,bend,nodes.Buldana,end];
    paint();
  }
  function atHome(){return angle===home.angle && tilt===home.tilt;}
  function trace(path,progress,alpha){
    if(alpha<=0 || progress<=0)return;
    const n=path.length-1,steps=progress*n,index=min(n-1,Math.floor(steps));
    const a=path[index],b=path[index+1],k=steps-index;
    const tip=a.map((v,j)=>v+(b[j]-v)*k);
    const trail=path.slice(0,index+1).concat([tip]);
    ctx.save();
    ctx.globalAlpha=alpha;
    ctx.lineJoin='round';ctx.lineCap='round';
    line(ctx,trail,'#ff425020',4);
    line(ctx,trail,'#ff5362c7',1.1);
    if(progress<1){
      glow(ctx,tip[0]*r,tip[1]*r,12,.95);
      circle(ctx,tip[0]*r,tip[1]*r,1.6,'#ffe6de');
    }
    ctx.restore();
  }
  function paint(){
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,view.width,view.height);
    ctx.drawImage(buffer,0,0);ctx.setTransform(dpr,0,0,dpr,cx*dpr,cy*dpr);
    const t=elapsed/1000;
    // A brief W appears between quiet intervals. Hover isolates one route.
    if(selected && selected!=='Buldana' && nodes.Buldana[2]>=0){
      const path=arc(nodes.Buldana,nodes[selected],.06);
      trace(path,1,.46);
      if(!paused)trace(path,(t*.42)%1,.85);
    }else if(atHome() && !drag){
      const phase=(t+.45)%10;
      const reveal=paused || selected ? 1 : min(1,phase/3.4);
      const alpha=paused || selected ? .74 : min(.86,max(0,(6.4-phase)*.53));
      trace(signature,reveal,alpha);
    }
    for(const name of names){
      const [x,y,z]=nodes[name];
      if(z<0)continue;
      let sz=1.08;
      for(const other of names){
        if(other===name||nodes[other][2]<0)continue;
        const [u,v]=nodes[other];
        sz=min(sz,max(.54,Math.hypot(x-u,y-v)*14));
      }
      const px=x*r, py=y*r, lit=name===selected, origin=name==='Buldana';
      const dot=max(2.3,min(4,r*.015))*sz;
      glow(ctx,px,py,max(10,sz*r*.085),lit||origin?.98:.82);
      circle(ctx,px,py,dot*2.1,'#ff657768',.95);
      circle(ctx,px,py,dot,lit?'#fff':'#ff4353');
      circle(ctx,px,py,dot*.49,'#ffe9dc');
      if(origin||lit){
        circle(ctx,px,py,max(8,r*.047),lit?'#fff':'#ffa3ae',1);
        if(!paused){
          const f=(t%3.5)/3.5;
          ctx.globalAlpha=1-f;
          circle(ctx,px,py,max(8,r*.047)+f*15,'#ff747f',1);
          ctx.globalAlpha=1;
        }
      }
    }
    if(!selected && atHome()){
      const [a,b]=nodes.Buldana, px=a*r, py=b*r;
      const offset=max(23,min(35,r*.14));
      ctx.strokeStyle='#ffa0ab';ctx.lineWidth=1;
      ctx.beginPath();ctx.moveTo(px,py+max(8,r*.05));ctx.lineTo(px,py+offset);ctx.stroke();
      ctx.font='600 11px Jet, monospace';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.fillStyle='#090a0de8';ctx.fillRect(px-31,py+offset,62,19);
      ctx.fillStyle='#ffced3';ctx.fillText('Buldana',px,py+offset+10);
    }
    if(selected && nodes[selected][2]>=0){
      const [a,b]=nodes[selected];
      const label=selected==='Buldana'?'Buldana · Hometown':selected==='Dubai'?'Dubai, UAE':selected;
      ctx.font='600 11px Jet, monospace';ctx.textAlign='center';ctx.textBaseline='middle';
      const width=ctx.measureText(label).width+22;
      const bound=max(0,r*1.08-width/2);
      const left=max(-bound,min(bound,a*r)),top=b*r+(b<-.68?25:-25);
      ctx.fillStyle='#090a0df5';ctx.fillRect(left-width/2,top-12,width,24);
      ctx.strokeStyle='#ff66789e';ctx.lineWidth=1;ctx.strokeRect(left-width/2,top-12,width,24);
      ctx.fillStyle='#fff';ctx.fillText(label,left,top);
    }
  }
  function locate(event){
    if(!nodes)return null;
    const bounds=view.getBoundingClientRect();
    const px=(event.clientX-bounds.left)*w/bounds.width-cx;
    const py=(event.clientY-bounds.top)*h/bounds.height-cy;
    let next=null,closest=event.pointerType==='mouse'?14:23;
    for(const name of names){
      const [x,y,z]=nodes[name];
      if(z<0)continue;
      const distance=Math.hypot(px-r*x,py-r*y);
      if(distance<closest){closest=distance;next=name;}
    }
    if(!next && atHome()){
      const [a,b]=nodes.Buldana;
      if(Math.abs(px-a*r)<34 && py>b*r && py<b*r+max(23,min(35,r*.14))+22)return 'Buldana';
    }
    return next;
  }
  function hover(name){
    view.style.cursor=drag?'grabbing':name?'pointer':'grab';
    if(selected!==name){selected=name;paint();}
  }
  function resize(){
    w=view.clientWidth;h=view.clientHeight;if(!w||!h)return;
    dpr=min(2.25,Math.max(1.5,window.devicePixelRatio||1));
    buffer.width=view.width=Math.round(w*dpr);buffer.height=view.height=Math.round(h*dpr);
    cx=w*.501;cy=h*.487;r=min(w*.369,h*.39);
    render();
  }
  function frame(now){
    if(!onScreen||paused||document.hidden||!panel.hidden){raf=0;return;}
    if(now-last>32){elapsed+=min(now-last,64);last=now;paint();}
    raf=requestAnimationFrame(frame);
  }
  function run(){
    if(panel.hidden&&!raf&&onScreen&&!paused&&!document.hidden)raf=requestAnimationFrame(frame);
    if(nodes && panel.hidden)paint();
    motion.classList.toggle('paused',paused);
    motion.title=paused?'Animate globe':'Pause globe';
    motion.setAttribute('aria-label',motion.title);
  }
  const area=view.closest('.hero-art');
  const ui=id=>document.getElementById(id);
  const explore=ui('explore-cities'), panel=ui('city-panel'), index=ui('city-index');
  const story=ui('city-story'), exit=ui('city-exit'), step=ui('city-step');
  const sketch=binarySketch(ui('city-drawing'));
  let current=null, flight=null, lastPoint=null, pending=false;
  const number=n=>String(n).padStart(2,'0');
  function animate(el,frames,duration,delay=0){
    if (paused || reduce.matches || !el.animate) return null;
    return el.animate(frames,{duration,delay,easing:'cubic-bezier(.25,.72,.22,1)',fill:'backwards'});
  }
  function zoom(name,reverse=false){
    flight?.cancel();
    area.classList.toggle('city-return',false);
    if(!reverse){
      if(nodes[name][2]<0){
        [angle,tilt]=cities[name];
        render();
      }
      const [x,y]=nodes[name];
      lastPoint=[(cx+r*x)/w,(cy+r*y)/h];
    }
    if(!lastPoint)return;
    const [u,v]=lastPoint;
    view.style.transformOrigin=(100*u)+'% '+(100*v)+'%';
    const move='translate('+((.5-u)*100)+'%,'+((.5-v)*100)+'%)';
    const frames=[
      {transform:'translate(0%,0%) scale(1)',opacity:1},
      {transform:move+' scale(2.5)',opacity:.78,offset:reverse ? .64 : .54},
      {transform:move+' scale(5.4)',opacity:0}
    ];
    if(reverse){frames.reverse();lastPoint=null;}
    flight=animate(view,frames,reverse?450:780);
    if(reverse && flight){
      area.classList.toggle('city-return',true);
      flight.onfinish=()=>area.classList.toggle('city-return',false);
    }
  }
  function reveal(list){
    panel.hidden=false;
    index.hidden=!list;
    story.hidden=step.hidden=list;
    area.dataset.open=list?'index':'city';
    view.setAttribute('aria-hidden','true');
    explore.setAttribute('aria-expanded','true');
    if(raf)cancelAnimationFrame(raf);
    raf=0;
  }
  function focusInside(control){
    control.focus({preventScroll:true});
    const rect=panel.getBoundingClientRect();
    if(rect.top<64 || rect.bottom>innerHeight){
      panel.scrollIntoView({behavior:reduce.matches?'instant':'smooth',block:'center'});
    }
  }
  function showIndex(){
    const fromCity=!!current;
    current=null;
    reveal(true);
    animate(index,[{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],230);
    focusInside(fromCity ? ui('city-options').children[lastIndex] : exit);
  }
  let lastIndex=0;
  function openCity(name){
    const fromMap=!current;
    const i=names.indexOf(name);
    lastIndex=i;
    current=name;
    if(fromMap){
      // Keep the map visible as the camera moves, without scaling up the tooltip.
      hover(null);
      zoom(name);
    }
    const [country,landmark,plan]=notes[name];
    ui('city-name').textContent=name;
    ui('city-country').textContent=country;
    ui('city-count').textContent=number(i+1)+' / '+names.length;
    ui('city-landmark').textContent=landmark;
    ui('city-plan').textContent=plan;
    ui('city-plate').setAttribute('aria-label','Zoom binary sketch of '+landmark);
    reveal(false);
    sketch(name);
    const delay=fromMap?375:0;
    story.getAnimations().forEach(a=>a.cancel());
    ui('city-drawing').getAnimations().forEach(a=>a.cancel());
    if(fromMap)animate(panel,[{opacity:0},{opacity:1}],320,delay);
    animate(story,[{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],320,delay);
    animate(ui('city-drawing'),[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}],680,delay);
    if(fromMap)focusInside(exit);
  }
  function close(){
    current=null;
    panel.hidden=true;
    delete area.dataset.open;
    view.setAttribute('aria-hidden','false');
    explore.setAttribute('aria-expanded','false');
    hover(null);
    zoom(null,true);
    run();
    explore.focus({preventScroll:true});
  }
  function advance(delta){
    openCity(names[(names.indexOf(current)+delta+names.length)%names.length]);
  }
  names.forEach((name,i)=>{
    const b=document.createElement('button');
    b.type='button';b.dataset.number=number(i+1);b.textContent=name;
    b.addEventListener('click',()=>openCity(name));
    ui('city-options').append(b);
  });
  explore.hidden=false;
  explore.addEventListener('click',showIndex);
  ui('city-menu').addEventListener('click',showIndex);
  ui('city-prev').addEventListener('click',()=>advance(-1));
  ui('city-next').addEventListener('click',()=>advance(1));
  exit.addEventListener('click',close);
  panel.addEventListener('keydown',e=>{
    if(e.key==='Escape'){e.preventDefault();close();}
    if(current && (e.key==='ArrowLeft'||e.key==='ArrowRight')){
      e.preventDefault();advance(e.key==='ArrowLeft'?-1:1);
    }
  });
  view.addEventListener('pointerdown',e=>{
    if(e.button!==0 || !e.isPrimary || drag || !panel.hidden)return;
    const name=locate(e);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,angle,tilt,name,moved:false};
    view.setPointerCapture(e.pointerId);
    hover(name);
  });
  view.addEventListener('pointermove',e=>{
    if(!panel.hidden)return;
    if(!drag){if(e.pointerType==='mouse')hover(locate(e));return;}
    if(e.pointerId!==drag.id)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.moved && Math.hypot(dx,dy)<(e.pointerType==='touch'?9:5))return;
    drag.moved=true;
    hover(null);
    angle=drag.angle-dx*.32;
    tilt=max(-70,min(70,drag.tilt+dy*.27));
    if(!pending){pending=true;requestAnimationFrame(()=>{render();pending=false;});}
  });
  view.addEventListener('pointerup',e=>{
    if(!drag || e.pointerId!==drag.id)return;
    const {name,moved}=drag;
    drag=null;
    if(name && !moved)openCity(name);
    else hover(e.pointerType==='mouse'?locate(e):null);
  });
  function cancel(e){
    if(drag?.id===e.pointerId){drag=null;hover(null);}
  }
  view.addEventListener('lostpointercapture',cancel);
  view.addEventListener('pointercancel',cancel);
  view.addEventListener('pointerleave',()=>{if(!drag && panel.hidden)hover(null);});
  view.addEventListener('dblclick',()=>{hover(null);angle=home.angle;tilt=home.tilt;render();});
  motion.addEventListener('click',()=>{paused=!paused;run();});
  document.addEventListener('visibilitychange',run);
  reduce.addEventListener('change',()=>{paused=reduce.matches;run();});
  new IntersectionObserver(([entry])=>{onScreen=entry.isIntersecting;run();}).observe(view);
  new ResizeObserver(resize).observe(view);resize();run();
  document.fonts.load('600 10px Jet').then(resize);
})();
