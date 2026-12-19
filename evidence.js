// Figure values are calculated from the CSV tables in results/*.zip.
(() => {
  'use strict';
  const figures = [
  {
    "caption": "Each mark represents one file. Red marks a difference between the stored text and the displayed text.",
    "labels": [
      "Global replacement",
      "Field-aware prototype"
    ],
    "values": [
      [
        82,
        107,
        373,
        474,
        496,
        499,
        1555,
        1677,
        1689,
        2327,
        2485,
        2517,
        2721,
        2732,
        2734,
        2742,
        2768,
        2769,
        2794,
        3249,
        3507,
        3514,
        3519,
        3529,
        3530,
        3531,
        3533,
        3566,
        3577,
        3578,
        3580,
        3583,
        3594,
        3595,
        3609,
        3611,
        3646,
        3671,
        3675,
        3676,
        3683,
        3684,
        3689,
        3711,
        3712,
        3713,
        3714,
        3716,
        3719,
        3720,
        3722,
        3725,
        3760,
        3777,
        3779,
        3824,
        3825,
        3827,
        3830,
        3831,
        3851,
        3852,
        3854,
        3866,
        3879,
        3883,
        3900,
        3924
      ],
      []
    ]
  },
  {
    "caption": "Each mark represents a matched pair of commands. Red marks a pair where only one command raised an alert.",
    "labels": [
      "Default policy",
      "Strict policy"
    ],
    "values": [
      [],
      [
        1,
        2,
        4,
        5,
        6,
        10,
        11,
        14,
        26,
        28,
        30,
        44,
        46,
        71,
        75,
        76,
        103,
        104,
        121,
        126,
        130,
        131,
        133,
        148,
        149,
        161,
        163,
        166,
        188,
        189,
        193,
        198,
        202,
        206
      ]
    ]
  },
  {
    "caption": "Each cell represents one synthetic claim. Red marks the claims that passed without a flag at the selected stage.",
    "labels": [
      "Initial checks",
      "After cross-check"
    ],
    "values": [
      [
        "S2",
        "S3",
        "S4",
        "C3",
        "L2"
      ],
      [
        "S2",
        "S4",
        "C3",
        "L2"
      ]
    ]
  },
  {
    "caption": "Bars show the share of genuine sessions that triggered a lock within ten scores, grouped by the time between scores.",
    "labels": [
      "Frozen model",
      "Gated updates"
    ],
    "values": [
      [
        34.48,
        53.59,
        87.91,
        100.0,
        100.0,
        100.0
      ],
      [
        29.41,
        45.1,
        80.39,
        100.0,
        100.0,
        100.0
      ]
    ]
  }
];
  const root = document.querySelector('[data-figure]');
  const tabs = Array.from(document.querySelectorAll('[data-pick]'));
  const panels = Array.from(document.querySelectorAll('[data-material]'));
  const methods = Array.from(root.querySelectorAll('.methods button'));
  const canvas = root.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const status = root.querySelector('.result');
  let study = Number(root.dataset.figure), mode=0, frame=0, last='';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function paint() {
    frame=0;
    if(!ctx)return;
    const b=canvas.getBoundingClientRect(),w=b.width,h=b.height;
    if(!w||!h||b.bottom<0||b.top>innerHeight)return;
    const dpr=Math.min(3,Math.max(1.5,window.devicePixelRatio||1));
    const sweep=reduced.matches?2:(innerHeight-b.top)/(innerHeight+h)*2-.27;
    const key=[study,mode,w,h,dpr,study<2?sweep.toFixed(3):''].join(':');
    if(last===key)return;
    last=key;
    const width=Math.round(w*dpr),height=Math.round(h*dpr);
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
    ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
    ctx.clearRect(0,0,w,h);
    const data=figures[study].values[mode];
    const active=new Set(data);
    const red='#ff5162',lit='#ffb3bc',light='#e0e7f6',grey='#96a3bb';
    if(study<2){
      const total=study===0?3925:217;
      const cols=study===1?(w<360?22:31):Math.round(Math.sqrt(total*w/h));
      const dx=w/cols,dy=h/Math.ceil(total/cols),size=Math.min(dx,dy)*(study===0?.54:.52);
      for(let i=0;i<total;i++){
        const x=dx*(i%cols+.5),y=dy*(Math.floor(i/cols)+.5);
        if(active.has(i)){
          ctx.globalAlpha=1;
          ctx.fillStyle=red;ctx.shadowBlur=8;ctx.shadowColor='#f91e43';
          ctx.beginPath();ctx.arc(x,y,size*(study===0?.86:.59),0,Math.PI*2);ctx.fill();
          ctx.shadowBlur=0;
        }else{
          ctx.globalAlpha=.33+.46*Math.max(0,1-Math.abs(x/w-sweep)*9);
          ctx.fillStyle=light;
          ctx.fillRect(x-size/2,y-size/2,size,size);
        }
      }
      ctx.globalAlpha=1;
    }else if(study===2){
      const cells=['S1','S2','S3','S4','C1','C2','C3','L1','L2'];
      ctx.textAlign='center';ctx.font='12px Jet, monospace';
      const step=w/9;
      cells.forEach((id,i)=>{
        const x=step*(i+.5),on=active.has(id);
        ctx.fillStyle=on?'#49212b':'#191c24';
        ctx.strokeStyle=on?red:'#454957';
        ctx.fillRect(x-step*.42,14,step*.84,h-46);
        ctx.strokeRect(x-step*.42,14,step*.84,h-46);
        ctx.fillStyle=on?lit:grey;
        ctx.fillText(id,x,h*.5-5);
      });
      [[0,4,'Sensing'],[4,3,'Coverage'],[7,2,'Location']].forEach(([a,n,label])=>{
        ctx.fillStyle=light;ctx.fillText(label,step*(a+n/2),h-8,step*n-5);
      });
    }else{
      const step=w/6;
      ctx.textAlign='center';ctx.font=(w<345?'10px':'12px')+' Jet, monospace';
      data.forEach((v,i)=>{
        const x=step*(i+.5),height=(h-48)*v/100;
        const grad=ctx.createLinearGradient(0,h-25-height,0,h-25);
        grad.addColorStop(0,'#f85869');grad.addColorStop(1,'#5c202f');
        ctx.fillStyle=grad;
        ctx.fillRect(x-step*.29,h-25-height,step*.58,height);
        ctx.fillStyle=light;ctx.fillText(v+'%',x,h-32-height,step-1);
        ctx.fillStyle=grey;ctx.fillText((i+1)*2+' s',x,h-5);
      });
    }
  }
  function request(){if(!frame)frame=requestAnimationFrame(paint);}
  function show(i,method){
    study=i; mode=method;
    tabs.forEach((el,j)=>el.setAttribute('aria-pressed',j===study));
    panels.forEach((el,j)=>el.hidden=j!==study);
    const entry=figures[study],values=entry.values[mode];
    root.querySelector('.chart-caption').textContent=entry.caption;
    methods.forEach((el,j)=>{
      el.textContent=entry.labels[j];el.setAttribute('aria-pressed',mode===j);
    });
    const count=values.length;
    const result=[count+' of 3,925 files changed',count+' of 217 pairs distinguished',
      count+' of 9 claims passed without a flag',values[0]+'% at 2 s · '+values[3]+'% at 8 s'][study];
    root.classList.toggle('clean',!count);
    status.textContent=result;
    root.querySelector('.chart-text').textContent=study===3?
      values.map((v,j)=>((j+1)*2)+' seconds: '+v+'%').join('. '):
      study===2?'Unflagged cases: '+values.join(', '):'';
    request();
  }
  tabs.forEach((el,i)=>el.addEventListener('click',()=>show(i,0)));
  methods.forEach((el,i)=>el.addEventListener('click',()=>show(study,i)));
  if('ResizeObserver' in window)new ResizeObserver(request).observe(canvas);
  window.addEventListener('scroll',request,{passive:true});
  window.addEventListener('resize',request);
  window.addEventListener('pageshow',request);
  document.fonts.ready.then(()=>{last='';request();});
  reduced.addEventListener('change',request);
  show(study,0);
})();
