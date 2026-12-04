import {fileURLToPath} from 'node:url';
import {stations,edges} from '../dist/network.js';
import {ltaMap} from '../dist/lta-map-data.js';
import {geographicStations} from '../dist/geo-stations.js';
export function validateMapCoverage(nodes=stations,links=edges,map=ltaMap,geo=geographicStations){
 const source=new URL(map.source?.url??'');if(source.protocol!=='https:'||!['www.lta.gov.sg','lta.gov.sg'].includes(source.hostname)||!map.source.map)throw Error('Official LTA source/revision required');
 const finitePair=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite);
 if(!finitePair(map.pageSize)||map.pageSize.some(n=>n<=0)||!/^([a-f0-9]{64})$/.test(map.source?.sha256??''))throw Error('Official map dimensions/provenance require review');
 for(const [id,s]of Object.entries(nodes)){
  if(!finitePair(map.coords[id]))throw Error('Missing official station anchor: '+id);
  for(const code of s.codes)if(!finitePair(map.codeAnchors?.[code]))throw Error('Missing official map code: '+code);
  if(!Number.isFinite(geo[id]?.lat)||!Number.isFinite(geo[id]?.lon))throw Error('Missing WGS84 position: '+id);
  for(const e of links[id]??[])if(!map.segments[[id,e.to].sort().join(':')+':'+e.line])throw Error('Missing official map segment: '+id+' / '+e.to+' / '+e.line);
 }
 return true;
}
if(process.argv[1]===fileURLToPath(import.meta.url)){validateMapCoverage();const i=process.argv.indexOf('--expected-map-sha');if(i>=0&&ltaMap.source.sha256!==process.argv[i+1])throw Error('Refreshed PDF differs from reviewed official map. Review its redesign before activation.');console.log('Official map coverage validated for '+Object.keys(stations).length+' active stations.');}
