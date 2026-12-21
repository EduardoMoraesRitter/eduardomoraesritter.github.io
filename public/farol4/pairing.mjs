import {b64,unb64} from './protocol.mjs?v=20261221-2';
export function pairPacket({url,key,code,file}){
  return 'F4|P|'+b64(new TextEncoder().encode(JSON.stringify({url,key,code,file})));
}
export function readPair(packet){
  if(typeof packet!=='string'||!packet.startsWith('F4|P|')||packet.length>3000)return null;
  try{
    const p=JSON.parse(new TextDecoder().decode(unb64(packet.slice(5))));
    if(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(p.url)||(p.key!==undefined&&(typeof p.key!=='string'||p.key.length>1000))||
      !/^[a-f0-9]{64}$/.test(p.code)||!/^[a-f0-9]{64}:(256|400|600|880|1156)$/.test(p.file))return null;
    return p;
  }catch{return null;}
}
// The pairing QR as a link: a phone camera opens the site, and the room secret stays after the '#',
// which browsers never send to the server. The page removes it from the address bar on load.
export function pairLink(base,pair){
  const data=pairPacket(pair).slice(5).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  return `${base}#p=${data}`;
}
// Turns a pairing link back into the F4|P| packet, or null when it is not a valid one.
export function pairFromLink(text){
  if(typeof text!=='string'||text.length>3200)return null;
  const m=/^https?:\/\/[^\s#]{1,300}#p=([A-Za-z0-9_-]{20,2800})$/.exec(text);
  if(!m)return null;
  const b=m[1].replace(/-/g,'+').replace(/_/g,'/');
  const packet='F4|P|'+b+'='.repeat((4-b.length%4)%4);
  return readPair(packet)?packet:null;
}
