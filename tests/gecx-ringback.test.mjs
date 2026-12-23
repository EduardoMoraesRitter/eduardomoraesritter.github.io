import test from 'node:test';
import assert from 'node:assert/strict';
await import('../public/gemini-cx-demo/ringback.js');

function fake(){
  const made=[];
  class Context{
    constructor(){this.state='running';this.currentTime=0;this.destination={};this.events=[];made.push(this);}
    resume(){return Promise.resolve();}
    close(){this.state='closed';return Promise.resolve();}
    createOscillator(){const tone={frequency:{},connect(){},start:()=>{this.started=true;}};(this.tones??=[]).push(tone);return tone;}
    createGain(){const events=this.events;return {connect(){},gain:{setValueAtTime:(v,t)=>events.push([v,t]),linearRampToValueAtTime:(v,t)=>events.push([v,t])}};}
  }
  return {made,Context};
}

test('toque duplo em ciclos de 2 s, por 46 s ou mais, e para na hora ao desligar',()=>{
  const {made,Context}=fake(), ring=globalThis.GecxRingback.create(Context);
  ring.start();
  assert.ok(made[0].started&&ring.ringing);
  const {events,tones}=made[0], at=i=>Math.round((events[i][1]-events[0][1])*1000)/1000;
  assert.deepEqual([0,1,2,3,4,7,8].map(at),[0,.02,.38,.4,.6,1,2]);
  assert.ok(at(events.length-1)+1>=46);
  assert.deepEqual(tones.map(tone=>tone.frequency.value),[400,450]);
  assert.equal(Math.max(...events.map(event=>event[0]))*tones.length,.3);
  ring.stop();
  assert.equal(made[0].state,'closed');assert.equal(ring.ringing,false);
});

test('ligação atendida depressa deixa terminar os dois primeiros toques',t=>{
  t.mock.timers.enable({apis:['setTimeout']});
  let clock=0;const {made,Context}=fake(), ring=globalThis.GecxRingback.create(Context,()=>clock);
  ring.start();clock=300;ring.answer();ring.answer();
  assert.equal(made[0].state,'running');
  t.mock.timers.tick(2700);assert.equal(made[0].state,'running');
  t.mock.timers.tick(50);assert.equal(made[0].state,'closed');
});

test('ligação atendida mais tarde silencia logo',()=>{
  let clock=0;const {made,Context}=fake(), ring=globalThis.GecxRingback.create(Context,()=>clock);
  ring.start();clock=4000;ring.answer();assert.equal(made[0].state,'closed');
});

test('ligar outra vez não deixa dois sons, e a espera antiga não corta o novo',t=>{
  t.mock.timers.enable({apis:['setTimeout']});
  const {made,Context}=fake(), ring=globalThis.GecxRingback.create(Context,()=>0);
  ring.start();ring.answer();ring.start();
  assert.equal(made[0].state,'closed');
  t.mock.timers.tick(5000);assert.equal(made[1].state,'running');ring.stop();
});

test('o aviso de fim do answer chega uma única vez',t=>{
  t.mock.timers.enable({apis:['setTimeout']});
  let clock=0,calls=0;const {Context}=fake(), ring=globalThis.GecxRingback.create(Context,()=>clock);
  const done=()=>calls++;
  ring.start();ring.answer(done);ring.answer(done);assert.equal(calls,0);
  t.mock.timers.tick(3050);ring.answer(done);assert.equal(calls,1);
  ring.start();clock=4000;ring.answer(done);ring.answer(done);assert.equal(calls,2);
});

test('desligar ou ligar outra vez cancela o aviso do answer',t=>{
  t.mock.timers.enable({apis:['setTimeout']});
  let calls=0;const {Context}=fake(), ring=globalThis.GecxRingback.create(Context,()=>0);
  ring.start();ring.answer(()=>calls++);ring.stop();ring.answer(()=>calls++);
  ring.start();ring.answer(()=>calls++);ring.start();
  t.mock.timers.tick(10000);assert.equal(calls,0);ring.stop();
});

test('navegador sem áudio não impede a ligação',()=>{
  const ring=globalThis.GecxRingback.create(class{constructor(){throw new Error('sem áudio');}});
  ring.start();ring.answer();ring.stop();assert.equal(ring.ringing,false);
});
