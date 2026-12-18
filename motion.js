// Original scroll-driven figures. No render loop runs while the page is at rest.
(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const {sin,cos,PI,round,min,max,exp,abs,pow} = Math;
  const tau = PI * 2;
  const sat = n => min(1,max(0,n));
  const smooth = n => sat(n)**2*(3-2*sat(n));
  const red = '#ff4355', pale = '#ffacb4', ice = '#d8e2f3', grey = '#98a5bc';
  function path(ctx,points,color,alpha=1,width=1,fill='') {
    ctx.globalAlpha=alpha;
    ctx.beginPath();
    for (const [x,y] of points) ctx.lineTo(x,y);
    if (fill) { ctx.fillStyle=fill; ctx.fill(); }
    if (width) { ctx.strokeStyle=color; ctx.lineWidth=width; ctx.stroke(); }
  }
  function dot(ctx,x,y,r,col,opacity=1) {
    ctx.globalAlpha=opacity;ctx.fillStyle=col;
    ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();
  }
  function aura(ctx,x,y,r,color,alpha=1) {
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,'rgba(240,20,48,0)');
    ctx.globalAlpha=alpha;ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);
  }
  function beacon(ctx,x,y,r=2) {
    aura(ctx,x,y,r*7,'#ff2538',.53);
    dot(ctx,x,y,r*1.6,red,.86);
    dot(ctx,x,y,r*.82,'#ffebed');
  }
  function cross(ctx,x,y,r=3,a=.55) {
    path(ctx,[[x-r,y],[x+r,y]],grey,a,.8);
    path(ctx,[[x,y-r],[x,y+r]],grey,a,.8);
  }
  function plot(n,point) {return Array.from({length:n+1},(_,i)=>point(i/n));}
  function grid(ctx) {
    for(let y=13;y<180;y+=16)for(let x=8;x<560;x+=16){
      ctx.globalAlpha=.3*sin(x*PI/560);ctx.fillStyle=grey;ctx.fillRect(x,y,1.1,1.1);
    }
    for(const x of [9,551])for(const y of [14,172])cross(ctx,x,y,3);
  }
  function outline(ctx,x,y,r,color,a=.6,weight=1,from=0,to=tau) {
    ctx.beginPath();ctx.arc(x,y,r,from,to);
    ctx.strokeStyle=color;ctx.lineWidth=weight;ctx.globalAlpha=a;ctx.stroke();
  }

  // A wrist sensor on a drafting grid. The tracing is illustrative, not medical data.
  function wearable(ctx,p) {
    grid(ctx);
    const cx=277,cy=92,turn=(p-.45)*.46;
    aura(ctx,cx,cy,130,'#e81f35',.24);
    const pulse=x=> {
      const t=((x+120)%154)-77;
      return 4*exp(-((t+32)**2)/82)+6*exp(-((t-33)**2)/135)
        -11*exp(-((t+7)**2)/18)+39*exp(-(t*t)/12)-22*exp(-((t-8)**2)/30);
    };
    for(let i=0;i<5;i++){
      const pts=plot(550,u=>[5+550*u,cy+sin(u*20+i*.22)*2-pulse(550*u-p*71)*(1-i*.11)+i*2]);
      path(ctx,pts,i===0?pale:red,i===0?.9:.28-i*.046,i===0?1.15:.85);
    }
    const x=31+493*p;
    beacon(ctx,x,cy+sin((x-5)/550*20)*2-pulse(x-5-p*71));
    for(let ring=0;ring<3;ring++){
      outline(ctx,cx,cy,74+ring*6,ring===2?red:grey,.36,.85,-1.45+turn+ring*.24,1.1+turn);
      outline(ctx,cx,cy,74+ring*6,grey,.38,.8,1.69+turn,4.13+turn-ring*.16);
    }
    ctx.save();
    ctx.translate(cx,cy);ctx.rotate(.42+turn);
    // Straps, case bevel and crown
    for(const side of [-1,1]){
      ctx.save();ctx.scale(1,side);
      path(ctx,[[-28,37],[-22,66],[-22,83],[22,83],[22,66],[28,37]],grey,.9,1,'#0c1017');
      for(let y=56;y<83;y+=3)path(ctx,[[-21,y],[21,y]],grey,.33,.7);
      for(let x=-18;x<=18;x+=36)path(ctx,[[x,54],[x,82]],ice,.5,.7);
      ctx.restore();
    }
    for(let i=0;i<8;i++)path(ctx,[[51+i,1],[51+i,14]],ice,i%2?.85:.22,1);
    dot(ctx,0,0,54,'#0b0d12');
    for(let i=0;i<6;i++)outline(ctx,0,0,48+i,ice,[.5,.16,.43,.14,.14,.77][i],i===5?1.4:.95);
    for(let i=0;i<60;i++){
      let a=tau*i/60;
      path(ctx,[[cos(a)*46,sin(a)*46],[cos(a)*(i%5?44:41),sin(a)*(i%5?44:41)]],ice,i%5?.48:.96,i%5?.72:1.4);
    }
    ctx.rotate(-.42-turn);
    for(let i=0;i<13;i++)outline(ctx,0,0,22+i*1.17,red,.16+i*.023,.8,-PI*.61,PI*(1.05-p*.12));
    outline(ctx,0,0,36,red,.96,2.4,-PI*.62,PI*(.42+p*.69));
    const angle=PI*(.42+p*.69);
    beacon(ctx,36*cos(angle),36*sin(angle),2.1);
    path(ctx,[[-24,1],[-14,1],[-10,6],[-5,-15],[2,16],[8,-6],[12,1],[24,1]],pale,1,1.7);
    ctx.restore();
  }

  // Projected contour lines and three markers on an illustrative landscape.
  function terrain(ctx,p) {
    grid(ctx);
    aura(ctx,286,119,142,'#ff1934',.13);
    function at(u,v) {
      const hill=(x,y,r,s)=>exp(-(((u-x)/r)**2+((v-y)/s)**2));
      const h=60*hill(.27,.27,.16,.34)+58*hill(.65,.36,.19,.28)+33*hill(.45,.77,.2,.38)
        +14*sin(10*u+v*4+p*.45)*cos(9*v+u*3);
      return [28+435*u+64*v+(p-.5)*(v-.5)*39,88+81*v-20*u-h];
    }
    for(let i=0;i<=34;i++){
      let v=i/34;
      const row=plot(74,u=>at(u,v));
      path(ctx,[...row,[row.at(-1)[0],182],[row[0][0],182]],grey,.84,0,'#090a0e');
      path(ctx,row,ice,.34+.46*sin(v*PI),.86);
      if(i!==0)for(let j=0;j<=52;j++){
        const u=j/52;
        path(ctx,[at(u,v-1/34),at(u,v)],grey,.28,.72);
      }
    }
    const r=.32+p*.39;
    for(let i=-10;i<11;i++){
      const u=r+i*.007;
      const pts=plot(46,v=>at(u,v));
      path(ctx,pts,i===0?pale:red,i===0?1:.74*(1-abs(i)*.088),i===0?1.5:.93);
    }
    for(const [u,v,h] of [[.25,.46,32],[.63,.33,18],[.78,.72,54],[.42,.82,50]]){
      const [x,y]=at(u,v),shift=max(12,y-h-6*p);
      path(ctx,[[x,y],[x,shift]],pale,.8,.85);
      for(const rx of [6,12])path(ctx,plot(32,t=>[x+rx*cos(tau*t),y+rx*.4*sin(tau*t)]),red,.9,.94);
      beacon(ctx,x,shift,2.1);
      dot(ctx,x,y,1.6,ice);
    }
  }

  // The layer in focus follows the corresponding experience on the timeline.
  function stack(ctx,p,active) {
    const angle=.59+p*.31;
    const spacing=39+p*7;
    const plane=(a,b,l)=>[208+cos(angle)*a-sin(angle)*b,175+(l-1.5)*spacing+(sin(angle)*a+cos(angle)*b)*.4];
    const polygon=(l,k)=>[[-k,-k],[k,-k],[k,k],[-k,k],[-k,-k]].map(([a,b])=>plane(a,b,l));
    aura(ctx,211,172,172,'#ec2337',.095);
    for(let a of [-91,91])for(let b of [-91,91]){
      ctx.setLineDash([3,5]);path(ctx,[plane(a,b,-.45),plane(a,b,3.55)],grey,.46,.95);ctx.setLineDash([]);
    }
    for(let i=3;i>=0;i--){
      const strength=1-smooth(abs(active-i));
      const z=i-.2*strength;
      const col=strength>.4?red:grey;
      path(ctx,polygon(z+.095,99),col,.52,1,'#0e1018');
      path(ctx,polygon(z,99),grey,.75,1,'#14151e');
      if(strength>0){
        path(ctx,polygon(z,99),red,strength,1.55);
        path(ctx,polygon(z,99),red,strength*.17,0,'#df263c');
        aura(ctx,...plane(0,0,z),105,'#ff152b',.22*strength);
      }
      for(let j=-90;j<=90;j+=15){
        path(ctx,[plane(j,-98,z),plane(j,98,z)],col,.22,.63);
        path(ctx,[plane(-98,j,z),plane(98,j,z)],col,.22,.63);
      }
      // Signal traces lead to a small die on each board.
      for(let corner=0;corner<4;corner++){
        const a=corner%2?-1:1,b=corner<2?-1:1;
        for(let k=0;k<4;k++){
          const pts=[[9+k*5,15],[9+k*5,24+k*8],[35+k*7,50+k*10],[75,50+k*10]]
            .map(([x,y])=>plane(x*a,y*b,z));
          path(ctx,pts,strength>.35?pale:ice,.37+.45*strength,.9);
          dot(ctx,...pts.at(-1),1.4,col,.94);
        }
        const [x,y]=plane(99*a,99*b,z);
        if(strength>.28)beacon(ctx,x,y,2);else dot(ctx,x,y,1.85,ice,.85);
      }
      for(let h=0;h<4;h++)path(ctx,polygon(z-.05*h,21),col,1,1.25,'#1a1b25');
      for(let k=0;k<4;k++)path(ctx,polygon(z-.19,5+3*k),strength>.4?pale:grey,.73,1);
      if(strength>.45)beacon(ctx,...plane(0,0,z-.2),2);
      const [x,y]=plane(101,-101,z);
      path(ctx,[[x+5,y],[x+18,y],[x+31,y-13],[x+48,y-13]],col,.95,1);
      ctx.fillStyle=strength>.45?pale:grey;
      ctx.font='500 11px Jet,monospace';ctx.fillText('0'+(i+1),x+53,y-9);
    }
  }

  function waves(ctx,p,w,h) {
    const count=w<700?26:43, n=round(min(w/4,380));
    const offset=p*4;
    const curve=(u,v)=>{
      const middle=sin(u*7.5+offset+v*3.4)*.146+sin(u*12.7+v*2-offset*.72)*.105;
      const side=pow(abs(u*2-1),1.7);
      return [u*w,h*(.56+.34*(v-.5)+middle*(1+.29*side)-side*.058)];
    };
    for(let i=0;i<=count;i++){
      const v=i/count,points=plot(n,u=>curve(u,v));
      path(ctx,points,i%9===0?'#ffa3a8':red,.16+.4*sin(v*PI)**2,i%9===0?1.12:.8);
      if(i%5===0)for(let j=5;j<n;j+=13)dot(ctx,...points[j],1.1,pale,.88);
    }
    for(const [u,v] of [[.12,.37],[.34,.5],[.73,.55],[.9,.24]])beacon(ctx,...curve(u+.1*p,v),1.7);
  }

  // Zero-based rows where global_changed=1. All field_changed values are 0.
  // waltr0/ai_Honeypot @ 4e01a42, research/fidelity_v2/data/documents.csv
  const changedRows=new Set([82,107,373,474,496,499,1555,1677,1689,2327,2485,2517,2721,2732,2734,2742,2768,2769,2794,3249,3507,3514,3519,3529,3530,3531,3533,3566,3577,3578,3580,3583,3594,3595,3609,3611,3646,3671,3675,3676,3683,3684,3689,3711,3712,3713,3714,3716,3719,3720,3722,3725,3760,3777,3779,3824,3825,3827,3830,3831,3851,3852,3854,3866,3879,3883,3900,3924]);
  const comparison=$('.comparison'), methods=all('.methods button');
  let prototype=false;
  function matrix(ctx,p,w,h) {
    const count=3925;
    const columns=round(Math.sqrt(count*w/h)), rows=Math.ceil(count/columns);
    const dx=w/columns, dy=h/rows, size=min(dx,dy)*.56;
    const sweep=(p*1.32-.07)*columns;
    for(let i=0;i<count;i++){
      const col=i%columns,row=Math.floor(i/columns);
      const x=dx*(col+.5),y=dy*(row+.5);
      const highlight=!prototype&&changedRows.has(i);
      const shine=max(0,1-abs(col-sweep)/9);
      if(highlight){
        aura(ctx,x,y,size*3.2,'#ff2441',.45);
        dot(ctx,x,y,size*.88,'#ff5361');
      }else{
        ctx.globalAlpha=.28+shine*.52;
        ctx.fillStyle=ice;
        ctx.fillRect(x-size/2,y-size/2,size,size);
      }
    }
  }
  methods.forEach((button,i)=>button.addEventListener('click',()=>{
    prototype=Boolean(i);
    comparison.classList.toggle('clean',prototype);
    methods.forEach((btn,j)=>btn.setAttribute('aria-pressed',j===i));
    $('.result strong').textContent=prototype?'0':String(changedRows.size);
    invalidate();
  }));

  const figures=[];
  function figure(sel,draw,w,h) {
    const canvas=$(sel), ctx=canvas.getContext('2d');
    if(!ctx)return;
    if(draw===matrix)comparison.hidden=false;
    canvas.hidden=false;
    figures.push({canvas,ctx,draw,w,h});
  }
  figure('.matrix',matrix);
  figure('.wearable',wearable,560,186);
  figure('.terrain',terrain,560,186);
  figure('.layers',stack,420,340);
  figure('.waves',waves);
  const line=$('.reading'), hero=$('.hero'), globe=$('#globe'), portrait=$('.portrait');
  const cards=all('.paper'), sections=all('.duo article,.secondary'), steps=all('.timeline article');
  const viewport = el=>el.getBoundingClientRect();
  const progress=(b,H)=>sat((H-b.top)/(H+b.height));
  let frame=0;
  function invalidate() {
    if (!frame&&!document.hidden)frame=requestAnimationFrame(refresh);
  }
  function refresh() {
    frame=0;
    const H=innerHeight;
    const reading=sat(scrollY/max(1,document.documentElement.scrollHeight-H));
    const ready=reduced.matches;
    // Measure first so painting doesn't trigger layout for every section.
    const cover=viewport(hero), photo=viewport(portrait);
    const rows=steps.map(viewport), boxes=cards.map(viewport), rules=sections.map(viewport);
    const sizes=figures.map(f=>viewport(f.canvas));
    const cursor=min(H*.46,242);
    const fractions=rows.map((b,i)=>sat((cursor-b.top-13)/max(1,i+1<rows.length?rows[i+1].top-b.top:b.height)));
    const position=fractions.slice(0,-1).reduce((a,n)=>a+smooth(n),0);
    line.style.setProperty('--read',reading);
    globe.style.translate=ready?'none':'0 '+(sat((-cover.top+70)/cover.height)*36).toFixed(1)+'px';
    rows.forEach((b,i)=>{
      steps[i].style.setProperty('--trace',ready?1:fractions[i]);
      steps[i].classList.toggle('current',!ready&&i===round(position));
    });
    if(photo.bottom>=0&&photo.top<H) {
      const t=progress(photo,H);
      portrait.style.setProperty('--zoom',1+.095*(1-t));
      portrait.style.setProperty('--grey',.25+.72*smooth(abs(t-.48)*2.65));
    }
    boxes.forEach((b,i)=>{
      if(b.bottom<0||b.top>H)return;
      const t=ready ? .5 : progress(b,H), style=cards[i].style;
      style.setProperty('--sweep',ready?'0%':(114-160*t)+'%');
      style.setProperty('--drift',((.5-t)*17).toFixed(1)+'px');
      style.setProperty('--draw',ready?0:smooth((t-.17)*3));
      style.setProperty('--light',.42+.56*sin(t*PI));
    });
    rules.forEach((b,i)=>sections[i].style.setProperty('--draw',ready?0:smooth((H-b.top)/(.42*H))));
    figures.forEach((f,i)=>{
      const b=sizes[i];
      if(!b.width||!b.height||b.bottom<0||b.top>H)return;
      const {canvas,ctx,draw}=f;
      const dpr=min(2.25,Math.max(1.25,window.devicePixelRatio||1));
      const width=round(b.width*dpr),height=round(b.height*dpr);
      let t=ready ? .58 : progress(b,H);
      if(draw===waves)t=ready ? .44 : sat((H-b.top)/(b.height+94));
      if(draw===matrix)t=ready?1:smooth(t*2);
      const layer=ready?1:position;
      const key=[width,height,t.toFixed(3),draw===stack?layer.toFixed(3):'',draw===matrix?prototype:''].join(':');
      if(f.last===key)return;
      f.last=key;
      if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
      ctx.save();
      ctx.scale(width/(f.w||b.width),height/(f.h||b.height));
      ctx.clearRect(0,0,f.w||b.width,f.h||b.height);
      if(draw===stack)stack(ctx,t,layer);
      else draw(ctx,t,b.width,b.height);
      ctx.restore();
    });
  }

  // Progressive enhancement: late scripts or disabled animation never hide content.
  const targets=all('.section-head,.paper,.resourcebox>a,.duo article,.timeline article,.bio>div,.roles,.certificates,.contact .pair');
  if('IntersectionObserver' in window) {
    const arrival=new IntersectionObserver(entries=>{
      for(const e of entries) {
        if(!e.isIntersecting)continue;
        arrival.unobserve(e.target);
        if(reduced.matches||e.boundingClientRect.top<innerHeight*.49)continue;
        const el=e.target;
        if(el.matches('.paper:nth-child(2n),.duo article+article')&&innerWidth>800)
          el.style.setProperty('--stagger','80ms');
        el.classList.add('arrive');
        el.addEventListener('animationend',()=>el.classList.remove('arrive'),{once:true});
      }
    },{rootMargin:'0px 0px -4% 0px'});
    targets.forEach(el=>arrival.observe(el));
  }
  if('ResizeObserver' in window) {
    const ro=new ResizeObserver(invalidate);
    ro.observe(document.body);figures.forEach(f=>ro.observe(f.canvas));
  }
  addEventListener('scroll',invalidate,{passive:true});
  addEventListener('resize',invalidate);
  addEventListener('pageshow',invalidate);
  document.addEventListener('visibilitychange',invalidate);
  document.addEventListener('click',invalidate);
  reduced.addEventListener('change',invalidate);
  document.fonts.ready.then(invalidate);
  invalidate();
})();
