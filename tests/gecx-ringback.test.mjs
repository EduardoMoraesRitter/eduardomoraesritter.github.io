import test from 'node:test';
import assert from 'node:assert/strict';
await import('../public/gemini-cx-demo/ringback.js');

function fake(){
  const made=[];
  class Context{
    constructor(){this.state='running';this.currentTime=0;this.destination={};this.events=[];made.push(this);}
    resume(){return Promise.resolve();}
    close(){this.state='closed';return Promise.resolve();}
    createOscillator(){return {frequency:{},connect(){},start:()=>{this.started=true;}};}
    createGain(){const events=this.events;return {connect(){},gain:{setValueAtTime:(v,t)=>events.push([v,t]),linearRampToValueAtTime:(v,t)=>events.push([v,t])}};}
  }
  return {made,Context};
}

test('toca 1 s a cada 6 s e para na hora ao desligar',()=>{
  const {made,Context}=fake(), ring=globalThis.GecxRingback.create(Context);
  ring.start();
  assert.ok(made[0].started&&ring.ringing);
  assert.equal(made[0].events[4][1]-made[0].events[0][1],6);
  assert.ok(Math.abs(made[0].events[3][1]-made[0].events[0][1]-1)<1e-9);
  ring.stop();
  assert.equal(made[0].state,'closed');assert.equal(ring.ringing,false);
});

test('ligação atendida depressa deixa terminar o primeiro toque',t=>{
  t.mock.timers.enable({apis:['setTimeout']});
  let clock=0;const {made,Context}=fake(), ring=globalThis.GecxRingback.create(Context,()=>clock);
  ring.start();clock=300;ring.answer();ring.answer();
  assert.equal(made[0].state,'running');
  t.mock.timers.tick(900);assert.equal(made[0].state,'closed');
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

test('navegador sem áudio não impede a ligação',()=>{
  const ring=globalThis.GecxRingback.create(class{constructor(){throw new Error('sem áudio');}});
  ring.start();ring.answer();ring.stop();assert.equal(ring.ringing,false);
});
