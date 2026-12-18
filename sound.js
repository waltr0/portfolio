// WALTR0 — an original, slow eight-bar score. All sound is made locally on opt-in.
(() => {
  'use strict';
  const toggle=document.getElementById('audio');
  let audio, enabled=false, revision=0;
  function studio(ctx) {
    const master=ctx.createGain(), room=ctx.createConvolver(), reflections=ctx.createGain();
    master.gain.value=0;
    master.connect(ctx.destination);
    const noise=(seconds,channels,shape)=>{
      const buffer=ctx.createBuffer(channels,Math.ceil(ctx.sampleRate*seconds),ctx.sampleRate);
      for(let j=0;j<channels;j++){
        const samples=buffer.getChannelData(j);
        let last=0;
        for(let k=0;k<samples.length;k++){
          last=.68*last+.32*(Math.random()*2-1);
          samples[k]=last*shape(k/samples.length);
        }
      }
      return buffer;
    };
    // A dark, diffuse stereo tail. Keep the mechanical attack dry.
    room.buffer=noise(2.85,2,t=>Math.min(1,t*110)*Math.exp(-5.6*t));
    reflections.gain.value=.42;
    room.connect(reflections).connect(master);
    const felt=noise(.053,1,t=>Math.min(1,t*80)*Math.exp(-6*t));
    const pad=ctx.createPeriodicWave(new Float32Array(6),new Float32Array([0,1,.37,.105,.048,.027]));
    const hz=n=>440*2**((n-69)/12);
    const spatial=pan=>{
      const bus=ctx.createStereoPanner?ctx.createStereoPanner():ctx.createGain();
      if(bus.pan)bus.pan.value=pan;
      bus.connect(master);bus.connect(room);
      return bus;
    };
    const left=spatial(-.42),right=spatial(.42),center=spatial(0);
    function voice(output,freq,start,level,rise,hold,fall,warm=false,drift=0){
      const osc=ctx.createOscillator(),gain=ctx.createGain();
      if(warm)osc.setPeriodicWave(pad);
      osc.frequency.value=freq;
      if(drift){
        osc.detune.setValueAtTime(-drift,start);
        osc.detune.linearRampToValueAtTime(drift,start+rise+hold+fall);
      }
      const v=gain.gain, peak=start+rise, tail=peak+hold, end=tail+fall;
      v.setValueAtTime(0,start);
      v.linearRampToValueAtTime(level,peak);
      v.linearRampToValueAtTime(level*.88,tail);
      v.exponentialRampToValueAtTime(.00001,end);
      v.linearRampToValueAtTime(0,end+.02);
      osc.connect(gain).connect(output);
      osc.start(start);osc.stop(end+.03);
    }
    function key(note,t,amplitude,pan){
      const f=hz(note), bus=pan<0?left:right;
      voice(bus,f,t,amplitude,.017,.12,4.8);
      voice(bus,f*2.002,t,amplitude*.31,.01,.04,2.13);
      voice(bus,f*3.008,t,amplitude*.08,.007,.01,.77);
      voice(pan<0?right:left,f*.999,t+.44,amplitude*.18,.085,.16,3.7);
    }
    // Bass, two inner voices and an upper extension. The last chord leads back to D.
    const harmony=[
      [38,50,57,64],[34,50,57,65],[41,48,57,64],[36,48,55,62],
      [31,50,58,65],[34,53,60,69],[38,53,57,64],[36,50,55,64]
    ];
    // Sparse felt keys, with rests between phrases.
    const melody=[
      [[.9,69],[2.44,64],[5.42,65]],
      [[1.91,62],[6.45,57]],
      [[.83,60],[4.46,64],[5.98,69]],
      [[2.99,67]],
      [[1.43,65],[3,62],[6.45,57]],
      [[2.46,60],[5.96,65]],
      [[1.47,69],[3.47,64],[4.94,62]],
      [[2.95,55],[6.46,60]]
    ];
    let next=0,bar=0,timer;
    function queue(){
      if(ctx.state!=='running'||!enabled||document.hidden)return;
      const now=ctx.currentTime;
      if(next<now)next=now+.04;
      if(next>now+1.1)return;
      const i=bar%harmony.length;
      harmony[i].forEach((n,j)=>{
        const f=hz(n),level=[.026,.016,.013,.009][j],rise=1.95+j*.48;
        voice(j%2?right:left,f,next+j*.065,level,rise,7.7-rise,7.9,true,2.3);
        voice(j%2?left:right,f*1.003,next+.28,level*.76,rise+.34,7.2-rise,9.4,true,-2.1);
      });
      melody[i].forEach(([offset,n],j)=>key(n,next+offset,.022-j*.003,(i+j)%2?1:-1));
      if(bar%16>=8&&i%2===0)key(harmony[i][2]+12,next+7.1,.009,-1);
      next+=8;bar++;
    }
    function click(kind) {
      if(ctx.state!=='running')return;
      const t=ctx.currentTime+.005, size=kind==='soft'?.6:1;
      const tap=ctx.createBufferSource(),level=ctx.createGain();
      tap.buffer=felt;
      tap.playbackRate.value=kind==='soft'?1.2:.84;
      level.gain.value=.1*size;
      tap.connect(level).connect(master);tap.start(t);
      voice(center,kind==='soft'?293.66:196,t,.064*size,.004,.006,.17);
      voice(right,587.33,t+.006,.016*size,.003,.002,.23);
      if(kind==='start') {
        voice(center,293.66,t+.032,.047,.023,.055,1.45);
        voice(left,440,t+.157,.024,.038,.07,1.74);
      }
    }
    function pause() {
      clearInterval(timer);
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setTargetAtTime(0,ctx.currentTime,.016);
    }
    function play(chime) {
      clearInterval(timer);
      const now=ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setTargetAtTime(.68,now,.032);
      if(chime)click('start');
      queue();timer=setInterval(queue,500);
    }
    return {ctx,pause,play,click};
  }
  let suspension;
  function label(){
    toggle.setAttribute('aria-pressed',String(enabled));
    toggle.title=enabled?'Mute music and sound effects':'Enable ambient music and sound effects';
  }
  async function sync(chime=false){
    const call=++revision;
    clearTimeout(suspension);
    try{
      if(!enabled||document.hidden){
        if(!audio)return;
        audio.pause();
        suspension=setTimeout(()=>{
          if(call===revision)audio.ctx.suspend().catch(()=>{});
        },110);
        return;
      }
      if(!audio)audio=studio(new (window.AudioContext||window.webkitAudioContext)());
      await audio.ctx.resume();
      if(call===revision)audio.play(chime);
    }catch{
      if(call!==revision)return;
      enabled=false;label();
      toggle.title='Audio unavailable in this browser';
    }
  }
  toggle.addEventListener('click',()=>{
    enabled=!enabled;label();sync(enabled);
  });
  document.addEventListener('visibilitychange',()=>{if(enabled)sync();});
  window.addEventListener('pagehide',()=>{enabled=false;label();sync();});
  document.addEventListener('click',event=>{
    if(!enabled||!audio||document.hidden||toggle.contains(event.target))return;
    const control=event.target.closest('a,button,summary');
    if(control)audio.click(control.closest('.methods,.switch,.certificates,.browse,#quick')?'soft':'press');
  });
})();
