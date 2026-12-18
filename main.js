(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const all = s => Array.from(document.querySelectorAll(s));
  const by = id => document.getElementById(id);
  const listen = (id, fn) => by(id).addEventListener('click',fn);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clock = new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
  const updateTime = () => by('localtime').textContent=clock.format(new Date())+' IST';
  updateTime();setInterval(updateTime,1000);

  const nav=by('primary'), toggle=by('hamburger');
  function menu(open){
    nav.classList.toggle('open',open);
    toggle.setAttribute('aria-expanded',open);
    toggle.setAttribute('aria-label',open?'Close menu':'Open menu');
  }
  listen('hamburger',()=>menu(!nav.classList.contains('open')));
  document.addEventListener('click',e=>{if(!toggle.contains(e.target))menu(false);});
  document.addEventListener('focusin',e=>{if(!nav.contains(e.target)&&!toggle.contains(e.target))menu(false);});
  matchMedia('(max-width:800px)').addEventListener('change',()=>menu(false));
  let sound=false,audio;
  function tick(){
    if(!sound||!audio)return;
    const osc=audio.createOscillator(), gain=audio.createGain(),now=audio.currentTime;
    osc.type='sine';osc.frequency.value=740;
    osc.frequency.exponentialRampToValueAtTime(520,now+.065);
    gain.gain.setValueAtTime(.027,now);gain.gain.exponentialRampToValueAtTime(.0001,now+.1);
    osc.connect(gain).connect(audio.destination);osc.start();osc.stop(now+.11);
  }
  listen('audio',()=>{
    try{
      if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)();
      if(audio.state==='suspended')audio.resume();
      sound=!sound;
      by('audio').setAttribute('aria-pressed',sound);
      by('audio').title=sound?'Mute sound effects':'Enable sound effects';
    }catch{by('audio').title='Audio unavailable';}
  });
  document.addEventListener('click',e=>{if(e.target.closest('a,button,summary'))tick();});

  const panel=by('publications'), cards=all('.paper');
  const links=all('nav a');
  const anchors=['research','experience','about','contact'].map(by);
  let scheduled=false;
  function highlight(){
    let active=anchors.filter(el=>el.getBoundingClientRect().top<innerHeight*.36).at(-1)?.id;
    if(active==='research'&&panel.classList.contains('list'))active='publications';
    if(scrollY+innerHeight>=document.documentElement.scrollHeight-6)active='contact';
    for(const a of links){
      const selected=a.hash==='#'+active;
      a.classList.toggle('active',selected);
      if(selected)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
    }
    scheduled=false;
  }
  window.addEventListener('scroll',()=>{if(!scheduled){scheduled=true;requestAnimationFrame(highlight);}}, {passive:true});
  function layout(list){
    panel.classList.toggle('list',list);
    by('cardsBtn').setAttribute('aria-pressed',!list);
    by('listBtn').setAttribute('aria-pressed',list);
    $('.studies h2').firstChild.nodeValue=list?'Submitted papers':'Selected research';
    highlight();
  }
  const aliases={projects:'research',patents:'inventions',credentials:'about',home:'top',papers:'publications',datasets:'open-source'};
  function goto(id,write=true){
    id=Object.hasOwn(aliases,id)?aliases[id]:id;
    const el=by(id==='publications'?'research':id);
    if(!el)return;
    if(id==='publications'||id==='research')layout(id==='publications');
    if(write&&location.hash!=='#'+id)history.pushState(null,'','#'+id);
    el.scrollIntoView({behavior:write&&!reduced.matches?'smooth':'instant',block:'start'});
    if(write){
      const section=el.querySelector('h2,h1')||el;
      section.setAttribute('tabindex','-1');section.focus({preventScroll:true});
      section.addEventListener('blur',()=>section.removeAttribute('tabindex'),{once:true});
    }
  }
  all('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{
    if(e.ctrlKey||e.shiftKey||e.altKey||e.metaKey)return;
    e.preventDefault();menu(false);goto(a.hash.slice(1));
  }));
  const switchLayout=list=>{
    layout(list);
    history.replaceState(null,'',list?'#publications':'#research');
  };
  listen('cardsBtn',()=>switchLayout(false));listen('listBtn',()=>switchLayout(true));
  const route=()=>{const id=location.hash.slice(1);if(id)goto(id,false);else highlight();};
  window.addEventListener('hashchange',route);
  route();
  if(location.hash)window.addEventListener('load',route,{once:true});
  const email=$('.email').getAttribute('href').slice(7);
  let copied;
  listen('copy',async()=>{
    try{
      await navigator.clipboard.writeText(email);
      by('copyStatus').textContent='Email copied';
    }catch{
      const selection=window.getSelection(),range=document.createRange();
      range.selectNodeContents($('.email').firstChild);selection.removeAllRanges();selection.addRange(range);
      by('copyStatus').textContent='Email selected. Use Copy to save it.';
    }
    clearTimeout(copied);copied=setTimeout(()=>by('copyStatus').textContent='',2600);
  });
  all('dialog').forEach(d=>{
    d.querySelector('.close').onclick=()=>d.close();
    d.addEventListener('click',e=>{
      const b=d.getBoundingClientRect();
      if(e.target===d&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))d.close();
    });
  });
  const viewer=by('viewer'), certs=all('.certificates button');
  let index=-1;
  function show(button){
    index=certs.indexOf(button);
    const title=index<0?'Sumit Sunil Khurpade':button.querySelector('span').firstChild.textContent+' · '+button.querySelector('small').textContent;
    by('largeImg').alt=by('caption').textContent=title;
    by('largeImg').src=button.dataset.image;
    $('.browse').hidden=index<0;
    by('position').textContent=(index+1)+' / '+certs.length;
    if(!viewer.open)viewer.showModal();
  }
  function step(dir){if(index>=0)show(certs[(index+dir+certs.length)%certs.length]);}
  all('[data-image]').forEach(el=>el.onclick=()=>show(el));
  listen('prev',()=>step(-1));listen('next',()=>step(1));
  viewer.addEventListener('keydown',e=>{
    if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1);
  });
  let touchStart=0;
  viewer.addEventListener('touchstart',e=>{touchStart=e.touches[0].clientX;},{passive:true});
  viewer.addEventListener('touchend',e=>{let dx=e.changedTouches[0].clientX-touchStart;if(Math.abs(dx)>60)step(dx>0?-1:1);},{passive:true});

  // A local navigation prompt. No shell commands or network requests are executed.
  const term=by('term'),out=by('out'),input=by('input'),rain=by('rain');
  const log=[];let cursor=0, effect;
  function open(){menu(false);if(!term.open)term.showModal();input.focus();}
  listen('termBtn',open);
  function print(text,href,cls=''){
    const line=document.createElement('div'),item=href?document.createElement('a'):line;
    line.className=cls;item.textContent=text;
    if(href){item.href=href;item.target='_blank';item.rel='noopener';line.append(item);}
    out.append(line);out.scrollTop=out.scrollHeight;
  }
  function stopRain(){clearInterval(effect);rain.hidden=true;}
  function matrix(){
    if(reduced.matches){print('Motion is reduced.');return;}
    stopRain();rain.hidden=false;rain.width=rain.clientWidth;rain.height=rain.clientHeight;
    const ctx=rain.getContext('2d'), rows=Array.from({length:Math.ceil(rain.width/14)},()=>Math.random()*-15);
    ctx.fillStyle='#090a0c';ctx.fillRect(0,0,rain.width,rain.height);
    let n=0;
    effect=setInterval(()=>{
      ctx.fillStyle='#07080923';ctx.fillRect(0,0,rain.width,rain.height);ctx.fillStyle='#ff4555';ctx.font='14px Jet';
      rows.forEach((y,i)=>{ctx.fillText('WALTR001'[Math.floor(Math.random()*8)],i*14,y*14);
        rows[i]=y*14>rain.height&&Math.random()>.92?0:y+1;});
      if(++n>136)stopRain();
    },58);
  }
  rain.onclick=stopRain;term.onclose=stopRain;
  const names=['grounded','cybershell','depin','neurolock'];
  const commands={
    help:()=>print('whoami · about · projects · papers · datasets · patents · experience · certs · skills · contact\ncat <grounded | cybershell | depin | neurolock>\ngoto <section> · open <github | orcid | linkedin | email | cv | resume>\nclear · exit · Tab completes a command · ↑ recalls history\nExtras: neofetch · matrix · panther · scan · nmap'),
    whoami:()=>print('Sumit Sunil Khurpade · WALTR0\nSystems & network security researcher · DKTE · Class of 2027'),
    about:()=>print($('.bio p').innerText),
    projects:()=>cards.forEach((c,i)=>print(names[i]+' — '+c.querySelector('h3').textContent,c.querySelector('.i-github').closest('a').href)),
    papers:()=>cards.forEach(c=>print(c.querySelector('h4').textContent+'\n'+c.querySelector('.venue').textContent+' · '+c.querySelector('.sid').textContent+' · Submitted',c.querySelector('.pdf').href)),
    cat:a=>{const i=names.indexOf(({honeypot:'grounded',deception:'grounded',biometric:'neurolock',copilot:'cybershell'})[a]||a);if(i<0)return print('Choose '+names.join(', '));print(cards[i].querySelector('.summary').textContent);},
    datasets:()=>print('Mendeley Data · Grounded Deception V2 · 10.17632/7trpvbxfn5.2',$('.resourcebox a').href),
    patents:()=>print('SHEcurity · Published Indian application 202521056890 A\nAdaptive crop planning · Decision support project'),
    certs:()=>certs.forEach(c=>print(c.querySelector('span').firstChild.textContent+' · '+c.querySelector('small').textContent)),
    experience:()=>all('.timeline article').forEach(c=>print(c.querySelector('strong').textContent+' — '+c.querySelector('h3').textContent)),
    skills:()=>print($('.skills').textContent),
    contact:()=>{print(email,'mailto:'+email);all('.intro .social a').forEach(a=>print(a.textContent,a.href));},
    goto:id=>{
      const allowed=['top','research','publications','inventions','experience','about','contact','open-source'];
      if(!allowed.includes(id)&&!Object.hasOwn(aliases,id))return print('Sections: '+allowed.join(', '));
      term.close();goto(id);
    },
    open:id=>{
      const a=id==='email'?$('.email'):all('.intro .social a').find(el=>el.dataset.document===id||el.textContent.toLowerCase()===id);
      if(a)a.click();else print('Choose github, orcid, linkedin, email, cv or resume.');
    },
    panther:()=>print('  /\\_/\\\n ( •.• )   WALTR0\n  > ^ <'),
    matrix,scan:()=>print('Simulated scan · 4 manuscripts · 1 dataset · 1 panther'),
    nmap:()=>print('Fictional services: 22/ssh · 443/research · 1337/panther'),
    neofetch:()=>{commands.panther();commands.whoami();commands.skills();},
    date:()=>print(new Date().toString()),echo:a=>print(a),sudo:()=>print('The panther has declined your request.'),
    clear:()=>out.replaceChildren(),exit:()=>term.close()
  };
  const shortcuts={q:'exit',quit:'exit',close:'exit',ls:'projects',research:'papers',pubs:'papers',publications:'papers',credentials:'certs'};
  function run(raw){
    const text=raw.trim();input.value='';if(!text)return;
    log.push(text);cursor=log.length;print('$ '+text,null,'echo');
    const [word,...args]=text.toLowerCase().split(/\s+/),k=Object.hasOwn(shortcuts,word)?shortcuts[word]:word;
    if(Object.hasOwn(commands,k))commands[k](k==='echo'?text.slice(5):args.join(' '));
    else print('Unknown command. Type help for the menu.');
    if(term.open)input.focus();
  }
  by('prompt').onsubmit=e=>{e.preventDefault();run(input.value);};
  all('#quick button').forEach(btn=>btn.onclick=()=>run(btn.textContent));
  input.onkeydown=e=>{
    if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();cursor=Math.max(0,Math.min(log.length,cursor+(e.key==='ArrowUp'?-1:1)));input.value=log[cursor]||'';}
    if(e.key==='Tab'&&!e.shiftKey&&input.value){const opts=Object.keys(commands).filter(x=>x.startsWith(input.value));if(opts.length===1&&opts[0]!==input.value){e.preventDefault();input.value=opts[0];}}
  };
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&nav.classList.contains('open')){menu(false);toggle.focus();}
    if(e.key==='Escape'&&!rain.hidden){e.preventDefault();stopRain();}
    if(e.key==='Backquote'||e.key==='~'||e.key==='\x60'){
      if(e.ctrlKey||e.metaKey||e.altKey||viewer.open)return;
      e.preventDefault();if(term.open)term.close();else open();
    }
  });
})();
