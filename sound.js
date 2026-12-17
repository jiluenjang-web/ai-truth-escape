// Scene music and environmental loops are independent of the evidence player.
const sound = (() => {
  const key = 'ai-truth-escape:audio-v1';
  const text = (zh,en) => inEnglish ? en : zh;
  const prefs = {music:35, effects:25, muted:false};
  try {
    const stored = JSON.parse(localStorage.getItem(key));
    for (const k of ['music','effects']) if (Number.isFinite(stored?.[k])) prefs[k] = Math.max(0,Math.min(100,stored[k]));
    prefs.muted = stored?.muted === true;
  } catch {}
  let ctx, music, effects, master, noise, scene='lobby', solved=false, urgent=false;
  let loading, active, voice, nextBeat=0;
  const tracks=['classroom','radio','archive','newsroom'];
  const panel=document.createElement('dialog');
  panel.className='sound-panel';
  panel.setAttribute('aria-labelledby','audio-heading');
  panel.innerHTML=`<h2 id="audio-heading">${text('聲音設定','Sound settings')}</h2>
    <label>${text('背景音樂','Music')} <output></output><input type="range" min="0" max="100"></label>
    <label>${text('環境與互動音效','Ambience and effects')} <output></output><input type="range" min="0" max="100"></label>
    <p role="status"></p><div><button class="secondary"></button><button class="primary">${text('完成','Done')}</button></div>`;
  document.body.append(panel);
  const mute=panel.querySelector('.secondary');
  const status=panel.querySelector('p');
  const buttons=[...document.querySelectorAll('.page-actions,.room-guide')].map(parent=>{
    const b=document.createElement('button');
    b.className='secondary sound-open';
    b.type='button';
    b.title=text('聲音設定','Sound settings');
    b.setAttribute('aria-label',b.title);
    b.setAttribute('aria-haspopup','dialog');
    b.onclick=()=>panel.showModal();
    parent.append(b);
    return b;
  });
  function icon(){
    mute.textContent=prefs.muted?text('開啟聲音','Unmute'):text('靜音','Mute');
    for(const b of buttons)b.innerHTML=`<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M3 9h4l5-4v14l-5-4H3z"/><path d="${prefs.muted?'M16 9l6 6m0-6-6 6':'M16 8q4 4 0 8M19 5q7 7 0 14'}"/></svg>`;
  }
  function level(node,value,time=.07){
    node.gain.setTargetAtTime(value,ctx.currentTime,time);
  }
  function mix(){
    if(!ctx)return;
    level(master,prefs.muted?0:voice ? .2 : 1);
    level(music,prefs.music/100*(solved ? .4 : urgent ? 1.2 : 1),.28);
    level(effects,prefs.effects/100);
  }
  function save(){
    try{localStorage.setItem(key,JSON.stringify(prefs))}catch{}
    icon();mix();
  }
  icon();
  panel.querySelectorAll('input').forEach((input,i)=>{
    const name=i?'effects':'music';
    input.value=prefs[name];
    const output=input.previousElementSibling;
    output.value=input.value+'%';
    input.oninput=()=>{
      prefs[name]=input.valueAsNumber;
      output.value=input.value+'%';
      prefs.muted=false;save();
    };
  });
  mute.onclick=()=>{prefs.muted=!prefs.muted;save()};
  panel.querySelector('.primary').onclick=()=>panel.close();
  panel.onclose=()=>document.querySelector('.room:not([hidden]) .room-stage')?.focus({preventScroll:true});
  function gain(parent,value=1){
    const g=ctx.createGain();g.gain.value=value;g.connect(parent);return g;
  }
  function fadeOut(){
    if(!active)return;
    const now=ctx.currentTime;
    for(const {source,amp} of active){
      amp.gain.cancelScheduledValues(now);
      amp.gain.setValueAtTime(Math.min(1,(now-source.started)/2),now);
      amp.gain.linearRampToValueAtTime(0,now+2);
      source.stop(now+2);
    }
    active=null;
  }
  async function load(){
    if(!ctx || loading || active || document.hidden)return;
    const target=scene;
    const task=new AbortController();
    loading=task;
    status.textContent='';
    try {
      const buffers=await Promise.all(['','-air'].map(async suffix=>{
        const response=await fetch('./assets/audio/'+target+suffix+'.mp3',{signal:task.signal});
        if(!response.ok)throw Error('Audio '+response.status);
        return ctx.decodeAudioData(await response.arrayBuffer());
      }));
      if(task.signal.aborted)return;
      const now=ctx.currentTime;
      active=buffers.map((buffer,i)=>{
        const source=ctx.createBufferSource();
        source.buffer=buffer;source.loop=true;
        const amp=gain(i?effects:music,0);
        amp.gain.setValueAtTime(0,now);
        amp.gain.linearRampToValueAtTime(1,now+2);
        source.connect(amp);source.started=now;source.start(now);
        source.onended=()=>{source.disconnect();amp.disconnect()};
        return {source,amp};
      });
    } catch(error){
      if(!task.signal.aborted)status.textContent=text('音訊載入失敗，輕點即可重試。','Audio unavailable. Tap to retry.');
    } finally { if(loading===task)loading=null; }
  }
  function unlock(){
    if(document.hidden)return;
    try{
      if(!ctx){
        ctx=new AudioContext();
        master=gain(ctx.destination,0);music=gain(master,0);effects=gain(master,0);
        noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
        const samples=noise.getChannelData(0);
        for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
        mix();
      }
      if(ctx.state!=='running')ctx.resume().catch(()=>{});
      load();
    }catch{status.textContent=text('瀏覽器無法播放背景音。','Background audio unavailable.')}
  }
  for(const e of ['pointerdown','touchend','keydown','click'])document.addEventListener(e,unlock,true);
  document.addEventListener('visibilitychange',()=>{
    if(!ctx)return;
    if(document.hidden)ctx.suspend().catch(()=>{});
    else unlock();
  });
  function select(name,done=false){
    solved=Boolean(done);
    urgent=false;
    mix();
    if(name===scene)return;
    scene=name;
    loading?.abort();loading=null;
    fadeOut();load();
  }
  function fx(type){
    if(!ctx||prefs.muted||document.hidden)return;
    function hit(delay,len,frequency,volume,beat=false){
      const src=beat?ctx.createOscillator():ctx.createBufferSource();
      const filter=ctx.createBiquadFilter(),amp=gain(effects,0);
      const t=ctx.currentTime+delay;
      if(beat){
        src.frequency.setValueAtTime(92,t);
        src.frequency.exponentialRampToValueAtTime(42,t+len);
      }else src.buffer=noise;
      filter.type='bandpass';filter.frequency.value=frequency;filter.Q.value=beat ? .6 : 1.4;
      src.connect(filter).connect(amp);
      amp.gain.setValueAtTime(0,t);
      amp.gain.linearRampToValueAtTime(volume,t+len*.15);
      amp.gain.exponentialRampToValueAtTime(.0001,t+len);
      src.start(t);src.stop(t+len);
      src.onended=()=>{amp.disconnect();filter.disconnect();src.disconnect()};
    }
    if(type==='beat'){hit(0,.21,70,.4,true);hit(.21,.17,70,.25,true);return}
    if(type==='door'){hit(0,.1,2600,.5);hit(.12,.2,440,.7);hit(.25,.9,230,.44);return}
    if(type==='locker'||type==='archive-index'){hit(0,.45,360,.46);hit(.25,.14,180,.8)}
    if(type==='paper'||type==='locker'||type==='archive-index'){hit(.05,.29,3200,.23);hit(.19,.29,1900,.19);return}
    hit(0,.074,1810,.45);hit(.046,.09,910,.35);
    if(type==='keys')hit(.15,.12,610,.43);
  }
  function clock(seconds){
    const last=!solved && seconds>0 && seconds<=60;
    if(last!==urgent){urgent=last;mix()}
    if(last && ctx && ctx.currentTime>=nextBeat){
      fx('beat');nextBeat=ctx.currentTime+(seconds <= 15 ? .68 : .97);
    }
  }
  document.addEventListener('click',event=>{
    if(event.target.closest('button,select,input') && !panel.open)fx('tap');
  });
  function record(e){
    const a=e.target;
    if(!a.matches?.('audio.short-audio'))return;
    if(e.type==='play')voice=a;
    else if(voice===a)voice=null;
    mix();
  }
  for(const event of ['play','pause','ended','error'])document.addEventListener(event,record,true);
  return {select,fx,clock,
    campaign(index,done){ if(scene!==tracks[index]||solved!==Boolean(done))select(tracks[index],done) },
    clear(){solved=true;urgent=false;mix();fx('door')},
    stopVoice(a){if(voice===a){voice=null;mix()}}
  };
})();
