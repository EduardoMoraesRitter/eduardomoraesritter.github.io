import {videoAudio} from './video-audio.mjs?v=20261221-2';
import {videoPrints} from './video-prints.mjs?v=20261221-2';
import {recoveryAction,canRetryReception} from './adaptive-recovery.mjs?v=20261009-1';
import {FileSender,PartReceiver,PART_SIZE} from './parts.mjs?v=20261221-2';
import {TransferClock,elapsed,dataSize} from './transfer-clock.mjs?v=20260909-5';

import {cameraConstraints,syncCameraAspect} from './camera-view.mjs?v=20260914-1';

import {Receiver,readMeta,ranges,parseRanges,newPairCode,MAX_BYTES,MAX_LABEL,qrLevel} from './protocol.mjs?v=20261221-2';

import {ReturnChannel} from './realtime.mjs?v=20261118-5';

import {analyzeFrame,autoZoom,framing} from './camera.mjs?v=20261113-1';
import {EventRate,screenDetail,confirmedDetail,readDetail} from './speed-meter.mjs?v=20261217-1';
import {overlayQuad,overlayState,drawOverlay} from './qr-overlay.mjs?v=20261113-1';
import {speedAdvice,adviceBadge,clampFps,FPS_MIN,FPS_MAX} from './speed-advice.mjs?v=20261118-1';
import {newControlState,decideSpeed} from './speed-controller.mjs?v=20261217-1';
import {splitChannels,packetsFrom,isBinaryPacket} from './scan-decode.mjs?v=20261221-2';

import {readPair,pairLink,pairFromLink} from './pairing.mjs?v=20261221-2';

import {TransferRate,duration,needsRecovery} from './transfer-rate.mjs?v=20260909-8';
import {sendProgress,fileSummary} from './send-progress.mjs?v=20261118-4';

import {PauseState} from './pause-state.mjs?v=20261009-1';

import {readSession,writeSession} from './session-store.mjs?v=20261221-2';
import {isRetired,loadConfig,storeConfig} from './site-config.mjs?v=20261223-1';

import {diagnoseTransfer} from './diagnostics.mjs?v=20260909-3';

import {createCalibration} from './calibration.mjs?v=20260909-3';

const $=id=>document.getElementById(id);

const notice=text=>{$('notice').textContent=text;};

const screenFrames=new EventRate(),screenCodes=new EventRate(),readRate=new EventRate(),scanRate=new EventRate(),freshRate=new EventRate();let lastLocated=0;
// Speed talk between the two sides: the sender's advice, and the receiver's copy of it.
let lastAdvice={action:'wait',target:0,text:''},lastAdviceAt=0,peerSpeed=null;
let sendRateMeter=new TransferRate(),sendRateOwner=null,sendClock=new TransferClock(),sendClockOwner=null,sendConfirmed=null,sendStalled=false;
let mode='send',sender=null,receiver=null,file=null,timer=null,frame=0,stream=null,raf=0;

let frameReading=false,frameEpoch=0;
let loadGeneration=0,verification=null,dirty=false,db=null,storageReady=false,storageTouched=false;

let peerLastSeen=0,feedbackPeer=null;

let connectionState='IDLE',opticalBlocked=false,lastPairAttempt=0,sameRole=false;

let transmissionDone=false,autoArmed=false,pairDisplayPending=false,pairTarget=null,lastPairCode='',zoom=1,digitalZoom=1,hardwareZoom=null,zoomBusy=false;

let lastGuidance=0,lastAutoZoom=0,lastDecoded=0;

let cameraStartedAt=0,lastProgressAt=0,lastSpeedAdjustment=0;

const pauseState=new PauseState(crypto.randomUUID());let pauseConfirmed=false;
let automaticPauseAt=0,retryingReception=false;

let restoredRoom=null,sessionEnabled=true,pendingNewPacket=null,resettingReception=false;

function rememberRoom(){

  if(!sessionEnabled||!transferId())return;

  try{writeSession(localStorage,{role:mode,url:config.url,code:$('pairCode').value.trim().toLowerCase(),

    file:transferId(),name:mode==='send'?sender?.meta.name:receiver?.meta.name,

    cursor:sender?.cursor||0,pause:pauseState.value});}catch{}

}

function forgetRoom(){

  try{localStorage.removeItem('farol4-session-'+mode);}catch{}

  restoredRoom=null;sessionEnabled=false;

}

function transferId(){return mode==='send'?sender?.meta.id:pairTarget||receiver?.meta.id;}

function updatePauseUI(){

  const paused=pauseState.value.paused;

  $('transferState').textContent=paused?(pauseConfirmed?'Pausado nos dois aparelhos':'Pausado aqui · aguardando confirmação'):receiver?.verified&&mode==='receive'?'Arquivo verificado':mode==='send'&&transmissionDone?'Arquivo entregue':timer?'Transmitindo':mode==='receive'&&stream?'Lendo QR':'Pronto para conectar';

  $('transferState').dataset.paused=String(paused);

  $('pauseReceiver').textContent=paused?(pauseState.value.reason==='stall'?'Manter pausado':'Continuar recepção'):'Pausar recepção';

  $('pauseReceiver').hidden=!stream||receiver?.verified;

  $('save').hidden=!receiver?.verified;

  $('cameraTools').hidden=!stream;

  updateDiagnostics();

}

function updateDiagnostics(){

  const now=performance.now();

  const diagnosis=diagnoseTransfer({mode,online:navigator.onLine,connectionState,

    hasRoom:!!connection.roomId,peerAgeMs:peerLastSeen?Date.now()-peerLastSeen:null,sameRole,

    complete:mode==='receive'?!!receiver?.verified:transmissionDone,

    paused:pauseState.value.paused,pauseConfirmed,cameraActive:!!stream,

    cameraAgeMs:stream?now-cameraStartedAt:0,qrAgeMs:lastDecoded?now-lastDecoded:null,

    progressAgeMs:stream?now-(lastProgressAt||cameraStartedAt):0,

    hasFile:!!(mode==='receive'?receiver:sender),verifying:mode==='receive'&&!!verification,

    transmitting:!!timer});

  const state=$('transferState');

  // Keep established pause wording, while never claiming remote confirmation offline.

  const title=calibration.active?'Testando leitura':diagnosis.code==='paused'?'Pausado nos dois aparelhos':diagnosis.code==='pause-pending'?'Pausado aqui · aguardando confirmação':diagnosis.title;

  if(state.textContent!==title)state.textContent=title;

  state.dataset.diagnostic=diagnosis.code;

  state.dataset.tone=diagnosis.tone;

  const action=$('peerStatus');

  const guidance=pauseState.value.paused&&pauseState.value.reason==='stall'?
    'Pausa automática. O receptor tentará continuar em 5 segundos com a câmera e a conexão ativas.'+(mode==='receive'?' Use Manter pausado para cancelar.':''):diagnosis.action;
  if(action.textContent!==guidance)action.textContent=guidance;

  state.title=guidance;

  if(['no-qr','no-new-blocks'].includes(diagnosis.code)&&$('cameraQuality').textContent!==diagnosis.text)$('cameraQuality').textContent=diagnosis.text;

}

function sendPauseState(){if(transferId()&&pauseState.value.revision)return connection.send({type:'pause_state',role:mode,file:transferId(),...pauseState.value});}

function applyPause(){
  automaticPauseAt=pauseState.value.paused&&pauseState.value.reason==='stall'?performance.now():0;

  if(pauseState.value.paused){stop();rateMeter=new TransferRate();}

  else {if(stream){cameraStartedAt=performance.now();lastProgressAt=0;lastDecoded=0;}if(mode==='send'&&sender&&!timer)play();}

  updatePauseUI();updateTiming();

}

function setPaused(paused,reason){pauseState.change(paused,reason);pauseConfirmed=false;applyPause();rememberRoom();sendPauseState();}

$('pauseReceiver').onclick=()=>setPaused(pauseState.value.reason==='stall'||!pauseState.value.paused);

function receptionCanRetry(){
  return mode==='receive'&&receiver&&!receiver.verified&&canRetryReception({
    pause:pauseState.value,confirmed:pauseConfirmed,waitMs:performance.now()-automaticPauseAt,
    cameraActive:!!stream,connected:connection.ready,peerAgeMs:peerLastSeen?Date.now()-peerLastSeen:Infinity,
    visible:!document.hidden,missing:receiver.meta.total-receiver.count,
    blocked:opticalBlocked||resettingReception||!!verification||calibration.active||pairTarget&&pairTarget!==receiver.meta.id});
}

async function retryReception(){
  if(retryingReception||!receptionCanRetry())return;
  retryingReception=true;
  const paused=pauseState.value,current=receiver,room=connection.roomId;
  try{
    // A manual pause while the repair request is in flight cancels this retry.
    if(await feedback()&&pauseState.value===paused&&receiver===current&&connection.roomId===room&&receptionCanRetry()){
      setPaused(false);
      notice('Retomada automática: pedimos os blocos faltantes e continuamos a recepção. Os blocos já recebidos foram preservados.');
    }
  }finally{retryingReception=false;}
}

$('openSettings').onclick=()=>{ $('connectionDetails').open=!$('connectionDetails').open;if($('connectionDetails').open){$('connectionDetails').querySelector('summary').focus();$('connectionDetails').scrollIntoView({block:'nearest',behavior:'smooth'});}};

$('connectionDetails').addEventListener('toggle',()=>{$('openSettings').setAttribute('aria-expanded',String($('connectionDetails').open));});

const rgb=$('rgbCanvas'),rgbCtx=rgb.getContext('2d');

const scan=document.createElement('canvas'),scanCtx=scan.getContext('2d',{willReadFrequently:true});

const calibration=createCalibration({render,beforeTest:()=>setPaused(true),getFps:()=>$('fps').value,getBlockSize:()=>Math.min(600,Number($('blockSize').value)),isReceiving:()=>mode==='receive',isCameraActive:()=>!!stream,onFinished:()=>updatePauseUI()});

const CELL=6,QUIET=4;



function render(texts) {

  const level=qrLevel(sender?.meta?.bs||0);
  const grids=texts.map(text=>{const qr=window.qrcode(0,level);qr.addData(text);qr.make();return qr;});

  const count=Math.max(...grids.map(q=>q.getModuleCount())),size=(count+QUIET*2)*CELL;

  rgb.width=rgb.height=size;

  const pixels=rgbCtx.createImageData(size,size);pixels.data.fill(255);

  for(let channel=0;channel<3;channel++){

    const q=grids[channel]||grids[0],offset=QUIET+Math.floor((count-q.getModuleCount())/2);

    for(let y=0;y<q.getModuleCount();y++)for(let x=0;x<q.getModuleCount();x++)if(q.isDark(y,x))

      for(let dy=0;dy<CELL;dy++)for(let dx=0;dx<CELL;dx++)pixels.data[(((y+offset)*CELL+dy)*size+(x+offset)*CELL+dx)*4+channel]=0;

  }

  rgbCtx.putImageData(pixels,0,0);rgb.style.display='block';$('sendPlaceholder').hidden=true;

}

function stop(){frameEpoch++;if(timer)clearInterval(timer);timer=null;autoArmed=false;$('play').textContent='Transmitir';}

async function nextFrame(){

  if(!sender||frameReading)return;
  const current=sender,epoch=frameEpoch;frameReading=true;
  try{

    if(frame++%12===0)render([sender.metadata()]);

    else {const packets=(await Promise.all([current.next(),current.next(),current.next()])).filter(Boolean);if(sender!==current||epoch!==frameEpoch)return;render(packets.length?packets:[sender.metadata()]);screenCodes.add(performance.now(),packets.length);}

    screenFrames.add(performance.now());

    $('sentBlocks').textContent=sender.sent;

    $('nextBlock').textContent=sender.remotePlan?(sender.repairs.length?sender.repairs[0]+1:'Aguardando pedido'):(sender.repairs[0]??sender.cursor%sender.meta.total)+1;

  }catch(e){stop();notice('Não foi possível gerar o QR: '+e.message);}finally{frameReading=false;}

}

function play(){speedCtl=null;lastSpeedAdjustment=performance.now();calibration.cancel();if(!sender||timer)return;screenFrames.reset();screenCodes.reset();transmissionDone=false;frame=0;nextFrame();timer=setInterval(nextFrame,1000/Number($('fps').value));$('play').textContent='Pausar';}

$('play').onclick=()=>setPaused(!!timer);

$('autoStart').onchange=()=>{if(!$('autoStart').checked)autoArmed=false;};

function showPair(){calibration.cancel();

  if(!sender||!connection.ready){notice('Escolha um arquivo e crie uma conexão primeiro.');return;}

  stop();autoArmed=$('autoStart').checked;

  // The pairing QR is a link, so a phone camera opens Farol 4 already connected to this room.
  render([pairLink(location.origin+location.pathname,{url:config.url,code:$('pairCode').value.trim(),file:sender.meta.id})]);

  notice(autoArmed?'No celular, aponte a câmera para este QR e abra o link. A transmissão inicia quando a câmera do receptor ligar.':'Aponte a câmera do celular para este QR e abra o link. Depois clique em Transmitir.');

}

$('showPair').onclick=showPair;

$('fps').oninput=()=>{$('fpsValue').textContent=$('fps').value;if(timer){stop();play();}lastSpeedAdjustment=performance.now();lastAdviceAt=0;updateSpeedControl();sendSpeedState();updateSendProgress();};
$('sendSlower').onclick=()=>setFps(currentFps()-1);$('sendFaster').onclick=()=>setFps(currentFps()+1);
$('receiveSlower').onclick=()=>requestSpeed(-1);$('receiveFaster').onclick=()=>requestSpeed(1);

$('startBlock').onchange=()=>{

  if(!sender)return;const n=Number($('startBlock').value);

  if(!Number.isInteger(n)||n<1||n>sender.meta.total){notice(`Escolha um bloco de 1 a ${sender.meta.total}.`);return;}

  setPaused(true);sender.cursor=n-1;sender.repairs=[];$('nextBlock').textContent=n;render([sender.metadata()]);notice(`Pronto para transmitir do bloco ${n}.`);

};

// Tells the other device that this one is starting over, before the connection closes.
// A receiver paired by code alone has no file yet; the room secret already limits who can send this.
async function announceReset(){if(connection.ready)try{await connection.send({type:'reset',role:mode,file:transferId()||null});}catch{}}
// The receiver threw its blocks away: stop, go back to block 1 with a full pass, and show the pairing QR again.
function onReceiverReset(){
  stop();transmissionDone=false;sendConfirmed=null;sendStalled=false;speedCtl=null;feedbackPeer=null;peerLastSeen=0;
  sender.cursor=0;sender.repairs=[];sender.remotePlan=false;sender.sent=0;sender.resetCoverage();
  $('startBlock').value='1';$('sentBlocks').textContent='0';$('nextBlock').textContent='1';
  $('peerProgress').textContent='O receptor recomeçou do zero e apagou os blocos dele.';$('connectionStatus').textContent='Receptor saiu da sala · aguardando ele ler o QR de conexão';
  updateSendProgress();updatePauseUI();updateLinkStatus();showPair();
  notice('O receptor recomeçou do zero. A transmissão parou e voltou ao bloco 1. No receptor, leia este QR de conexão de novo.');
}
$('restart').onclick=()=>{if(sender){setPaused(true);sender.cursor=0;sender.repairs=[];sender.sent=0;sender.resetCoverage();$('startBlock').value='1';$('sentBlocks').textContent='0';$('nextBlock').textContent='1';render([sender.metadata()]);notice('Pronto para recomeçar do bloco 1.');}};

$('repair').onclick=()=>{

  if(!sender)return;try{sender.request(parseRanges($('repairInput').value,sender.meta.total));notice(`${sender.repairs.length} blocos priorizados. Clique em Transmitir se estiver pausado.`);}catch(e){notice(e.message);}

};

async function prepare(){calibration.cancel();

  if(!restoredRoom)pauseState.reset();pauseConfirmed=false;transmissionDone=false;

  const generation=++loadGeneration;stop();sender=null;feedbackPeer=null;

  for(const id of ['play','restart','repair','showPair'])$(id).disabled=true;

  if(!file)return;

  if(file.size>MAX_BYTES){notice(`Escolha um arquivo de até ${MAX_LABEL}.`);return;}

  notice('Preparando arquivo e calculando sua identificação…');

  try{

    await initialization;

    if(generation!==loadGeneration)return;

    const candidate=await FileSender.create(file,file.name,Number($('blockSize').value),(done,total)=>{if(generation===loadGeneration)notice(`Preparando em partes: ${Math.round(done/Math.max(1,total)*100)}%`);},$('binaryFormat').checked);

    if(generation!==loadGeneration)return;

    if(restoredRoom&&candidate.meta.id!==restoredRoom.file){forgetRoom();await connection.close();pauseState.reset();if(generation!==loadGeneration)return;}

    sender=candidate;

    if(restoredRoom)sender.cursor=restoredRoom.cursor%sender.meta.total;

    $('sendName').textContent=`${file.name} · ${dataSize(file.size)}`;$('partInfo').textContent=`${Math.max(1,Math.ceil(file.size/PART_SIZE))} parte(s) internas · arquivo único no final · sem conversão`; $('totalBlocks').textContent=sender.meta.total;

    $('nextBlock').textContent=sender.cursor+1;$('sentBlocks').textContent='0';$('startBlock').max=sender.meta.total;$('startBlock').value=String(sender.cursor+1);

    $('peerProgress').textContent='Aguardando confirmação do receptor.';sendConfirmed=null;sendStalled=false;updateSendProgress();

    for(const id of ['play','restart','repair'])$(id).disabled=false;

    render([sender.metadata()]);notice('Pronto. Ligue a câmera no receptor e clique em Transmitir.');

    $('showPair').disabled=!connection.ready;

    await initialization;

    if(generation!==loadGeneration)return;

    const resuming=!!restoredRoom;

    notice(resuming?'Retomando a mesma sala. O receptor pedirá os blocos que faltam.':'Criando sala. O primeiro QR conecta os aparelhos.');await connect(!resuming);

    restoredRoom=null;

  }catch(e){notice('Falha ao preparar: '+e.message);}

}

$('file').onchange=()=>{file=$('file').files[0];prepare();};
// Blocks above 600 bytes only fit in the binary format, so the two controls stay in step.
$('blockSize').onchange=()=>{if(Number($('blockSize').value)>600)$('binaryFormat').checked=true;prepare();};
$('binaryFormat').onchange=()=>{if(!$('binaryFormat').checked&&Number($('blockSize').value)>600)$('blockSize').value='600';prepare();};

function setMode(value){calibration.cancel();if(mode!==value)restoredRoom=null;if(mode!==value&&transferId())setPaused(true);mode=value;try{sessionStorage.setItem('farol4-role',mode);}catch{}stop();stopCamera();$('sendView').hidden=value!=='send';$('receiveView').hidden=value!=='receive';$('createPair').hidden=value!=='send';$('joinPair').hidden=value!=='receive';$('connectionDetails').open=false;$('sendMode').setAttribute('aria-pressed',String(value==='send'));$('receiveMode').setAttribute('aria-pressed',String(value==='receive'));document.body.dataset.mode=value;feedback();updatePauseUI();}

$('sendMode').onclick=()=>setMode('send');$('receiveMode').onclick=()=>setMode('receive');



let rateMeter=new TransferRate(),rateReceiver=null,rateStream=null;

let receiveClock=new TransferClock(),clockReceiver=null;
function updateTransferSummary(){
  if(!receiver){$('transferSummary').textContent='';return;}
  if(clockReceiver!==receiver){clockReceiver=receiver;receiveClock=new TransferClock();}
  const now=Date.now();receiveClock.update(now,mode==='receive'&&!!stream&&!pauseState.value.paused&&!document.hidden&&!receiver.verified,receiver.count>0);
  if(receiver.verified)receiveClock.finish(now);
  const {totalMs,activeMs,pausedMs}=receiveClock.summary(now);
  const bytes=receiver.count*receiver.meta.bs-(receiver.flags[receiver.meta.total-1]?receiver.meta.total*receiver.meta.bs-receiver.meta.size:0);
  $('transferSummary').textContent=`${dataSize(bytes)} de ${dataSize(receiver.meta.size)} recebidos · Tempo total: ${elapsed(totalMs)} · Recepção ativa: ${elapsed(activeMs)} · Pausas e interrupções: ${elapsed(pausedMs)}${receiveClock.partial?' · Histórico anterior sem tempo registrado.':''}`;
}
function updateTiming(){
  updateTransferSummary();

  if(rateReceiver!==receiver||rateStream!==stream){rateMeter=new TransferRate();rateReceiver=receiver;rateStream=stream;}

  let text='Aguardando blocos',speed='—',detail='';

  if(receiver?.verified)text='Concluído';

  else if(pauseState.value.paused)text='Pausado';

  else if(receiver&&receiver.count===receiver.meta.total)text='Verificando arquivo';

  else if(receiver&&!stream)text='Câmera pausada';

  else if(receiver){

    const {meta,flags,count}=receiver;

    const bytes=count*meta.bs-(flags[meta.total-1]?meta.total*meta.bs-meta.size:0);

    const {rate,stalled}=rateMeter.observe(bytes,performance.now());

    text=stalled?'Sem novos blocos':rate>0?duration((meta.size-bytes)/rate):'Calculando…';

    if(rate>0)speed=rate>=1024?`${(rate/1024).toFixed(1)} KiB/s`:`${Math.round(rate)} B/s`;

    else if(stalled)speed='0 B/s';
    detail=readDetail({scans:scanRate.perSecond(performance.now()),reads:readRate.perSecond(performance.now()),rate,bs:meta.bs});

  }

  $('remainingTime').textContent=text;$('receiveRate').textContent=speed;$('receiveSpeedDetail').textContent=detail;

}

setInterval(updateTiming,1000);

// Sender panel: receiver confirmations when the room is connected, otherwise blocks shown on screen.
function updateSendProgress(){
  $('sendProgressPanel').hidden=!sender;
  if(!sender){$('sendCount').textContent='0 blocos';$('sendPercent').textContent='0%';$('sendProgressBar').value=0;$('sendRemaining').textContent='Escolha um arquivo';$('sendRate').textContent='—';$('sendSummary').textContent='';return;}
  if(sendRateOwner!==sender){sendRateOwner=sender;sendRateMeter=new TransferRate();}
  if(sendClockOwner!==sender){sendClockOwner=sender;sendClock=new TransferClock();}
  const now=Date.now(),{meta}=sender,running=!!timer;
  sendClock.update(now,running&&!transmissionDone,sender.sent>0);
  if(transmissionDone)sendClock.finish(now);
  let rate=0,stalled=sendStalled;
  if(Number.isInteger(sendConfirmed)){const observed=sendRateMeter.observe(Math.min(meta.size,sendConfirmed*meta.bs),performance.now());rate=observed.rate;stalled=stalled||observed.stalled;}
  const v=sendProgress({total:meta.total,size:meta.size,bs:meta.bs,confirmed:sendConfirmed,covered:sender.covered,done:transmissionDone,running,paused:pauseState.value.paused,fps:Number($('fps').value),rate,stalled});
  $('sendCount').textContent=v.countLabel;$('sendPercent').textContent=`${v.percent}%`;$('sendProgressBar').value=v.fraction*100;
  $('sendRemaining').textContent=v.remaining;$('sendRate').textContent=v.speed;
  const clock=performance.now(),screen=running?screenDetail({frames:screenFrames.perSecond(clock),codes:screenCodes.perSecond(clock),bs:meta.bs}):'';
  $('sendSpeedDetail').textContent=[screen,running&&!stalled?confirmedDetail({rate,bs:meta.bs}):''].filter(Boolean).join(' · ');
  const {totalMs,activeMs,pausedMs}=sendClock.summary(now);
  $('sendSummary').textContent=sendClock.startedAt?`${dataSize(Math.min(meta.size,v.count*meta.bs))} de ${dataSize(meta.size)} · Tempo total: ${elapsed(totalMs)} · Transmitindo: ${elapsed(activeMs)} · Pausas: ${elapsed(pausedMs)}`:fileSummary({size:meta.size,total:meta.total,bs:meta.bs,fps:currentFps()});
}
setInterval(updateSendProgress,1000);
function currentFps(){return Number($('fps').value);}
// Automatic speed control state (sender side), kept per receiving device.
let speedCtl=null;
function deviceId(){try{let id=localStorage.getItem('farol4-device');if(!id){id=crypto.randomUUID();localStorage.setItem('farol4-device',id);}return id;}catch{return 'anon';}}
// The old version kept a per-device ceiling that only went down. Each transfer now finds its own level.
try{localStorage.removeItem('farol4-speed-profiles');}catch{}
// Sender only: change the frame rate without restarting the transfer, then tell the receiver.
function setFps(value,why=''){
  const fps=clampFps(value);if(fps===currentFps())return false;
  $('fps').value=fps;$('fpsValue').textContent=fps;
  if(timer){clearInterval(timer);timer=setInterval(nextFrame,1000/fps);}
  lastSpeedAdjustment=performance.now();screenFrames.reset();screenCodes.reset();lastAdviceAt=0;
  if(why)notice(why);updateSpeedControl();sendSpeedState();return true;
}
function sendSpeedState(){
  if(mode!=='send'||!sender||!connection.ready)return;
  const fresh=!!timer&&Date.now()-lastAdviceAt<12000,auto=$('autoSpeed').checked;
  // With automatic speed on, the advice is acted on here; the receiver only needs to know that.
  connection.send({type:'speed',role:'send',file:sender.meta.id,fps:currentFps(),action:auto?'auto':fresh?lastAdvice.action:'wait',text:auto?'Velocidade automática: o transmissor sobe e desce sozinho conforme a leitura.':fresh?lastAdvice.text:''});
}
// Receiver only: ask the sender for one step faster or slower.
async function requestSpeed(delta){
  if(mode!=='receive'||!transferId()||!connection.ready)return;
  const sent=await connection.send({type:'speed_request',role:'receive',file:transferId(),delta});
  $('receiveSpeedAdvice').textContent=sent?'Pedido enviado ao transmissor…':'Não foi possível enviar o pedido. Confira a conexão.';
}
function updateSpeedControl(){
  const fps=currentFps(),adviceFresh=!!timer&&Date.now()-lastAdviceAt<12000;
  $('sendFpsLabel').textContent=`${fps} quadros/s`;$('sendSlower').disabled=fps<=FPS_MIN;$('sendFaster').disabled=fps>=FPS_MAX;
  const auto=$('autoSpeed').checked;
  $('sendSpeedAdvice').textContent=auto?'Automático: sobe e desce conforme o receptor lê. Os botões ajustam à mão.':adviceFresh?lastAdvice.text:timer?'Sem medidas do receptor: o conselho de velocidade precisa da sala conectada e da câmera lendo.':'';
  $('sendSpeedAdvice').dataset.advice=auto?'auto':adviceFresh?lastAdvice.action:'wait';
  const known=!!peerSpeed&&connection.ready&&Date.now()-peerSpeed.at<12000;
  $('receiveFpsLabel').textContent=known?`${peerSpeed.fps} quadros/s`:'—';
  $('receiveSlower').disabled=!known||peerSpeed.fps<=FPS_MIN;$('receiveFaster').disabled=!known||peerSpeed.fps>=FPS_MAX;
  if(!known||peerSpeed.text||!$('receiveSpeedAdvice').textContent.startsWith('Pedido enviado'))
    $('receiveSpeedAdvice').textContent=known?peerSpeed.text:connection.ready?'Aguardando a velocidade do transmissor.':'Sem conexão de retorno: ajuste a velocidade no transmissor.';
  $('receiveSpeedAdvice').dataset.advice=known?peerSpeed.action:'wait';
  const badge=$('speedBadge');badge.hidden=!(known&&stream);
  if(known){badge.textContent=adviceBadge(peerSpeed.fps,peerSpeed.action);badge.dataset.advice=peerSpeed.action;}
}
setInterval(updateSpeedControl,1000);
$('autoSpeed').onchange=()=>{updateSpeedControl();sendSpeedState();};




function updateReceiver(){

  if(!receiver)return;const r=receiver;

  $('receiveName').textContent=r.meta.name;$('received').textContent=`${r.count} / ${r.meta.total} blocos`;

  $('percent').textContent=`${Math.floor(r.count/r.meta.total*100)}%`;$('progress').value=r.count/r.meta.total*100;

  $('missingCount').textContent=r.meta.total-r.count;$('missingList').value=ranges(r.missing());

  $('readActivity').textContent=`${r.count} blocos novos · ${r.duplicates} repetidos · ${r.corrupt} inválidos`;

  $('copyMissing').disabled=r.count===r.meta.total;$('discard').disabled=false;$('save').disabled=!r.verified||verification===r;

  if(!r.verified)$('integrity').textContent=`${r.duplicates} repetidos ignorados · ${r.corrupt} inválidos descartados. SHA-256 será conferido ao completar.`;

  updateTiming();

  updatePauseUI();

}

async function verifyReceiver(){

  if(!receiver||receiver.count!==receiver.meta.total||verification)return;

  const r=receiver;verification=r;$('integrity').textContent='Conferindo SHA-256 do arquivo…';

  try{

    if(await r.verify()){

      if(receiver!==r)return;dirty=true;await persist();if(receiver!==r)return;stopCamera();

      $('integrity').textContent='SHA-256 confirmado · arquivo íntegro.';

      $('receivePlaceholder').textContent='Arquivo verificado. Você já pode salvar.';

      notice('Recepção completa e integridade confirmada.');feedback();

    }else if(receiver===r){

      // A complete but wrong file must not be saved or acknowledged. Ask for all blocks again.

      await r.dispose?.();receiver=new PartReceiver(r.meta,db);updateReceiver();dirty=true;

      notice('A verificação falhou. Os blocos serão solicitados novamente; mantenha a câmera ligada.');

    }

  }catch(e){notice('Não foi possível verificar: '+e.message);}finally{verification=null;if(receiver===r)updateReceiver();}

}

async function receivePacket(packet){
  await initialization;

  // Binary block format: same handling as a text block, without the text parsing.
  if(packet instanceof Uint8Array){
    if(mode!=='receive'||resettingReception)return;
    if(receiver&&!receiver.verified&&!pauseState.value.paused){
      const target=receiver;const accepted=await target.acceptBinary(packet);if(receiver!==target)return;
      if(accepted){lastProgressAt=performance.now();dirty=true;if(receiver.count===receiver.meta.total)verifyReceiver();}
      updateReceiver();
    }
    return;
  }

  if(calibration.receive(packet))return;

  if(mode!=='receive'||resettingReception)return;

  const pair=readPair(packet);

  if(pair){

    if(receiver&&receiver.meta.id!==pair.file){offerNewReception(packet);return;}

    // Optical data cannot silently redirect the browser to another Supabase project.

    if(pair.url!==config.url){notice('O QR usa outro projeto. Confira a configuração antes de conectar.');return;}

    pairTarget=pair.file;

    const different=lastPairCode!==pair.code;

    if(different){pauseState.reset();pauseConfirmed=false;sessionEnabled=true;updatePauseUI();}

    const retry=!opticalBlocked&&!connection.ready&&['CHANNEL_ERROR','TIMED_OUT','CLOSED'].includes(connectionState)&&Date.now()-lastPairAttempt>8000;

    if((different||retry)&&!connecting){lastPairCode=pair.code;lastPairAttempt=Date.now();opticalBlocked=false;$('pairCode').value=pair.code;connect(false);notice('QR de conexão lido. Avisando o transmissor…');}

    else if(connection.ready)announceReady();

    return;

  }

  const meta=readMeta(packet);

  if(meta){

    if(pairTarget&&pairTarget!==meta.id){offerNewReception(packet);return;}

    if(receiver&&receiver.meta.id!==meta.id){offerNewReception(packet);return;}

    if(!receiver){const estimate=await navigator.storage?.estimate?.();if(estimate&&estimate.quota-estimate.usage<meta.size*1.15)throw Error('Espaço insuficiente no navegador para este arquivo.');receiver=new PartReceiver(meta,db);lastProgressAt=performance.now();storageTouched=true;dirty=true;updateReceiver();notice('Arquivo reconhecido. Recebendo blocos RGB.');feedback();}

    pairTarget=meta.id;

    rememberRoom();

    return;

  }

  if(receiver&&!receiver.verified&&!pauseState.value.paused){

    const target=receiver;const accepted=await target.accept(packet);if(receiver!==target)return;

    if(accepted){lastProgressAt=performance.now();dirty=true;if(receiver.count===receiver.meta.total)verifyReceiver();}

    updateReceiver();

  }

}

function stopCamera(){calibration.cancel();

  document.body.classList.remove('camera-active');

  clearTimeout(scanTimer);scanTimer=0;

  if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;

  $('video').srcObject=null;$('video').style.display='none';$('receivePlaceholder').hidden=false;

  $('camera').textContent='Ligar câmera e escanear';$('zoom').disabled=true;

  $('cameraQuality').textContent='Câmera desligada.';lastLocated=0;readRate.reset();scanRate.reset();freshRate.reset();drawOverlay($('qrOverlay'),null);

  updateTiming();

  updatePauseUI();

}

async function applyZoom(value){

  if(!stream||zoomBusy)return;zoomBusy=true;

  const track=stream.getVideoTracks()[0];

  try{

    if(hardwareZoom){

      const step=hardwareZoom.step||.1;

      const requested=Math.max(hardwareZoom.min,Math.min(hardwareZoom.max,hardwareZoom.min+Math.round((value-hardwareZoom.min)/step)*step));

      await track.applyConstraints({advanced:[{zoom:requested}]});

      if(!stream||stream.getVideoTracks()[0]!==track)return;

      zoom=track.getSettings().zoom??requested;digitalZoom=1;

    }else{zoom=Math.max(1,Math.min(3,value));digitalZoom=zoom;}

    $('zoom').value=zoom;$('zoomValue').textContent=zoom.toFixed(1)+'×';

    $('video').style.transform=`scale(${digitalZoom})`;

  }catch{

    hardwareZoom=null;zoom=1;digitalZoom=1;$('zoom').min='1';$('zoom').max='3';$('zoom').step='.1';$('zoom').value='1';$('zoomValue').textContent='1.0×';$('video').style.transform='';

    $('zoomKind').textContent='Zoom digital · o controle da câmera não respondeu.';

  }finally{zoomBusy=false;}

}

$('zoom').oninput=()=>{$('autoZoom').checked=false;applyZoom(Number($('zoom').value));};

$('video').addEventListener('resize',()=>syncCameraAspect($('video')));

let cameraStarting=false,cameraFacing='environment';

$('camera').onclick=async()=>{

  if(cameraStarting)return;if(stream){if(transferId())setPaused(true);stopCamera();notice(transferId()?'Câmera parada. Pausa enviada; aguardando confirmação do transmissor.':'Câmera parada.');return;}

  if(!navigator.mediaDevices?.getUserMedia){notice('A câmera requer HTTPS ou localhost.');return;}

  cameraStarting=true;$('switchCamera').disabled=true;

  try{

    const candidate=await navigator.mediaDevices.getUserMedia(cameraConstraints(window.innerWidth,window.innerHeight,cameraFacing));

    if(mode!=='receive'){candidate.getTracks().forEach(t=>t.stop());return;}

    stream=candidate;$('video').srcObject=stream;await $('video').play();syncCameraAspect($('video'));

    $('video').style.display='block';$('receivePlaceholder').hidden=true;$('camera').textContent='Parar câmera';

    document.body.classList.add('camera-active');$('autoZoom').checked=true;window.scrollTo(0,0);updatePauseUI();

    const track=stream.getVideoTracks()[0],caps=track.getCapabilities?.()||{};

    hardwareZoom=caps.zoom&&caps.zoom.max>caps.zoom.min?caps.zoom:null;

    zoom=hardwareZoom?(track.getSettings().zoom||hardwareZoom.min):1;digitalZoom=1;

    $('video').style.transform='';$('zoom').min=hardwareZoom?.min||1;$('zoom').max=hardwareZoom?.max||3;$('zoom').step=hardwareZoom?.step||.1;$('zoom').value=zoom;$('zoom').disabled=false;$('zoomValue').textContent=zoom.toFixed(1)+'×';

    $('zoomKind').textContent=hardwareZoom?'Zoom da câmera · ajuste automático após reconhecer o QR.':'Zoom digital · aproxima a imagem, mas não recupera detalhes fora de foco.';

    const supported=['focusMode','exposureMode','whiteBalanceMode'].filter(name=>caps[name]?.includes('continuous'));

    for(const name of supported)track.applyConstraints({advanced:[{[name]:'continuous'}]}).catch(()=>{});

    $('cameraLimits').textContent=supported.length?'Ajustes contínuos solicitados à câmera. Iluminação e nitidez ainda dependem do ambiente.':'Este navegador não oferece controle contínuo de foco/exposição. Ajuste a distância se necessário.';

    cameraStartedAt=performance.now();lastProgressAt=0;lastDecoded=0;lastGuidance=0;lastAutoZoom=0;announceReady();updateDiagnostics();

    scanTimer=setTimeout(()=>scanFrame(performance.now()),0);

  }catch(e){stopCamera();notice('Não foi possível ligar a câmera: '+e.message);}finally{cameraStarting=false;$('switchCamera').disabled=false;}

};

let lastScan=0;

// Frame reading: three zxing-wasm workers, one per colour channel, read in parallel.
// If they cannot start or stop answering, reading falls back to jsQR on this thread.
let scanBusy=false,scanWorkers=null,scanWorkersFailed=false,scanSeq=0,scanEmptyRounds=0,scanTimer=0;
const freeBuffers=[[],[],[]];
const pendingScans=new Map();
const SCAN_TIMEOUT_MS=1500,SCAN_GIVE_UP_AFTER=8,SCAN_PERIOD_MS=33;
function startScanWorkers(){
  if(scanWorkers||scanWorkersFailed)return scanWorkers;
  try{
    scanWorkers=[0,1,2].map(()=>{
      const worker=new Worker(new URL('./scan-worker.mjs?v=20261118-2',import.meta.url),{type:'module'});
      worker.onmessage=({data})=>{const done=pendingScans.get(data.id);if(!done)return;pendingScans.delete(data.id);done(data.error?null:data.results,data.buffer);};
      worker.onerror=()=>{scanWorkersFailed=true;stopScanWorkers();};
      return worker;
    });
  }catch{scanWorkersFailed=true;scanWorkers=null;}
  return scanWorkers;
}
function stopScanWorkers(){
  for(const worker of scanWorkers||[])worker.terminate();
  scanWorkers=null;
  for(const [id,done] of pendingScans){pendingScans.delete(id);done(null);}
}
// Reuses channel buffers the workers have handed back, so a frame costs no new allocation.
function channelBuffersFor(n){
  return [0,1,2].map(ch=>{const pool=freeBuffers[ch];const i=pool.findIndex(b=>b.length===n);return i>=0?pool.splice(i,1)[0]:new Uint8ClampedArray(n);});
}
// One result list per channel (null for a channel that timed out), or null when workers are unavailable.
// Buffers are transferred, not copied; each comes back with its result and goes to the pool.
function readChannelsInWorkers(channels,width,height){
  const workers=startScanWorkers();
  if(!workers)return null;
  return Promise.all(channels.map((pixels,ch)=>new Promise(resolve=>{
    const id=++scanSeq;
    const timer=setTimeout(()=>{pendingScans.delete(id);resolve(null);},SCAN_TIMEOUT_MS);
    pendingScans.set(id,(results,buffer)=>{clearTimeout(timer);if(buffer)freeBuffers[ch].push(new Uint8ClampedArray(buffer));resolve(results);});
    workers[ch].postMessage({id,buffer:pixels.buffer,width,height},[pixels.buffer]);
  }))).then(results=>{
    scanEmptyRounds=results.every(r=>r===null)?scanEmptyRounds+1:0;
    if(scanEmptyRounds>=SCAN_GIVE_UP_AFTER){scanWorkersFailed=true;stopScanWorkers();}
    return results;
  });
}
function decodeWithJsQR(channels,width,height){
  return channels.flatMap(pixels=>{const qr=window.jsQR?.(pixels,width,height,{inversionAttempts:'attemptBoth'});if(!qr)return [];const bytes=qr.binaryData?Uint8Array.from(qr.binaryData):null;if(isBinaryPacket(bytes))return [{data:bytes,location:qr.location}];const text=qr.data.startsWith('F4|')?qr.data:pairFromLink(qr.data);return text?[{data:text,location:qr.location}]:[];});
}
// The Farol 4 packets in one frame, each with the QR outline when the reader gives one.
async function readFrame(img,width,height){
  const channels=splitChannels(img.data,channelBuffersFor(img.data.length));
  const results=await readChannelsInWorkers(channels,width,height);
  if(results)return results.flatMap(list=>packetsFrom(list));
  // Workers unavailable: decode on this thread, then keep the buffers for the next frame.
  const found=decodeWithJsQR(channels,width,height);
  channels.forEach((pixels,ch)=>freeBuffers[ch].push(pixels));
  return found;
}
async function scanFrame(time){
  const scanningStream=stream;const scanStarted=performance.now();

  if(!stream)return;

  try{

    const video=$('video');

    if(!scanBusy&&video.readyState>=2&&video.videoWidth){

      scanBusy=true;lastScan=time;const vw=video.videoWidth,vh=video.videoHeight;

      const sw=vw/digitalZoom,sh=vh/digitalZoom,scale=Math.min(1,1100/sw);

      scan.width=Math.round(sw*scale);scan.height=Math.round(sh*scale);

      scanCtx.drawImage(video,(vw-sw)/2,(vh-sh)/2,sw,sh,0,0,scan.width,scan.height);const img=scanCtx.getImageData(0,0,scan.width,scan.height);

      let location=null,validRead=false;const countBefore=receiver?.count||0;scanRate.add(time);

      for(const packet of await readFrame(img,scan.width,scan.height)){location=packet.location||location;validRead=true;readRate.add(time);await receivePacket(packet.data);}

      if(validRead)lastDecoded=time;
      freshRate.add(time,Math.max(0,(receiver?.count||0)-countBefore));
      // Outline the QR where the scanner found it; green when well framed, amber when it needs adjusting.
      if(location&&stream){lastLocated=time;const overlay=$('qrOverlay');drawOverlay(overlay,overlayQuad(location,scan.width,scan.height,overlay.clientWidth,overlay.clientHeight),overlayState(framing(location,scan.width,scan.height)));}
      else if(lastLocated&&time-lastLocated>450){lastLocated=0;drawOverlay($('qrOverlay'),null);}

      if(time-lastGuidance>900&&stream){

        lastGuidance=time;const info=analyzeFrame(img.data,scan.width,scan.height,location);

        $('cameraQuality').textContent=info.message;

        if(lastDecoded&&time-lastDecoded>4000)$('cameraQuality').textContent+=' Sem leitura recente; estabilize e ajuste a distância.';

        if($('autoZoom').checked&&location&&time-lastAutoZoom>1800){

          const target=autoZoom(zoom,Number($('zoom').min),Math.min(Number($('zoom').max),3),info);

          if(Math.abs(target-zoom)>.05){lastAutoZoom=time;applyZoom(target);}

        }

      }

    }

  scanBusy=false;
  }catch(e){scanBusy=false;if(transferId())setPaused(true);notice('Leitura interrompida: '+e.message);stopCamera();return;}

  // Next read as soon as the camera can have a new frame, not on the animation clock.
  if(stream&&stream===scanningStream)scanTimer=setTimeout(()=>scanFrame(performance.now()),Math.max(0,SCAN_PERIOD_MS-(performance.now()-scanStarted)));

}

$('copyMissing').onclick=async()=>{try{await navigator.clipboard.writeText($('missingList').value);notice('Lote de faltantes copiado.');}catch{ $('missingList').select();notice('Selecione e copie a lista de faltantes.');}};

$('save').onclick=async()=>{

  if(!receiver?.verified)return;

  const r=receiver;$('save').disabled=true;let blob;try{blob=r.fileBlob?await r.fileBlob():new Blob([r.bytes],{type:'application/octet-stream'});}catch(e){notice('Não foi possível preparar o arquivo: '+e.message);return;}finally{if(receiver===r)$('save').disabled=false;}if(receiver!==r)return;const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=receiver.meta.name||'arquivo';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);

};

function offerNewReception(packet){
  const pair=readPair(packet);if(pair&&pair.url!==config.url){notice('O QR usa outro projeto. Confira a configuração antes de conectar.');return;}
  pendingNewPacket=packet;$('newReceive').textContent='Receber novo arquivo detectado';
  notice('Novo arquivo detectado. Toque em “Receber novo arquivo detectado” para trocar. O atual continua salvo até você confirmar.');
}
async function resetReception(keepCamera=false){
  if(resettingReception)return false;
  if(receiver&&!confirm(receiver.verified?'Começar outro arquivo? Salve o arquivo verificado antes de continuar. A cópia no navegador será removida.':'Começar outro arquivo? Os blocos da recepção atual serão removidos.'))return false;
  resettingReception=true;
  try{
    await announceReset();if(transferId())setPaused(true);forgetRoom();const oldReceiver=receiver;receiver=null;storageTouched=true;dirty=false;await oldReceiver?.dispose?.();
    await connection.close();onConnectionState('CLOSED');pairTarget=null;lastPairCode='';$('pairCode').value='';pauseState.reset();pauseConfirmed=false;
    feedbackPeer=null;peerLastSeen=0;lastPairAttempt=0;opticalBlocked=false;transmissionDone=false;
    if(!keepCamera)stopCamera();await saveSnapshot(null);
    receiveClock=new TransferClock();clockReceiver=null;
    $('receiveName').textContent='Aguardando novo arquivo';$('received').textContent='0 blocos';$('percent').textContent='0%';$('progress').value=0;$('missingCount').textContent='—';$('missingList').value='';
    $('receivePlaceholder').textContent='Ligue a câmera e leia o QR do novo arquivo';$('integrity').textContent='O arquivo completo será conferido com SHA-256.';
    $('readActivity').textContent='Aguardando leitura de blocos.';$('save').hidden=true;
    for(const id of ['save','discard','copyMissing'])$(id).disabled=true;
    pendingNewPacket=null;$('newReceive').textContent='Iniciar nova recepção';updateTiming();updatePauseUI();updateLinkStatus();
    return true;
  }finally{resettingReception=false;}
}
$('newReceive').onclick=async()=>{const packet=pendingNewPacket;if(await resetReception(!!stream)){notice('Pronto para outro arquivo. Leia o QR de conexão do transmissor.');if(packet)receivePacket(packet).catch(e=>notice(e.message));}};
$('discard').onclick=async()=>{if(await resetReception())notice('Recepção descartada. Pronto para outro arquivo.');};
$('newSend').onclick=()=>{$('file').value='';$('file').click();};

$('resetAll').onclick=async()=>{
  if(!confirm('Recomeçar o Farol 4 do zero? Isso remove os blocos, salas e configurações salvos neste navegador. Salve seu arquivo antes de continuar.'))return;
  $('resetAll').disabled=true;
  try{
    await initialization;await announceReset();resettingReception=true;storageTouched=true;sessionEnabled=false;dirty=false;const oldReceiver=receiver;receiver=null;sender=null;restoredRoom=null;await oldReceiver?.dispose?.();
    stop();stopCamera();await connection.close();
    if(db)await new Promise((resolve,reject)=>{const tx=db.transaction(['sessions','parts'],'readwrite');tx.objectStore('sessions').clear();tx.objectStore('parts').clear();tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);});
    for(const storage of [localStorage,sessionStorage])for(const key of Object.keys(storage))if(key.startsWith('farol4'))storage.removeItem(key);
    if('caches' in window)for(const key of await caches.keys())if(/^farol4(?:[-:/]|$)/.test(key))await caches.delete(key);
    const url=new URL(location.href);url.hash='';url.search='?v=20260909-7&reset='+Date.now();location.replace(url.href);
  }catch(e){resettingReception=false;$('resetAll').disabled=false;notice('Não foi possível concluir a limpeza: '+e.message);}
};

async function openStore(){

  return new Promise(resolve=>{

    const request=indexedDB.open('farol4',2);request.onupgradeneeded=()=>{for(const name of ['sessions','parts'])if(!request.result.objectStoreNames.contains(name))request.result.createObjectStore(name);};request.onblocked=()=>notice('Feche outras abas do Farol 4 para atualizar o armazenamento.');

    request.onerror=()=>resolve(null);request.onsuccess=()=>{request.result.onversionchange=()=>request.result.close();resolve(request.result);};

  });

}

async function saveSnapshot(value){

  if(!db)return;

  return new Promise(resolve=>{const tx=db.transaction(['sessions','parts'],'readwrite');const store=tx.objectStore('sessions');if(value)store.put(value,'current');else{store.delete('current');tx.objectStore('parts').clear();}tx.oncomplete=()=>resolve();tx.onerror=()=>{notice('Não foi possível salvar o progresso neste navegador.');resolve();};});

}

async function persist(){if(dirty&&storageReady&&receiver){const r=receiver;dirty=false;updateTransferSummary();try{if(r.flush)await r.flush(receiveClock.snapshot());else await saveSnapshot({...r.snapshot(),timing:receiveClock.snapshot()});}catch(e){if(receiver===r){dirty=true;setPaused(true);notice('Não foi possível salvar os blocos. Libere espaço e tente continuar: '+e.message);}}}}

async function restore(){

  try{

    db=await openStore();storageReady=true;if(!db)return;

    const saved=await new Promise(resolve=>{const q=db.transaction('sessions').objectStore('sessions').get('current');q.onsuccess=()=>resolve(q.result);q.onerror=()=>resolve(null);});

    if(saved&&!storageTouched&&!receiver){receiver=saved.storage==='parts-v1'?new PartReceiver(saved.meta,db,saved):Receiver.restore(saved);clockReceiver=receiver;receiveClock=new TransferClock(saved.timing);if(!saved.timing&&receiver.count>0)receiveClock.partial=true;updateReceiver();notice('Recepção anterior restaurada. Use o mesmo arquivo e tamanho de bloco no transmissor.');if(receiver.count===receiver.meta.total)verifyReceiver();}

  }catch{storageReady=true;notice('Progresso local indisponível; mantenha esta página aberta.');}

}

setInterval(()=>{if(receiver&&receiveClock.startedAt&&!receiveClock.completedAt)dirty=true;persist();rememberRoom();},2500);document.addEventListener('visibilitychange',()=>{updateTransferSummary();if(document.hidden){dirty=!!receiver;persist();rememberRoom();}});window.addEventListener('pagehide',()=>{persist();rememberRoom();});



const connection=new ReturnChannel(onControl,onConnectionState,(...args)=>window.supabase.createClient(...args));

let config={url:'',key:''},siteConfig=null,connecting=false,feedbackBusy=false;

let lastReadySent=0,lastFeedbackAt=0;

function announceReady(){

  const id=pairTarget||receiver?.meta.id;

  if(mode!=='receive'||!stream||!connection.ready||!id||receiver?.verified||pauseState.value.paused||Date.now()-lastReadySent<1500)return;

  lastReadySent=Date.now();connection.send({type:'ready',role:'receive',file:id});

}

function publicConfig(){

  const url=$('supabaseUrl').value.trim().replace(/\/$/,''),key=$('supabaseKey').value.trim();

  if(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url))throw Error('Informe a URL HTTPS do projeto Supabase.');

  if(!key.startsWith('sb_publishable_')){

    try{const claims=JSON.parse(atob(key.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')));if(claims.role!=='anon')throw Error();}

    catch{throw Error('Use somente chave publishable ou anon, nunca secret/service_role.');}

  }

  return {url,key};

}

function updateLinkStatus(){

  const live=connection.ready&&peerLastSeen&&Date.now()-peerLastSeen<12000;

  const errors=['CHANNEL_ERROR','TIMED_OUT','CLOSED','ERROR'];

  $('serviceStatus').textContent=connection.ready?'Supabase · conectado':connectionState==='CONNECTING'?'Supabase · conectando…':errors.includes(connectionState)?'Supabase · conexão interrompida':'Supabase · não conectado';

  $('roomLabel').textContent='Sala: '+(connection.roomId||'—');

  $('peerStatus').textContent=sameRole?'Os dois aparelhos estão no mesmo modo. Troque um deles.':live?(mode==='send'?'Receptor confirmado nesta sala':'Transmissor confirmado nesta sala'):connection.ready?(peerLastSeen?'Outro aparelho sem resposta recente':'Aguardando o outro aparelho nesta sala'):connection.roomId?'Reconecte para confirmar o outro aparelho.':mode==='send'?'Escolha um arquivo para criar a sala.':'Ligue a câmera e leia o QR de conexão.';

  $('linkStatus').dataset.state=live?'paired':connection.ready?'waiting':errors.includes(connectionState)?'error':'offline';

  $('retryConnection').disabled=connecting||connectionState==='CONNECTING';
  $('retryConnection').textContent=connectionState==='CONNECTING'?'Conectando…':connection.roomId?'Reconectar ao Supabase':'Conectar ao Supabase';

  updateDiagnostics();

}

function showConnectionError(state,error){
  let detail=typeof error==='string'?error:error?.message||error?.reason||'';
  for(const secret of [$('supabaseKey').value,$('pairCode').value])if(secret)detail=detail.split(secret).join('[oculto]');
  detail=detail.replace(/https?:\/\/\S+|wss?:\/\/\S+/g,'[endereço omitido]').slice(0,350);
  const reason=navigator.onLine===false?'O navegador está sem internet.':state==='TIMED_OUT'?'O Supabase não respondeu dentro do prazo.':state==='CLOSED'?'O canal de conexão foi fechado.':'Não foi possível abrir o canal do Supabase.';
  const help=detail?'Detalhe recebido: '+detail:'O navegador não informou a causa exata. Pode ser bloqueio de rede/WebSocket, VPN, configuração ou indisponibilidade do serviço.';
  $('connectionAlert').textContent=reason+' '+help+' Confira a internet, tente outra rede e toque em Reconectar ao Supabase. Código: '+state;
  $('connectionAlert').hidden=false;notice('Falha na conexão com o Supabase. Veja o alerta acima e tente reconectar.');
}
function onConnectionState(state,error){

  if(['CHANNEL_ERROR','TIMED_OUT','CLOSED','ERROR'].includes(state))showConnectionError(state,error);
  if(state==='SUBSCRIBED'){$('connectionAlert').hidden=true;notice('Conectado ao Supabase. '+(transferId()?'Aguardando confirmação do outro aparelho.':'Agora escolha o arquivo ou leia o QR de conexão.'));}
  connectionState=state;if(state!=='SUBSCRIBED'){peerLastSeen=0;sameRole=false;pauseConfirmed=false;}updateLinkStatus();updatePauseUI();

  const labels={SUBSCRIBED:'Conexão pronta · aguardando o outro aparelho',CHANNEL_ERROR:'Falha na conexão · confira a configuração e tente novamente',TIMED_OUT:'Tempo esgotado · tentando reconectar',CLOSED:'Desconectado · transmissão óptica continua disponível'};

  $('connectionStatus').textContent=labels[state]||state;

  $('showPair').disabled=!connection.ready||!sender;

  if(state==='SUBSCRIBED'){

    pauseConfirmed=false;sendPauseState();connection.send({type:'hello',role:mode,file:transferId()});feedback();announceReady();

    if(pairDisplayPending&&mode==='send'&&sender&&!timer)showPair();

    pairDisplayPending=false;

  }

}

function onControl(m){

  if(!['send','receive'].includes(m.role))return;

  if(m.role===mode){sameRole=true;updateLinkStatus();return;}

  sameRole=false;

  if(m.type==='reset'){
    // Either side may not know the file yet (paired by code alone); the room secret already authenticates the peer.
    if(m.file!=null&&transferId()&&m.file!==transferId())return;
    if(mode==='send'&&sender&&m.role==='receive'&&(!feedbackPeer||feedbackPeer===m.from))onReceiverReset();
    else if(mode==='receive'&&m.role==='send'){peerLastSeen=0;updateLinkStatus();$('connectionStatus').textContent='Transmissor saiu da sala';notice('O transmissor recomeçou do zero. Os blocos já recebidos continuam salvos aqui. Leia o novo QR de conexão dele para continuar.');}
    return;
  }

  if(m.type==='pause_state'||m.type==='pause_ack'){

    if(m.file!==transferId())return;

    if(m.type==='pause_ack'){if(pauseState.matches(m)){pauseConfirmed=true;updatePauseUI();}return;}

    if(pauseState.accept(m)){pauseConfirmed=true;applyPause();rememberRoom();}

    if(pauseState.matches(m))connection.send({type:'pause_ack',role:mode,file:transferId(),...pauseState.value});

    else sendPauseState();

    return;

  }

  if(m.type==='hello'||m.type==='hello_ack'){

    // A reload gives the receiver a fresh transport identity; the same room/file

    // handshake authorizes its subsequent missing-block requests.

    if(mode==='send'&&sender&&m.file===sender.meta.id)feedbackPeer=m.from;

    peerLastSeen=Date.now();updateLinkStatus();$('connectionStatus').textContent='Outro aparelho conectado';

    if(m.type==='hello')connection.send({type:'hello_ack',role:mode,file:transferId()});

    sendPauseState();feedback();announceReady();return;

  }

  if(m.type==='speed'){
    if(mode==='receive'&&m.role==='send'&&m.file===transferId()&&Number.isInteger(m.fps)&&m.fps>=FPS_MIN&&m.fps<=FPS_MAX&&['wait','up','down','keep','frame','auto'].includes(m.action)&&typeof m.text==='string'&&m.text.length<=200){peerSpeed={fps:m.fps,action:m.action,text:m.text,at:Date.now()};updateSpeedControl();}
    return;
  }
  if(mode!=='send'||!sender||m.role!=='receive'||m.file!==sender.meta.id)return;

  if(feedbackPeer&&feedbackPeer!==m.from)return;

  if(m.type==='ready'){

    if(Number.isInteger(m.count)&&m.count>=0&&m.count<=sender.meta.total&&Array.isArray(m.indices)&&m.indices.length<=sender.meta.total-m.count)sender.request(m.indices,true);

    peerLastSeen=Date.now();updateLinkStatus();$('connectionStatus').textContent='Câmera do receptor pronta · QR reconhecido';

    if(autoArmed&&$('autoStart').checked&&!timer&&!pauseState.value.paused){autoArmed=false;feedbackPeer=m.from;setPaused(false);notice('Receptor reconheceu o QR. Transmissão iniciada automaticamente.');}

    return;

  }

  if(m.type==='speed_request'){
    if(m.delta===1||m.delta===-1){const fps=clampFps(currentFps()+m.delta);if(!setFps(fps,`Receptor pediu ${m.delta>0?'mais':'menos'} velocidade: ${fps} quadros/s.`))sendSpeedState();}
    return;
  }
  if(!Number.isInteger(m.count)||m.count<0||m.count>sender.meta.total)return;

  if(m.type==='missing'){

    if(!Array.isArray(m.indices)||m.indices.length>sender.meta.total-m.count||!sender.request(m.indices,true))return;

    if(timer&&m.cameraActive===true&&m.paused===false){
      const action=recoveryAction({age:m.progressAgeMs,fps:Number($('fps').value),sinceAdjustment:performance.now()-lastSpeedAdjustment});
      if(action.pause){setPaused(true,'stall');notice('Pausa automática: receptor sem blocos novos há 25 segundos. Ele pedirá os blocos faltantes e tentará continuar em 5 segundos.');}
      else if(action.fps)setFps(action.fps,`Leitura sem progresso: velocidade reduzida para ${action.fps} quadros/s. Reenviando os blocos solicitados.`);
    }
    // Automatic speed: the receiver's own measurements decide whether to go up or down.
    if(timer&&$('autoSpeed').checked&&m.cameraActive===true&&m.paused===false&&typeof m.device==='string'&&m.device.length<=64){
      if(!speedCtl||speedCtl.device!==m.device)speedCtl={device:m.device,state:newControlState(currentFps())};
      const clock=performance.now(),before=currentFps();
      const full=!sender.remotePlan||sender.repairs.length>=3*before;
      const r=decideSpeed(speedCtl.state,{fresh:Number(m.fresh)||0,stalled:!!m.stalled,active:full,fps:before,shown:screenFrames.perSecond(clock)},clock);
      speedCtl.state=r.state;
      if(r.fps!==before)setFps(r.fps,{up:`Testando mais velocidade: ${r.fps} quadros/s.`,down:`O receptor perde muitos QR: testando ${r.fps} quadros/s.`,back:`${before} quadros/s não trouxe mais blocos: voltando para ${r.fps} quadros/s.`}[r.reason]||`Velocidade: ${r.fps} quadros/s.`);
      else if(r.reason==='screen')notice(`A tela só consegue mostrar ${Math.round(screenFrames.perSecond(clock))} quadros/s: a velocidade não sobe além disso.`);
    }
    feedbackPeer=m.from;peerLastSeen=Date.now();updateLinkStatus();$('nextBlock').textContent=sender.repairs.length?sender.repairs[0]+1:'Aguardando verificação';$('connectionStatus').textContent=m.stalled?'Receptor sem blocos novos · fila de recuperação atualizada':'Receptor conectado · recuperação automática ativa';

    {const clock=performance.now(),measure=v=>Number.isFinite(v)&&v>=0&&v<=1000?v:0;
      lastAdvice=speedAdvice({fps:currentFps(),frames:screenFrames.perSecond(clock),codes:screenCodes.perSecond(clock),scans:measure(m.scans),fresh:measure(m.fresh),sinceAdjustment:clock-lastSpeedAdjustment,active:!!timer&&m.cameraActive===true&&m.paused===false&&!m.stalled});
      lastAdviceAt=Date.now();updateSpeedControl();sendSpeedState();}
    sendConfirmed=m.count;sendStalled=!!m.stalled;updateSendProgress();$('peerProgress').textContent=`Receptor já tem ${m.count} de ${sender.meta.total} blocos. Faltam ${sender.meta.total-m.count}. ${sender.repairs.length?"Próximo solicitado: "+(sender.repairs[0]+1):"Aguardando verificação"}.`;

  }else if(m.type==='done'&&m.count===sender.meta.total&&m.hash===sender.meta.hash){

    feedbackPeer=m.from;peerLastSeen=Date.now();stop();transmissionDone=true;updatePauseUI();sendConfirmed=sender.meta.total;sendStalled=false;updateSendProgress();$('peerProgress').textContent='Receptor confirmou arquivo completo e SHA-256 correto.';notice('Transferência concluída. Transmissão parada automaticamente.');

  }

}

async function feedback(){

  if(feedbackBusy||!connection.ready||mode!=='receive'||!receiver)return;

  feedbackBusy=true;lastFeedbackAt=Date.now();
  const r=receiver,stalled=needsRecovery({active:!!stream,paused:pauseState.value.paused,complete:r.verified,lastDecoded,progressSince:lastProgressAt||cameraStartedAt,now:performance.now()});
  try{
    const sent=await connection.send(r.verified?{type:'done',role:mode,file:r.meta.id,count:r.count,hash:r.meta.hash}:{type:'missing',device:deviceId(),role:mode,file:r.meta.id,count:r.count,indices:r.missing(),stalled,cameraActive:!!stream,paused:pauseState.value.paused,scans:Math.round(scanRate.perSecond(performance.now())*10)/10,fresh:Math.round(freshRate.perSecond(performance.now())*10)/10,progressAgeMs:Math.max(0,Math.round(performance.now()-(lastProgressAt||cameraStartedAt)))});
    if(stalled&&receiver===r)$('connectionStatus').textContent=sent?'Sem blocos novos · pedido de recuperação reenviado':'Retorno falhou · tentando novamente';
    return sent;
  }catch{$('connectionStatus').textContent='Retorno falhou · tentando novamente';}finally{feedbackBusy=false;}

}

setInterval(()=>{feedback();announceReady();
  if(peerLastSeen&&Date.now()-peerLastSeen>12000){
    if(mode==='send'&&timer&&feedbackPeer){setPaused(true);notice('Contato com o receptor perdido. Envio pausado por segurança.');}
    $('connectionStatus').textContent='Sem confirmação recente · aguardando reconexão';
  }
},3000);

setInterval(()=>{updateLinkStatus();updatePauseUI();if(connection.ready){sendPauseState();connection.send({type:'hello',role:mode,file:transferId()});}},3000);

setInterval(()=>{
  updateDiagnostics();
  if(mode==='receive'&&stream&&receiver&&!receiver.verified&&!pauseState.value.paused&&performance.now()-(lastProgressAt||cameraStartedAt)>=25000){
    setPaused(true,'stall');notice('Pausa automática: 25 segundos sem blocos novos. Tentaremos continuar em 5 segundos com os blocos faltantes. Mantenha a câmera apontada para o QR.');
  }
  if(!transferId()||opticalBlocked||resettingReception)return;
  retryReception();
  if(connection.ready){if(mode==='receive'&&stream&&receiver&&!receiver.verified&&!pauseState.value.paused&&Date.now()-lastFeedbackAt>=3000)feedback();}
  else if(!connecting&&['CHANNEL_ERROR','TIMED_OUT','CLOSED','ERROR'].includes(connectionState)&&Date.now()-lastPairAttempt>=8000&&/^[a-f0-9]{64}$/i.test($('pairCode').value.trim())){lastPairAttempt=Date.now();connect(false);}
},1000);

window.addEventListener('online',updateDiagnostics);

window.addEventListener('offline',updateDiagnostics);

async function connect(create){

  if(connecting)return;connecting=true;

  opticalBlocked=false;

  try{

    if(navigator.onLine===false)throw Error('Sem internet neste aparelho.');
    if(!window.supabase?.createClient)throw Error('A biblioteca do Supabase não carregou. Recarregue a página.');
    config=publicConfig();const code=create?newPairCode():$('pairCode').value.trim().toLowerCase();

    sessionEnabled=true;

    $('pairCode').value=code;feedbackPeer=null;peerLastSeen=0;lastReadySent=0;pairDisplayPending=mode==='send';

    $('connectionStatus').textContent='Conectando…';await connection.connect(config.url,config.key,code);

    try{storeConfig(localStorage,config,siteConfig);}catch{}

    $('copyPair').disabled=false;$('disconnect').disabled=false;

    rememberRoom();

  }catch(e){connectionState='ERROR';showConnectionError('ERROR',e);$('connectionStatus').textContent=e.message;$('configuration').open=true;$('connectionDetails').open=true;notice('Não foi possível conectar: '+e.message);}finally{connecting=false;updateLinkStatus();}

}

$('createPair').onclick=()=>connect(true);$('joinPair').onclick=()=>connect(false);

const forgetButton=document.createElement('button');forgetButton.id='forgetRoom';forgetButton.className='textButton danger';forgetButton.textContent='Esquecer sala salva neste navegador';$('copyPair').after(forgetButton);

forgetButton.onclick=async()=>{

  if(!confirm('Esquecer esta sala? Os blocos recebidos continuam salvos; um novo QR será necessário para reconectar.'))return;

  if(transferId())setPaused(true);forgetRoom();stop();await connection.close();onConnectionState('CLOSED');$('pairCode').value='';lastPairCode='';opticalBlocked=true;

  $('copyPair').disabled=true;$('disconnect').disabled=true;$('showPair').disabled=true;

  notice('Sala esquecida neste navegador. Os blocos recebidos foram preservados.');

};

$('retryConnection').onclick=async()=>{await initialization;await connect(!$('pairCode').value.trim());};

$('disconnect').onclick=async()=>{opticalBlocked=true;autoArmed=false;pairDisplayPending=false;await connection.close();connectionState='CLOSED';peerLastSeen=0;updateLinkStatus();$('disconnect').disabled=true;$('copyPair').disabled=true;$('showPair').disabled=true;$('connectionStatus').textContent='Modo óptico · sem conexão de retorno';feedbackPeer=null;};

$('copyPair').onclick=async()=>{

  const url=new URL(location.href);url.hash=new URLSearchParams({...config,code:$('pairCode').value,mode:mode==='send'?'receive':'send'}).toString();

  try{await navigator.clipboard.writeText(url.href);notice('Convite copiado. Abra no outro aparelho e clique em Entrar na conexão.');}catch{notice('Não foi possível copiar. Copie o código de conexão manualmente.');}

};

async function initialize(){

  let savedRole;try{savedRole=sessionStorage.getItem('farol4-role');}catch{}

  if(['send','receive'].includes(savedRole))setMode(savedRole);

  else if(matchMedia('(max-width: 720px), (pointer: coarse)').matches||/Mobi|Android|iPhone|iPad/i.test(navigator.userAgent))setMode('receive');

  // The site config wins over a saved copy of a retired project; only a custom project stays saved.
  for(const cache of ['no-cache','force-cache'])if(!siteConfig)try{const res=await fetch('./config.json',{cache,signal:AbortSignal.timeout(10000)});if(res.ok)siteConfig=await res.json();}catch{}
  let savedConfig=null;try{savedConfig=loadConfig(localStorage,siteConfig);}catch{}
  config=savedConfig||siteConfig||config;


  const fragment=new URLSearchParams(location.hash.slice(1));

  // Opened from the pairing QR: take the room from the link and remove the secret from the address bar.
  const linked=pairFromLink(location.href);
  if(linked){setMode('receive');history.replaceState(null,'',location.pathname+location.search);}

  if(fragment.has('code')){

    const invited=fragment.get('url');if(invited&&!isRetired(invited))config={url:invited,key:fragment.get('key')||config.key};$('pairCode').value=fragment.get('code');

    setMode(fragment.get('mode')==='send'?'send':'receive');history.replaceState(null,'',location.pathname+location.search);

    notice('Convite recebido. Clique em Entrar na conexão para parear os aparelhos.');

  }

  $('supabaseUrl').value=config.url||'';$('supabaseKey').value=config.key||'';

    if(!config.url){$('configuration').open=true;$('connectionDetails').open=true;}

  await restore();

  if(linked)setTimeout(()=>openLinkedPair(linked),0);

  if(!fragment.has('code')&&!linked){

    try{restoredRoom=readSession(localStorage,mode);}catch{}

    if(restoredRoom&&restoredRoom.url===config.url&&(!receiver||mode==='send'||receiver.meta.id===restoredRoom.file)){

      $('pairCode').value=restoredRoom.code;pauseState.accept(restoredRoom.pause);

      if(mode==='send'){

        $('blockSize').value=String(restoredRoom.bs);if(restoredRoom.bs>600)$('binaryFormat').checked=true;

        notice(`Sala salva. Selecione novamente ${restoredRoom.name||'o mesmo arquivo'} para continuar pelos blocos faltantes.`);

      }else{

        pairTarget=restoredRoom.file;lastPairCode=restoredRoom.code;await connect(false);

        notice(receiver?`Retomada: ${receiver.count} de ${receiver.meta.total} blocos salvos; faltam ${receiver.meta.total-receiver.count}. Ligue a câmera para continuar.`:'Sala restaurada. Ligue a câmera para continuar.');

      }

      updatePauseUI();

    }else restoredRoom=null;

  }

}

const initialization=initialize();
// Joins the room from the pairing link, then asks for the camera so the transfer can start.
async function openLinkedPair(packet){
  try{
    await receivePacket(packet);
    if(mode!=='receive'||readPair(packet).url!==config.url||receiver&&receiver.meta.id!==readPair(packet).file)return;
    // Wait for the room first, so the connection messages do not replace the camera notice.
    for(let i=0;i<40&&!connection.ready;i++)await new Promise(resolve=>setTimeout(resolve,250));
    if(!stream)await $('camera').onclick();
    if(!stream)notice('Conexão aberta pelo QR. Toque em “Ligar câmera e escanear” para começar a receber.');
  }catch(e){notice('Não foi possível abrir a conexão pelo link: '+e.message);}
}


$('switchCamera').onclick=async()=>{
 if(cameraStarting)return;
 const wasActive=!!stream,wasPaused=pauseState.value.paused;
 cameraFacing=cameraFacing==='environment'?'user':'environment';
 $('switchCamera').textContent=cameraFacing==='user'?'Usar câmera traseira':'Usar câmera frontal';
 if(wasActive){if(transferId())setPaused(true);stopCamera();await $('camera').onclick();if(stream&&!wasPaused&&transferId())setPaused(false);}
 else notice(cameraFacing==='user'?'Câmera frontal selecionada. Ligue a câmera para começar.':'Câmera traseira selecionada. Ligue a câmera para começar.');
};
const senderSidebar=document.createElement('aside');senderSidebar.className='senderSidebar';senderSidebar.setAttribute('aria-label','Controles e progresso do envio');
const sidebarParts=['.linkStatus','.flowLine','.sendProgress','.sendControls','.fileSummary','.connection','footer'].map(selector=>{const element=document.querySelector(selector),anchor=document.createComment('sidebar-position');element.before(anchor);return {element,anchor};});
function arrangeSenderSidebar(){
 const wide=mode==='send'&&matchMedia('(min-width:951px)').matches;
 if(wide){document.querySelector('.wrap').append(senderSidebar);for(const {element} of sidebarParts)senderSidebar.append(element);}
 else{for(const {element,anchor} of sidebarParts)anchor.after(element);senderSidebar.remove();}
}
$('sendMode').addEventListener('click',arrangeSenderSidebar);$('receiveMode').addEventListener('click',arrangeSenderSidebar);window.addEventListener('resize',arrangeSenderSidebar);initialization.then(arrangeSenderSidebar);arrangeSenderSidebar();

let printsController=null,printsDownloadUrl=null;
$('printsDedupe').onchange=()=>{$('printsSensitivity').disabled=!$('printsDedupe').checked;};
$('cancelPrints').onclick=()=>printsController?.abort();
$('generatePrints').onclick=async()=>{
  if(printsController)return;
  const source=$('printsVideo').files[0];
  if(!source){$('printsStatus').textContent='Escolha o vídeo de origem.';return;}
  const controller=new AbortController();printsController=controller;
  if(sender)setPaused(true);
  for(const id of ['generatePrints','extractAudio','previewPrints','file','newSend','blockSize'])$(id).disabled=true;
  $('cancelPrints').hidden=false;
  try{
    const result=await videoPrints(source,{interval:Number($('printsInterval').value)*Number($('printsUnit').value),png:$('printsFormat').value==='png',compact:$('printsCompact').value==='compact',maxDimension:Number($('printsDimension').value),quality:Number($('printsQuality').value),deduplicate:$('printsDedupe').checked,sensitivity:$('printsSensitivity').value,signal:controller.signal,onProgress:text=>{$('printsStatus').textContent=text;}});
    if(printsDownloadUrl)URL.revokeObjectURL(printsDownloadUrl);
    printsDownloadUrl=URL.createObjectURL(result.zip);
    $('downloadPrints').href=printsDownloadUrl;$('downloadPrints').download=result.zip.name;$('downloadPrints').hidden=false;
    file=result.zip;
    try{const transfer=new DataTransfer();transfer.items.add(file);$('file').files=transfer.files;}catch{$('file').value='';}
    $('printsStatus').textContent=`${result.count} prints · ${result.analyzed} analisadas · ${result.discarded} descartadas · economia nas imagens: ${result.originalBytes?Math.round((1-result.imageBytes/result.originalBytes)*100):0}% · ZIP de ${(file.size/1e6).toFixed(1)} MB selecionado para transmitir. Você também pode baixar uma cópia.`;
    await prepare();
  }catch(e){$('printsStatus').textContent=e.name==='AbortError'?'Geração cancelada.':e.message;}
  finally{printsController=null;$('cancelPrints').hidden=true;for(const id of ['generatePrints','extractAudio','previewPrints','file','newSend','blockSize'])$(id).disabled=false;}
};
window.addEventListener('pagehide',()=>{printsController?.abort();if(printsDownloadUrl)URL.revokeObjectURL(printsDownloadUrl);});

$('extractAudio').onclick=async()=>{
  if(printsController)return;
  const source=$('printsVideo').files[0];
  if(!source){$('printsStatus').textContent='Escolha o vídeo de origem.';return;}
  const controller=new AbortController();printsController=controller;if(sender)setPaused(true);
  for(const id of ['generatePrints','extractAudio','previewPrints','file','newSend','blockSize'])$(id).disabled=true;
  $('cancelPrints').hidden=false;$('printsStatus').textContent='Preparando extração de áudio…';
  try{
    const zip=await videoAudio(source,{signal:controller.signal,onProgress:text=>{$('printsStatus').textContent=text;}});
    if(printsDownloadUrl)URL.revokeObjectURL(printsDownloadUrl);printsDownloadUrl=URL.createObjectURL(zip);
    $('downloadPrints').href=printsDownloadUrl;$('downloadPrints').download=zip.name;$('downloadPrints').hidden=false;
    file=zip;try{const transfer=new DataTransfer();transfer.items.add(file);$('file').files=transfer.files;}catch{$('file').value='';}
    $('printsStatus').textContent=`Áudio em ZIP · ${(zip.size/1e6).toFixed(1)} MB · selecionado para transmitir. Baixe uma cópia para conferir o som.`;
    await prepare();
  }catch(e){$('printsStatus').textContent=e.name==='AbortError'?'Extração cancelada.':e.message;}
  finally{printsController=null;$('cancelPrints').hidden=true;for(const id of ['generatePrints','extractAudio','previewPrints','file','newSend','blockSize'])$(id).disabled=false;}
};

let previewUrls=[];
function clearPrintsPreview(){for(const url of previewUrls)URL.revokeObjectURL(url);previewUrls=[];$('printsPreview').hidden=true;}
for(const id of ['printsVideo','printsFormat','printsCompact','printsDimension','printsQuality','printsInterval','printsUnit'])$(id).addEventListener('change',clearPrintsPreview);
$('previewPrints').onclick=async()=>{
 if(printsController)return;
 const source=$('printsVideo').files[0];if(!source){$('printsStatus').textContent='Escolha o vídeo de origem.';return;}
 const controller=new AbortController();printsController=controller;$('cancelPrints').hidden=false;
 for(const id of ['generatePrints','extractAudio','previewPrints'])$(id).disabled=true;
 clearPrintsPreview();$('printsStatus').textContent='Preparando prévia…';
 try{
  const result=await videoPrints(source,{previewOnly:true,interval:Number($('printsInterval').value)*Number($('printsUnit').value),png:$('printsFormat').value==='png',compact:$('printsCompact').value==='compact',maxDimension:Number($('printsDimension').value),quality:Number($('printsQuality').value),signal:controller.signal});
  previewUrls=[URL.createObjectURL(result.original),URL.createObjectURL(result.optimized)];
  $('previewBefore').src=previewUrls[0];$('previewAfter').src=previewUrls[1];
  $('previewSize').textContent=`Antes: ${(result.original.size/1024).toFixed(1)} KB (${result.originalWidth}×${result.originalHeight}). Depois: ${(result.optimized.size/1024).toFixed(1)} KB (${result.width}×${result.height}). Economia: ${Math.round((1-result.optimized.size/result.original.size)*100)}%. Estimativa para ${result.captures} capturas: ${(result.estimatedBytes/1e6).toFixed(1)} MB, baseada apenas no primeiro print e sem descontar semelhantes.`;
  $('printsPreview').hidden=false;$('printsStatus').textContent='Prévia pronta. Confira a qualidade antes de gerar o ZIP.';
 }catch(e){$('printsStatus').textContent=e.name==='AbortError'?'Prévia cancelada.':e.message;}
 finally{printsController=null;$('cancelPrints').hidden=true;for(const id of ['generatePrints','extractAudio','previewPrints'])$(id).disabled=false;}
};
window.addEventListener('pagehide',clearPrintsPreview);

$('openAudioTools').onclick=()=>{$('videoPrintsPanel').open=true;$('printsVideo').scrollIntoView({block:'center'});$('printsVideo').focus();};
