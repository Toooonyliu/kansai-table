// One lazy audio context for this tab. The controls never need to wait for it.
window.TripSound=(()=>{
  'use strict';
  const key='kansai-guide:sound',toggle=document.getElementById('sound-toggle');
  const buffers=new Map(), voices=new Set();
  let enabled=true,ctx,lastTap=-Infinity,preview=null,lastUi=null,blocked=false,generation=0;
  try{enabled=localStorage.getItem(key)!=='off'}catch{}
  function paint(){
    if(!toggle)return;
    toggle.hidden=false;
    toggle.setAttribute('aria-pressed',String(enabled));
    toggle.title=enabled?'关闭音效':'开启音效';
  }
  function unavailable(){
    if(blocked)return;
    blocked=true;
    if(toggle && typeof showToast==='function')showToast('音效暂不可用，仍可正常浏览');
    else window.dispatchEvent(new Event('soundunavailable'));
  }
  function unlock(){
    if(document.hidden)return false;
    try{
      if(!ctx || ctx.state==='closed'){
        const Context=window.AudioContext||window.webkitAudioContext;
        ctx=new Context();
        buffers.clear();
      }
      // In particular, resume from the gesture itself, before the first
      // animation frame or the result of an async image load.
      if(ctx.state!=='running')ctx.resume().catch(unavailable);
      return true;
    }catch{unavailable();return false}
  }
  function buffer(id){
    if(!buffers.has(id)){
      const pcm=window.Foley?.render(id);
      if(!pcm)return;
      const b=ctx.createBuffer(1,pcm.length,Foley.rate);
      b.getChannelData(0).set(pcm);
      buffers.set(id,b);
    }
    return buffers.get(id);
  }
  function play(b,level,offset=0,done){
    if(!b || document.hidden || offset>=b.duration)return;
    const source=ctx.createBufferSource(),gain=ctx.createGain();
    const now=ctx.currentTime;
    source.buffer=b;
    source.connect(gain);
    gain.connect(ctx.destination);
    gain.gain.setValueAtTime(0,now);
    gain.gain.linearRampToValueAtTime(level,now+(offset ? .012 : .001));
    const voice={at:now-offset,stop(){
      if(!voices.delete(voice))return;
      const t=ctx.currentTime;
      gain.gain.cancelScheduledValues(t);
      gain.gain.setTargetAtTime(0,t,.004);
      try{source.stop(t+.025)}catch{}
    }};
    source.onended=()=>{
      voices.delete(voice);
      source.disconnect();gain.disconnect();
      done?.();
    };
    source.start(now,offset);
    voices.add(voice);
    return voice;
  }
  function feedback(id){
    if(!enabled || !id || document.hidden)return;
    const time=performance.now();
    if(time-lastTap<46)return;
    lastTap=time;
    if(!unlock())return;
    try{
      lastUi?.stop();
      lastUi=play(buffer(id),.76);
    }catch{unavailable()}
  }
  // Bind to accepted runs, not all raw hits. A duplicate tap must not
  // replay a sound for an animation that's already in progress.
  function scene(city,action){
    if(!enabled || !unlock())return;
    const id=city==='tokyo' && action==='petals'?'blossom':action;
    const version=generation;
    let voice,started=false;
    return {
      frame(ms){
        if(!enabled || version!==generation || document.hidden || (started&&!voices.has(voice)))return;
        const t=ms/1000;
        if(started && Math.abs(ctx.currentTime-voice.at-t)<.18)return;
        try{
          // Use the canvas clock if a frame stall held the illustration back.
          voice?.stop();
          started=true;
          voice=play(buffer(id),.89,t);
        }catch{unavailable()}
      },
      stop(){voice?.stop()}
    };
  }
  function stopPreview(){
    if(!preview)return;
    preview.button.setAttribute('aria-pressed','false');
    preview.voice.stop();
    preview=null;
  }
  function audition(button){
    const same=preview?.button===button;
    stopPreview();
    if(same || !unlock())return;
    try{
      const sample=buffer(button.dataset.audition);
      const voice=play(sample,.93,0,()=>{
        if(preview?.voice===voice)stopPreview();
      });
      if(!voice)return;
      button.style.setProperty('--duration',Math.round(sample.duration*1000)+'ms');
      button.setAttribute('aria-pressed','true');
      preview={button,voice};
    }catch{unavailable()}
  }
  function stop(){
    generation++;
    stopPreview();
    for(const voice of voices)voice.stop();
    lastUi=null;
  }
  function setEnabled(value,store){
    enabled=value;
    if(!value)stop();
    paint();
    if(!store)return;
    let saved=true;
    try{localStorage.setItem(key,value?'on':'off')}catch{saved=false}
    if(typeof showToast==='function')showToast((value?'音效已开启':'音效已关闭')+(saved?'':'，仅本次有效'));
    if(value){blocked=false;lastTap=-Infinity;feedback('tap')}
  }

  const book={open:'book',private:'book',details:'open',add:'open',edit:'open',
    fromPlace:'open',editPrivate:'open',refresh:'filter',copy:'copy',inviteCopy:'copy',
    askRemove:'notice',remove:'remove',leave:'notice',exit:'close',join:'save',pdf:'file'};
  const ballots={copy:'copy',native:'link',accept:'vote',cancel:'close',share:'open',receive:'open',preview:'open'};
  function action(el){
    const d=el.dataset;
    if(el.matches(':disabled,[aria-disabled="true"],.leaflet-disabled,[data-motion],[data-ballot-vote]'))return;
    if(d.book==='askRemove' || d.book==='leave')return 'notice';
    if(el.matches('.close,.book-back,.leaflet-popup-close-button,dialog'))return 'close';
    if(el.matches('.leaflet-control-zoom-in,.leaflet-control-zoom-out,.trip-control'))return 'zoom';
    if(el.matches('a'))return el.hasAttribute('download') || el.protocol==='blob:'?'file':el.hash && el.pathname===location.pathname?'nav':'link';
    if(el.matches('summary'))return el.closest('details')?.open?'shut':'fold';
    if(el.matches('input,textarea')){
      if(el.type==='checkbox' || el.type==='radio')return;
      return el.type==='file'?'file':'tap';
    }
    if(el.type==='submit' && el.form)return; // submit or invalid fires separately
    if(d.speaker)return 'talk'+d.speaker;
    if(d.page || d.guideFood)return 'nav';
    if(d.day || d.period)return 'day';
    if(d.cat || 'saved' in d || d.mode || 'fieldAll' in d)return 'filter';
    if(d.stayIntro || d.near==='more')return el.getAttribute('aria-expanded')==='true'?'shut':'fold';
    if(d.stayMap || d.locate || d.mapPoint || d.fieldMap)return 'pin';
    if(d.near)return d.near==='gps'?'tap':d.near==='reset'?'filter':'zoom';
    if(d.favorite || d.fieldLike || d.likePlace)return el.getAttribute('aria-pressed')==='true'?'unlike':'like';
    if(d.ballotMember)return d.ballotFor?'vote':'filter';
    if(d.ballotAction)return ballots[d.ballotAction];
    if(d.book)return book[d.book]||'tap';
    if('hotelDocument' in d || 'privacy' in d)return 'book';
    if(d.stayOrder)return 'link';
    if(d.copy || d.addressKey)return 'copy';
    if('backup' in d || 'loadStays' in d || 'updateOrders' in d)return 'file';
    if('forgetStays' in d || d.dropPlace)return d.confirm?'remove':'notice';
    if('lock' in d || d.outing==='remove' || d.pick==='')return 'remove';
    if(d.pick || d.outing || d.noteSave)return 'save';
    if(d.budgetUnit)return 'coin';
    if(el.matches('[data-stay],[data-lodging],[data-flights],[data-budget],[data-weather-all],[data-all-tickets],[data-compare],[data-field-open],[data-place-key],[data-detail],[data-single-place],[data-schedule],[data-change-link],[data-ballot-open],.trip-choices button'))return 'open';
    return 'tap';
  }

  // Capture before the list is re-rendered and before Leaflet stops bubbling.
  // Never sound synthetic download links, DOM repaints, typing or scrolling.
  document.addEventListener('click',event=>{
    if(!event.isTrusted)return;
    const target=event.target;
    let el=target.closest('button,a,summary,input,textarea');
    if(!el && target.tagName==='DIALOG')el=target;
    if(!el && !target.closest('details,label,select,[contenteditable]'))
      el=target.closest('[data-deck]')?.querySelector('[data-detail],[data-book="details"]');
    if(!el)return;
    if(el===toggle)return setEnabled(!enabled,true);
    if('audition' in el.dataset)return audition(el);
    stopPreview();
    feedback(action(el));
  },true);
  document.addEventListener('change',event=>{
    if(!event.isTrusted)return;
    const el=event.target;
    if(el.closest('.budget-panel'))feedback(el.validity?.valid===false?'notice':'coin');
    else if(el.tagName==='SELECT')feedback(el.dataset.nearFilter==='origin'?'pin':'filter');
    else if(el.type==='checkbox' || el.type==='radio')feedback('tap');
    else if(el.type==='file' && el.files?.length)feedback('file');
  },true);
  document.addEventListener('submit',event=>{
    if(event.isTrusted && event.target.method!=='dialog')feedback(event.target.id==='import-orders'?'file':'save');
  },true);
  document.addEventListener('invalid',event=>{if(event.isTrusted)feedback('notice')},true);
  document.addEventListener('cancel',event=>{if(event.isTrusted && event.target.tagName==='DIALOG')feedback('close')},true);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  window.addEventListener('pagehide',stop);
  window.addEventListener('storage',e=>{if(e.key===key)setEnabled(e.newValue!=='off',false)});
  paint();
  return {feedback,scene};
})();
