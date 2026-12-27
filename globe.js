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
  // City centres in longitude, latitude order. Routes use names so reordering
  // the markers cannot silently change their destinations.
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
  const routes = [
    ['New York','Paris',.21], ['Edinburgh','Yellowknife',.18],
    ['Yellowknife','Tokyo',.16], ['Frankfurt','Shanghai',.22],
    ['Dubai','Tokyo',.21], ['Giza','Zurich',.13], ['Frankfurt','Dubai',.17],
    ['Tokyo','Shanghai',.07], ['Yellowknife','New York',.12],
    ['New York','Edinburgh',.16], ['Edinburgh','Frankfurt',.05],
    ['Paris','Zurich',.025], ['Dubai','Giza',.09], ['Shanghai','Dubai',.15],
    ['Dubai','Buldana',.05], ['Buldana','Shanghai',.09]
  ];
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
  const home = {angle:34,tilt:54};
  let w,h,dpr,r,cx,cy,angle=home.angle,tilt=home.tilt,cl,sl,ct,st,nodes,paths;
  let selected=null, labelTimer;
  let paused=reduce.matches,onScreen=true,drag=null,raf=0,last=0,elapsed=0;
  function proj(lon,lat){
    const t=lon*rad, p=lat*rad;
    return rotate(sin(t)*cos(p),sin(p),cos(t)*cos(p));
  }
  function rotate(a,b,c){
    const z=a*sl+c*cl;
    return [a*cl-c*sl,z*st-b*ct,z*ct+b*st];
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
    paths=routes.map(([a,b,k])=>arc(nodes[a],nodes[b],k));
    paths.forEach((p,i)=>{
      line(g,p,'#f8193325',3.8*scale);
      line(g,p,i<7?'#ff4354df':'#ff364795',i<7?1.05:.8);
    });
    names.forEach(name=>{
      const [x,y,z]=nodes[name];
      if(z<0)return;
      // Keep nearby European markers distinct without shifting their positions.
      let sz=1.08;
      for(const other of names){
        if(other===name||nodes[other][2]<0)continue;
        const [u,v]=nodes[other];
        sz=min(sz,max(.54,Math.hypot(x-u,y-v)*14));
      }
      glow(g,r*x,r*y,sz*r*.092,.93);
      circle(g,r*x,r*y,r*.027*sz,'#ff354aa0',.9);
      circle(g,r*x,r*y,r*.014*sz,'#ff3248');
      circle(g,r*x,r*y,r*.007*sz,'#fff3db');
      if(name==='Buldana')circle(g,r*x,r*y,max(8,r*.05),'#ffb3bc',1);
    });
    paint();
  }
  function paint(){
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,view.width,view.height);
    ctx.drawImage(buffer,0,0);ctx.setTransform(dpr,0,0,dpr,cx*dpr,cy*dpr);
    const t=elapsed/1000;
    paths.forEach((path,i)=>{
      const pos=((t/(3.8+(i*7%6)) + i*.217)%1)*119;
      const k=Math.floor(pos),p=path[k],q=path[k+1];
      if(p[2]<0||q[2]<0)return;
      const x=r*(p[0]+(q[0]-p[0])*(pos-k)),y=r*(p[1]+(q[1]-p[1])*(pos-k));
      glow(ctx,x,y,10,.94);circle(ctx,x,y,max(1.1,r*.006),'#ffd7c9');
    });
    const [x,y,z]=nodes[names[Math.floor(t/2)%names.length]],f=t%2/2;
    if(z>0){ctx.globalAlpha=1-f;circle(ctx,x*r,y*r,(.04+f*.13)*r,'#ff6269',1);ctx.globalAlpha=1;}
    if(!selected && angle===home.angle && tilt===home.tilt){
      const [a,b]=nodes.Buldana, px=a*r, py=b*r;
      const offset=max(24,min(38,r*.17));
      ctx.strokeStyle='#ffa0ab';ctx.lineWidth=1;
      ctx.beginPath();ctx.moveTo(px,py+max(8,r*.05));ctx.lineTo(px,py+offset);ctx.stroke();
      ctx.font='600 11px Jet, monospace';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.fillStyle='#090a0de8';ctx.fillRect(px-31,py+offset,62,19);
      ctx.fillStyle='#ffced3';ctx.fillText('Buldana',px,py+offset+10);
    }
    if(selected && nodes[selected][2]>=0){
      const [a,b]=nodes[selected];
      const label=selected==='Buldana'?'Buldana · Hometown':selected==='Dubai'?'Dubai, UAE':selected;
      ctx.font='600 11px Jet, monospace';
      ctx.textAlign='center';ctx.textBaseline='middle';
      const width=ctx.measureText(label).width+18;
      const bound=max(0,r*1.08-width/2);
      const left=max(-bound,min(bound,a*r)),top=b*r+(b<-.7?24:-24);
      ctx.fillStyle='#0b0c11f5';ctx.fillRect(left-width/2,top-11,width,22);
      ctx.strokeStyle='#ff525c95';ctx.lineWidth=1;ctx.strokeRect(left-width/2,top-11,width,22);
      ctx.fillStyle='#fff';ctx.fillText(label,left,top);
    }
  }
  function labelCity(event){
    if(!nodes)return;
    const bounds=view.getBoundingClientRect();
    const px=(event.clientX-bounds.left)*w/bounds.width-cx;
    const py=(event.clientY-bounds.top)*h/bounds.height-cy;
    let next=null,closest=event.pointerType==='touch'?20:12;
    for(const name of names){
      const [x,y,z]=nodes[name];
      if(z<0)continue;
      const distance=Math.hypot(px-r*x,py-r*y);
      if(distance<closest){closest=distance;next=name;}
    }
    if(selected!==next){selected=next;paint();}
  }
  function hideLabel(){
    clearTimeout(labelTimer);
    if(selected){selected=null;paint();}
  }
  function resize(){
    w=view.clientWidth;h=view.clientHeight;if(!w||!h)return;
    dpr=min(2.25,Math.max(1.5,window.devicePixelRatio||1));
    buffer.width=view.width=Math.round(w*dpr);buffer.height=view.height=Math.round(h*dpr);
    cx=w*.501;cy=h*.487;r=min(w*.369,h*.39);
    render();
  }
  function frame(now){
    if(!onScreen||paused||document.hidden){raf=0;return;}
    if(now-last>32){elapsed+=min(now-last,64);last=now;paint();}
    raf=requestAnimationFrame(frame);
  }
  function run(){
    if(!raf&&onScreen&&!paused&&!document.hidden)raf=requestAnimationFrame(frame);
    motion.classList.toggle('paused',paused);
    motion.title=paused?'Animate globe':'Pause globe';
    motion.setAttribute('aria-label',motion.title);
  }
  view.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    clearTimeout(labelTimer);
    labelCity(e);
    if(e.pointerType!=='mouse')labelTimer=setTimeout(hideLabel,2600);
    drag=[e.clientX,e.clientY,angle,tilt];view.setPointerCapture(e.pointerId);
  });
  let pending=false;
  view.addEventListener('pointermove',e=>{
    if(!drag){if(e.pointerType==='mouse')labelCity(e);return;}
    if(selected&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<4)return;
    hideLabel();
    angle=drag[2]-(e.clientX-drag[0])*.32;
    tilt=max(-70,min(70,drag[3]+(e.clientY-drag[1])*.27));
    if(!pending){pending=true;requestAnimationFrame(()=>{render();pending=false;});}
  });
  view.addEventListener('lostpointercapture',()=>drag=null);
  view.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')hideLabel();});
  view.addEventListener('pointercancel',hideLabel);
  view.addEventListener('dblclick',()=>{hideLabel();angle=home.angle;tilt=home.tilt;render();});
  motion.addEventListener('click',()=>{paused=!paused;run();});
  document.addEventListener('visibilitychange',run);
  reduce.addEventListener('change',()=>{paused=reduce.matches;run();});
  new IntersectionObserver(([entry])=>{onScreen=entry.isIntersecting;run();}).observe(view);
  new ResizeObserver(resize).observe(view);resize();run();
  document.fonts.load('600 10px Jet').then(resize);
})();
