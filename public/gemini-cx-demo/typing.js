// Som de teclado enquanto o assistente consulta o sistema. Sintetizado. O filtro corta a maior parte: VOLUME .35 dá pico perto de .15.
(function(root){
  const DELAY=1500, MAX=20, BLOCK=1, VOLUME=.35, FADE=.08, KEY=.03;
  function create(Context=root.AudioContext||root.webkitAudioContext,{random=Math.random,now=()=>Date.now()}={}){
    let context, noise, master, timer, next=0, until=0, deadline=0, left=0, active=false, typing=false;
    const between=(min,max)=>min+random()*(max-min);

    // Solta o bloco já agendado com um fade, para não estalar. O contexto fica para a próxima espera.
    function silence(){
      clearTimeout(timer);timer=undefined;active=false;typing=false;
      const old=master;master=undefined;
      if(!old)return;
      try{
        const at=context.currentTime;
        old.gain.cancelScheduledValues(at);
        old.gain.setValueAtTime(old.gain.value,at);
        old.gain.linearRampToValueAtTime(0,at+FADE);
        setTimeout(()=>{try{old.disconnect();}catch{}},FADE*1000+20);
      }catch{try{old.disconnect();}catch{}}
    }

    // Uma tecla: rajada de ruído filtrado com queda exponencial, mais um "toc" grave.
    function key(at){
      const length=between(.012,.025);
      const click=context.createBufferSource(), band=context.createBiquadFilter(), gain=context.createGain();
      click.buffer=noise;
      band.type='bandpass';band.frequency.value=between(1800,4200);band.Q.value=1.2;
      gain.gain.setValueAtTime(VOLUME*between(.7,1),at);
      gain.gain.exponentialRampToValueAtTime(.0001,at+length);
      click.connect(band);band.connect(gain);gain.connect(master);
      click.start(at);click.stop(at+length);

      const thud=context.createOscillator(), low=context.createGain();
      thud.frequency.value=between(110,170);
      low.gain.setValueAtTime(0,at);
      low.gain.linearRampToValueAtTime(VOLUME*.2,at+.002);
      low.gain.exponentialRampToValueAtTime(.0001,at+KEY);
      thud.connect(low);low.connect(master);
      thud.start(at);thud.stop(at+KEY);
    }

    // Agenda só o próximo bloco; o seguinte é pedido um pouco antes de este acabar.
    function block(){
      try{
        const current=context.currentTime, end=Math.min(current+BLOCK,until);
        // Se o temporizador atrasou (aba em segundo plano), não despeja as teclas todas de uma vez.
        next=Math.max(next,current);
        while(next<end){
          if(next+KEY<=until)key(next);
          if(--left>0)next+=between(.07,.19);
          else{left=4+Math.floor(random()*6);next+=between(.25,.6);}
        }
        const rest=until-current;
        // O limite conta no relógio do áudio: suspenso, ele não avança e o relógio de parede fecha a conta.
        if(rest<=0||now()>=deadline)return silence();
        timer=setTimeout(block,Math.min(BLOCK-.2,rest)*1000);
      }catch{silence();/* Sem som, a consulta continua. */}
    }

    function open(){
      if(!context||context.state==='closed'){
        context=new Context();
        const size=Math.ceil(context.sampleRate*.05);
        noise=context.createBuffer(1,size,context.sampleRate);
        const data=noise.getChannelData(0);
        for(let i=0;i<size;i++)data[i]=random()*2-1;
      }
      context.resume?.()?.catch(()=>{});
    }

    function begin(){
      try{
        open();
        master=context.createGain();master.connect(context.destination);
        next=context.currentTime+.02;until=next+MAX;deadline=now()+MAX*1000;
        left=4+Math.floor(random()*6);typing=true;
        block();
      }catch{silence();}
    }

    function close(){
      silence();
      const old=context;context=undefined;noise=undefined;
      try{if(old&&old.state!=='closed')old.close()?.catch(()=>{});}catch{}
    }

    return {
      get typing(){return typing;},
      // Chamar no clique de ligar: o iPhone só liberta o som dentro de um gesto.
      prime(){if(Context)try{open();}catch{/* Sem som, a ligação continua. */}},
      wait(delay=DELAY){
        if(active||!Context)return;
        active=true;timer=setTimeout(begin,delay);
      },
      stop:silence,
      close,
    };
  }
  root.GecxTyping={create};
})(typeof window==='undefined'?globalThis:window);
