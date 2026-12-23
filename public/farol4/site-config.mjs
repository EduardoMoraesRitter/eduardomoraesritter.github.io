// Which Supabase project to use: the site's config.json, or a custom one typed by the user.
const KEY='farol4-config';
// Projects this site used before. A copy saved in the browser must never override config.json.
const RETIRED=new Set(['https://jabjrarpaukcmouhqqrz.supabase.co']);
export function isRetired(url){return RETIRED.has(String(url).trim().replace(/\/$/,''));}
export function loadConfig(storage,site){
  let saved=null;try{saved=JSON.parse(storage.getItem(KEY)||'null');}catch{}
  if(!saved||typeof saved.url!=='string'||typeof saved.key!=='string'||isRetired(saved.url)||saved.url===site?.url){
    storage.removeItem(KEY);return null;
  }
  return {url:saved.url,key:saved.key};
}
export function storeConfig(storage,config,site){
  if(config.url===site?.url)storage.removeItem(KEY);
  else storage.setItem(KEY,JSON.stringify(config));
}
