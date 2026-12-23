import test from 'node:test';
import assert from 'node:assert/strict';
await import('../public/gemini-cx-demo/typing.js');

// Relógio único para setTimeout, Date e o currentTime do áudio falso.
function setup(t){
  t.mock.timers.enable({apis:['setTimeout','Date']});
  const made=[];let clock=0;
  class Context{
    constructor(){this.state='running';this.sampleRate=8000;this.destination={};this.clicks=[];this.thuds=[];this.peaks=[];this.gains=[];made.push(this);}
    get currentTime(){return clock/1000;}
    resume(){return Promise.resolve();}
    close(){this.state='closed';return Promise.resolve();}
    createBuffer(c,size){const data=new Float32Array(size);return {getChannelData:()=>data};}
    createBufferSource(){return {connect(){},start:at=>this.clicks.push(at),stop(){}};}
    createBiquadFilter(){const f={connect(){},frequency:{},Q:{}};(this.filters??=[]).push(f);return f;}
    createOscillator(){return {frequency:{},connect(){},start:at=>this.thuds.push(at),stop(){}};}
    createGain(){
      const events=[], add=(type)=>(v,at)=>{events.push([type,v,at]);this.peaks.push(v);};
      const node={events,disconnected:false,connect(){},disconnect(){this.disconnected=true;},
        gain:{value:1,setValueAtTime:add('set'),linearRampToValueAtTime:add('linear'),exponentialRampToValueAtTime:add('exp'),cancelScheduledValues(){}}};
      this.gains.push(node);return node;
    }
  }
  // Avança em passos pequenos para o áudio e os temporizadores andarem juntos.
  const run=ms=>{for(let left=ms;left>0;left-=10){const step=Math.min(10,left);clock+=step;t.mock.timers.tick(step);}};
  let seed=1;const random=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const typing=globalThis.GecxTyping.create(Context,{random});
  return {made,run,typing};
}

test('não toca antes de 1500 ms e toca depois',t=>{
  const {made,run,typing}=setup(t);
  typing.wait();run(1490);
  assert.equal(made.length,0);assert.equal(typing.typing,false);
  run(10);
  assert.ok(typing.typing&&made[0].clicks.length>0);
  typing.close();
});

test('stop antes de 1500 ms nunca toca',t=>{
  const {made,run,typing}=setup(t);
  typing.wait();run(1000);typing.stop();run(30000);
  assert.equal(made.length,0);assert.equal(typing.typing,false);
});

test('ritmo, duração, filtro e volume ficam nos limites',t=>{
  const {made,run,typing}=setup(t);
  typing.wait();run(1500+10000);
  const {clicks,thuds,filters,peaks}=made[0];
  assert.deepEqual(thuds,clicks);
  const gaps=clicks.slice(1).map((at,i)=>at-clicks[i]);
  assert.ok(gaps.every(g=>(g>=.0699&&g<=.1901)||(g>=.2499&&g<=.6001)),String(gaps));
  const groups=[1];
  for(const g of gaps)if(g>.2)groups.push(1);else groups[groups.length-1]++;
  assert.ok(groups.slice(0,-1).every(n=>n>=4&&n<=9),String(groups));
  assert.ok(filters.every(f=>f.type==='bandpass'&&f.frequency.value>=1800&&f.frequency.value<=4200));
  assert.ok(Math.max(...peaks)<=.35);
  typing.close();
});

test('stop silencia com fade de 80 ms e wait volta a funcionar',t=>{
  const {made,run,typing}=setup(t);
  typing.wait();run(2000);
  const context=made[0], master=context.gains[0];
  typing.stop();
  assert.equal(typing.typing,false);
  const [type,value,at]=master.events.at(-1);
  assert.equal(type,'linear');assert.equal(value,0);assert.ok(Math.abs(at-context.currentTime-.08)<1e-9);
  const count=context.clicks.length;run(5000);
  assert.equal(context.clicks.length,count);assert.ok(master.disconnected);
  typing.wait();run(1490);assert.equal(context.clicks.length,count);
  run(10);assert.ok(typing.typing&&context.clicks.length>count);
  assert.equal(made.length,1);
  typing.close();
});

test('wait repetido não reinicia a espera nem duplica o som',t=>{
  const {made,run,typing}=setup(t);
  typing.wait();run(1000);typing.wait();run(500);
  assert.ok(typing.typing);
  typing.wait();run(3000);
  const {clicks}=made[0];
  assert.equal(made.length,1);
  assert.ok(clicks.every((at,i)=>!i||at-clicks[i-1]>=.0699));
  typing.close();
});

test('para sozinho aos 20 s e aceita nova espera',t=>{
  const {made,run,typing}=setup(t);
  typing.wait();run(1500+19900);
  assert.ok(typing.typing);
  run(100);assert.equal(typing.typing,false);
  const {clicks}=made[0], count=clicks.length;
  assert.ok(clicks.at(-1)<=21.5&&clicks.at(-1)>20);
  run(10000);assert.equal(clicks.length,count);
  typing.wait();run(1500);assert.ok(typing.typing);
  typing.close();
});

test('close cala logo, fecha o contexto e permite recomeçar',t=>{
  const {made,run,typing}=setup(t);
  typing.wait();run(2000);typing.close();
  assert.equal(made[0].state,'closed');assert.equal(typing.typing,false);
  typing.wait();run(1500);
  assert.equal(made.length,2);assert.ok(typing.typing);
  typing.close();typing.close();
});

test('navegador sem áudio não lança',t=>{
  t.mock.timers.enable({apis:['setTimeout']});
  const broken=class{constructor(){throw new Error('sem áudio');}};
  const half=class{constructor(){this.state='running';this.sampleRate=8000;}close(){throw new Error('falhou');}};
  for(const Context of [broken,half,null]){
    const typing=globalThis.GecxTyping.create(Context);
    assert.doesNotThrow(()=>{typing.wait();t.mock.timers.tick(1500);typing.stop();typing.close();});
    assert.equal(typing.typing,false);
  }
});

test('prime abre o áudio no clique sem tocar, e wait usa o mesmo contexto na hora',t=>{
  const {made,run,typing}=setup(t);
  typing.prime();run(3000);
  assert.equal(made.length,1);assert.equal(made[0].clicks.length,0);
  typing.wait(0);run(10);
  assert.equal(made.length,1);assert.ok(made[0].clicks.length>0);
  typing.close();
});
