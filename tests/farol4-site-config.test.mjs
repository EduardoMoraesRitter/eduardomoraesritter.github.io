import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {isRetired,loadConfig,storeConfig} from '../public/farol4/site-config.mjs';

const OLD={url:'https://jabjrarpaukcmouhqqrz.supabase.co',key:'old'};
const site={url:'https://currentproject.supabase.co',key:'current'};
const custom={url:'https://customproject.supabase.co',key:'custom'};
function memory(value){const m=new Map(value===undefined?[]:[['farol4-config',value]]);
  return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};}

test('a saved copy of the retired project is dropped, so config.json wins',()=>{
  for(const current of [site,null]){const s=memory(JSON.stringify(OLD));assert.equal(loadConfig(s,current),null);assert.equal(s.getItem('farol4-config'),null);}
});
test('a custom project stays saved; the site project never does',()=>{
  const s=memory();storeConfig(s,custom,site);assert.deepEqual(loadConfig(s,site),custom);
  storeConfig(s,site,site);assert.equal(s.getItem('farol4-config'),null);
  assert.equal(loadConfig(memory(JSON.stringify(site)),site),null);
});
test('invalid saved values are ignored',()=>{
  for(const bad of ['{','null','{}','{"url":1,"key":"a"}'])assert.equal(loadConfig(memory(bad),site),null);
});
test('config.json does not point to a retired project',async()=>{
  const config=JSON.parse(await readFile(new URL('../public/farol4/config.json',import.meta.url),'utf8'));
  assert.equal(isRetired(config.url),false);assert.equal(isRetired(OLD.url+'/'),true);
});
