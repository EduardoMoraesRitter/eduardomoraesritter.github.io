// Som de "a chamar" enquanto a ligação não é atendida: toque duplo, como um telefone, em ciclos de 2 s.
(function(root){
  // VOLUME vale por oscilador (pico somado .3). MIN: os 50 ms de arranque mais dois toques duplos.
  const TONE=.4, BURSTS=[0,.6], CYCLE=2, VOLUME=.15, MIN=3050;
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
          const gain=context.createGain(), from=context.currentTime+.05;
          gain.gain.value=0;
          // A chamada desiste aos 45 s: 24 ciclos (48 s) sobram.
          for(let i=0;i<24;i++)for(const burst of BURSTS){
            const at=from+i*CYCLE+burst;
            gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(VOLUME,at+.02);
            gain.gain.setValueAtTime(VOLUME,at+TONE-.02);gain.gain.linearRampToValueAtTime(0,at+TONE);
          }
          gain.connect(context.destination);
          for(const frequency of [400,450]){const tone=context.createOscillator();tone.frequency.value=frequency;tone.connect(gain);tone.start(from);}
          startedAt=now();
        }catch{silence();/* Sem som, a ligação continua. */}
      },
      // Atendida: se ligou depressa demais, deixa os dois primeiros toques terminarem.
      answer(done){
        if(!context||waiting)return;
        const end=()=>{silence();done?.();}, left=MIN-(now()-startedAt);
        if(left>0)waiting=setTimeout(end,left);else end();
      },
      stop:silence,
    };
  }
  root.GecxRingback={create};
})(typeof window==='undefined'?globalThis:window);
