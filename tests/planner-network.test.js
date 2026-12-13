import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {webcrypto} from 'node:crypto';
import {loadFuturePlanner,remapPlannerStation} from '../dist/planner-network.js';
import {futureJourneySVG} from '../dist/future-planner-map.js';
import {vectorPositions,vectorGeometry} from '../dist/experimental/presentation.js';
import {stations,solve} from '../dist/network.js';
const bytes=fs.readFileSync(new URL('../dist/experimental/packs/future-2050.json',import.meta.url));
const manifest=JSON.parse(fs.readFileSync(new URL('../dist/experimental/manifest.json',import.meta.url)));
const fetcher=async url=>new Response(String(url).includes('manifest.json')?JSON.stringify(manifest):bytes);
const load=options=>loadFuturePlanner({fetcher,cacheStorage:null,cryptoProvider:webcrypto,...options});
test('future planner searches and solves all objectives through a future waypoint without altering active data',async()=>{
 const before=JSON.stringify(stations),official=solve('woodlandssouth','esplanade');const network=await load();
 assert.equal(network.search('Peng Kang')[0].id,'xp:pengkanghill');
 assert.ok(network.lineLabels('xp:pengkanghill').includes('JRL'));
 for(const objective of ['stops','transfers','time']){
  const r=network.solve('xp:woodlandssouth','xp:pengkanghill',objective,'xp:jurongeast');
  assert.ok(r.path.includes('xp:jurongeast'));assert.equal(r.path.at(-1),'xp:pengkanghill');
  assert.ok(r.services.includes('JRL'));assert.ok(r.time>0);
  assert.match(network.renderRoute(r),/Peng Kang Hill/);assert.match(network.renderRoute(r),/Unofficial scenario/);
 }
 assert.equal(JSON.stringify(stations),before);assert.deepEqual(solve('woodlandssouth','esplanade'),official);assert.equal(stations.pengkanghill,undefined);
});
test('switching planner graphs preserves shared stations and clears future-only waypoints',async()=>{
 const network=await load();
 assert.equal(remapPlannerStation('woodlandssouth',network.stations),'xp:woodlandssouth');
 assert.equal(remapPlannerStation('xp:woodlandssouth',stations),'woodlandssouth');
 assert.equal(remapPlannerStation('xp:pengkanghill',stations,'esplanade'),'esplanade');
 assert.equal(remapPlannerStation('xp:pengkanghill',stations),null);
 assert.equal(remapPlannerStation(null,stations),null);
});
test('future planner rejects corrupt packs and invalid manifests',async()=>{
 await assert.rejects(load({fetcher:async url=>new Response(String(url).includes('manifest.json')?JSON.stringify(manifest):'{}')}),/integrity/);
 await assert.rejects(load({fetcher:async()=>new Response(JSON.stringify({...manifest,path:'https://example.com/pack'}))}),/Invalid future/);
});
test('cached future planner works offline and rejects a corrupt cached pack',async()=>{
 const saved=new Map(),cache={match:async url=>saved.get(String(url))?.clone(),put:async(url,r)=>saved.set(String(url),r.clone()),add:async()=>{}},cacheStorage={open:async()=>cache};
 await load({cacheStorage});
 const offline=async()=>{throw Error('offline');};
 const network=await load({cacheStorage,fetcher:offline});assert.ok(network.stations['xp:pengkanghill']);
 for(const key of saved.keys())if(key.includes('packs/'))saved.set(key,new Response('{}'));
 await assert.rejects(load({cacheStorage,fetcher:offline}),/integrity/);
});
test('future planner map colors only selected service segments and labels endpoints',async()=>{
 const n=await load(),positions=vectorPositions(n.pack),geometry=vectorGeometry(n.pack,positions),r=n.solve('xp:woodlandssouth','xp:pengkanghill'),svg=futureJourneySVG(n,positions,geometry,r,[-200,-200,2300,1700],1);
 const active=[...svg.matchAll(/data-edge="([^"]+)" data-journey="active"/g)].map(m=>m[1]);
 assert.equal(active.length,r.services.length);assert.match(svg,/data-journey="muted"/);assert.match(svg,/Peng Kang Hill/);assert.match(svg,/>START</);assert.match(svg,/>DESTINATION</);assert.ok(!svg.includes('NaN'));
});

test('planner UI switches graphs, compares journeys, resets future-only fields and recovers from loading errors',async()=>{
 const vm=await import('node:vm'),source=fs.readFileSync(new URL('../dist/app.js',import.meta.url),'utf8'),imports={};
 for(const match of source.matchAll(/^import \{([^}]+)\} from '([^']+)';/gm)){
  if(match[2].includes('leaflet-map'))continue;
  const module=await import(new URL('../dist/'+match[2].replace('./','').split('?')[0],import.meta.url));
  for(const name of match[1].split(',').map(s=>s.trim()))imports[name]=module[name];
 }
 const nodes=new Map(),storage=new Map(),node=id=>{
  if(!nodes.has(id)){const classes=new Set();nodes.set(id,{value:'',checked:false,disabled:false,textContent:'',innerHTML:'',dataset:{},classList:{add:x=>classes.add(x),remove:x=>classes.delete(x),toggle:(x,on)=>on?classes.add(x):classes.delete(x),contains:x=>classes.has(x)},focus(){},setAttribute(){},removeAttribute(){},querySelector(){return null;}});}
  return nodes.get(id);
 };
 const daily=JSON.parse(fs.readFileSync(new URL('../dist/data/daily-puzzles.json',import.meta.url))),future=await load();let fail=false,mapUpdates=[];
 const globals={...imports,loadFuturePlanner:async()=>{if(fail)throw Error('Test download unavailable');return {...future,Map:class{update(route){mapUpdates.push(route);}reset(){}}};},PuzzleMap:class{update(){}},document:{body:{classList:{toggle(){}}},querySelector:s=>node(s.slice(1)),querySelectorAll:()=>[],addEventListener(){},hidden:false},window:{addEventListener(){}},navigator:{},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},location:new URL('https://example.test/MRT-Craft/'),fetch:async()=>({ok:true,json:async()=>daily}),URL,URLSearchParams,console,setTimeout:()=>0,clearTimeout(){},setInterval:()=>0};
 const api=await vm.runInNewContext('(async()=>{'+source.replace(/^import .*;\n/gm,'')+';return {setMode,compareJourneys,setFields:(from,to,via)=>{plannerFrom=from;plannerTo=to;plannerVia=via;},fields:()=>[plannerFrom,plannerTo,plannerVia]};})()',globals);
 api.setMode('planner');const before=JSON.parse(storage.get('mrtcraft-v2')).games;
 fail=true;const checkbox=node('planner-future');checkbox.checked=true;await checkbox.onchange({target:checkbox});
 assert.equal(checkbox.checked,false);assert.equal(checkbox.disabled,false);assert.match(node('planner-network-note').textContent,/unavailable/);
 fail=false;checkbox.checked=true;await checkbox.onchange({target:checkbox});
 assert.equal(api.fields()[0],'xp:woodlandssouth');assert.equal(node('map-view').disabled,true);assert.match(node('planner-network-note').textContent,/Unofficial/);
 api.setFields('xp:woodlandssouth','xp:pengkanghill','xp:jurongeast');api.compareJourneys();
 assert.match(node('planner-results').innerHTML,/Peng Kang Hill/);assert.match(node('planner-results').innerHTML,/hypothetical/);assert.equal(mapUpdates.at(-1).path.at(-1),'xp:pengkanghill');
 assert.deepEqual(JSON.parse(storage.get('mrtcraft-v2')).games,before);
 api.setFields('xp:woodlandssouth','xp:pengkanghill','xp:pengkanghill');checkbox.checked=false;await checkbox.onchange({target:checkbox});
 assert.deepEqual([...api.fields()],['woodlandssouth','esplanade',null]);assert.equal(node('map-view').disabled,false);assert.equal(node('planner-to').value,'Esplanade');assert.equal(node('planner-via').value,'');assert.ok(!node('planner-results').innerHTML.includes('Peng Kang Hill'));
});

test('future planner remains usable online when optional storage is blocked',async()=>{
 const network=await load({cacheStorage:{open:async()=>{throw Error('Storage blocked');}}});
 assert.ok(network.solve('xp:woodlandssouth','xp:pengkanghill'));
});
