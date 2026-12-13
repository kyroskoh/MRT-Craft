// The planner switches graphs without changing official puzzle data or saves.
export function remapPlannerStation(id,stations,fallback=null){
 if(!id)return null;
 const candidate=id.startsWith('xp:')?id.slice(3):'xp:'+id;
 return stations[id]?id:stations[candidate]?candidate:fallback;
}
export async function loadFuturePlanner({fetcher=fetch,cacheStorage=globalThis.caches,cryptoProvider=globalThis.crypto}={}){
 const base=new URL('./experimental/',import.meta.url),manifestURL=new URL('manifest.json',base);
 let cache=null;
 try{cache=cacheStorage?await cacheStorage.open('transitcraft-optional-packs-v1'):null;}catch{/* Online planning still works if storage is unavailable. */}
 let response;
 try{response=await fetcher(manifestURL,{cache:'no-store'});if(!response.ok)throw Error('Manifest unavailable');}
 catch(error){response=await cache?.match(manifestURL);if(!response)throw error;}
 const manifest=await response.json();
 if(!/^[a-f0-9]{64}$/.test(manifest.sha256)||manifest.path!=='packs/future-2050.json')throw Error('Invalid future network manifest');
 const url=new URL(manifest.path+'?sha='+manifest.sha256,base);
 let data=await cache?.match(url);
 if(!data){data=await fetcher(url,{cache:'no-store'});if(!data.ok)throw Error('Future network could not be downloaded. Connect and try again.');}
 const bytes=await data.arrayBuffer(),sha=[...new Uint8Array(await cryptoProvider.subtle.digest('SHA-256',bytes))].map(b=>b.toString(16).padStart(2,'0')).join('');
 if(sha!==manifest.sha256)throw Error('Future network integrity check failed. Reload and try again.');
 const [{buildNetwork},{routeMarkup,lineBadgeLabel,codeColour},{FuturePlannerMap}]=await Promise.all([import('./experimental/engine.js'),import('./experimental/presentation.js'),import('./future-planner-map.js')]);
 const network=buildNetwork(JSON.parse(new TextDecoder().decode(bytes)));
 try{await cache?.put(url,new Response(bytes,{headers:{'Content-Type':'application/json'}}));
 await cache?.put(manifestURL,new Response(JSON.stringify(manifest),{headers:{'Content-Type':'application/json'}}));}catch{/* Cache quota does not prevent a validated online journey. */}
 await Promise.allSettled(['./future-planner-map.js','./experimental/engine.js','./experimental/presentation.js','./transit-filter.js','./transfers.js','./rounded-track.js','./label-clearance.js','./lta-map-data.js','./geo-stations.js'].map(path=>cache?.add(new URL(path,import.meta.url))));
 return {...network,colorForCode:code=>codeColour(code,network),renderRoute:route=>routeMarkup(route,network),lineLabels:id=>network.stations[id].lines.map(lineBadgeLabel),Map:FuturePlannerMap};
}
