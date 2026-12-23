// Som de "a chamar" enquanto a ligação não é atendida. Tom de Portugal: 425 Hz, 1 s de som e 5 s de pausa.
(function(root){
  const TONE=1, CYCLE=6, VOLUME=.12, MIN=1200;
  function create(Context=root.AudioContext||root.webkitAudioContext,now=()=>Date.now()){
    let context, startedAt=0, waiting;
    function silence(){
      clearTimeout(waiting);waiting=undefined;
      const old=context;context=undefined;
      if(old&&old.state!=='closed')old.close().catch(()=>{});
    }
    return {
      get ringing(){return Boolean(context);},
      start(){
        silence();
        if(!Context)return;
        try{
          context=new Context();context.resume?.().catch(()=>{});
          const tone=context.createOscillator(), gain=context.createGain(), from=context.currentTime+.05;
          tone.frequency.value=425;gain.gain.value=0;
          // A chamada desiste aos 45 s: dez toques sobram.
          for(let i=0;i<10;i++){
            const at=from+i*CYCLE;
            gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(VOLUME,at+.02);
            gain.gain.setValueAtTime(VOLUME,at+TONE-.02);gain.gain.linearRampToValueAtTime(0,at+TONE);
          }
          tone.connect(gain);gain.connect(context.destination);tone.start(from);startedAt=now();
        }catch{silence();/* Sem som, a ligação continua. */}
      },
      // Atendida: se ligou depressa demais, deixa o primeiro toque terminar.
      answer(){
        if(!context||waiting)return;
        const left=MIN-(now()-startedAt);
        if(left>0)waiting=setTimeout(silence,left);else silence();
      },
      stop:silence,
    };
  }
  root.GecxRingback={create};
})(typeof window==='undefined'?globalThis:window);
