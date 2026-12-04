import {isLRTLine,allowsStation} from './transit-filter.js';
import {networkData} from './network-data.js?v=2.15.12';
export const version=networkData.version;
export const lines=structuredClone(networkData.lines);
export const stations={};export const edges={};
export const idOf=n=>n.toLowerCase().replace(/[^a-z0-9]/g,'');
for(const [key,l] of Object.entries(lines)){l.stations=l.names.split('|').map((name,i)=>{let id=idOf(name);stations[id]??={id,name,codes:[],lines:[]};stations[id].codes.push(key+(l.codes?.[i]??i+l.start));stations[id].lines.push(key);edges[id]??=[];return id});for(let i=1;i<l.stations.length;i++)link(l.stations[i-1],l.stations[i],key);if(l.loop)link(l.stations.at(-1),l.stations[0],key);}
function link(a,b,line){for(const [x,y] of [[a,b],[b,a]])edges[x].push({to:y,line,minutes:lines[line].minutes});}
// Bukit Panjang loop closes back to the branch junction.
link(idOf('Senja'),idOf('Bukit Panjang'),'BP');
// Canonical Circle Line station codes, including the Dhoby Ghaut branch.
for(const [name,code] of [['Dhoby Ghaut','CC1'],['Bras Basah','CC2'],['Esplanade','CC3'],['Promenade','CC4'],['Bayfront','CC34'],['Marina Bay','CC33']]){const s=stations[idOf(name)];s.codes=s.codes.filter(c=>!/^CE|^CC/.test(c));s.codes.push(code);}
for(const s of Object.values(stations))s.codes=s.codes.filter(c=>!['CG0','SE0','SW0','PE0','PW0'].includes(c));
stations.bayfront.aliases=['CE1'];stations.marinabay.aliases=['CE2'];
stations.sengkang.codes.push('STC');stations.punggol.codes.push('PTC');
export function search(q){q=q.trim().toLowerCase().replace(/\s+/g,' ');return Object.values(stations).filter(s=>!q||s.name.toLowerCase().includes(q)||[...s.codes,...(s.aliases??[])].some(c=>c.toLowerCase().startsWith(q))).sort((a,b)=>Number(!a.codes.some(c=>c.toLowerCase()===q))-Number(!b.codes.some(c=>c.toLowerCase()===q))||Number(!a.name.toLowerCase().startsWith(q))-Number(!b.name.toLowerCase().startsWith(q))||a.name.localeCompare(b.name));}
export const family=l=>l==='CE'?'CC':l;
export function solve(from,to,objective='stops',via=null,options={}){
 if(!allowsStation(stations[from],options.excludeLRT)||!allowsStation(stations[to],options.excludeLRT)||(via&&!allowsStation(stations[via],options.excludeLRT)))return null;
 if(!stations[from]||!stations[to])return null;
 const queue=[{at:from,viaDone:!via||from===via,line:'',stops:0,transfers:0,time:0,path:[from],services:[]}],best=new Map();
 const cost=s=>objective==='transfers'?[s.transfers,s.time,s.stops]:objective==='time'?[s.time,s.transfers,s.stops]:[s.stops,s.transfers,s.time];
 const compare=(a,b)=>{const x=cost(a),y=cost(b);return x[0]-y[0]||x[1]-y[1]||x[2]-y[2]};
 while(queue.length){queue.sort(compare);const s=queue.shift(),key=s.at+':'+s.line+':'+s.viaDone;if(best.has(key)&&compare(best.get(key),s)<=0)continue;best.set(key,s);if(s.at===to&&s.viaDone)return s;for(const e of edges[s.at]){if(options.excludeLRT&&isLRTLine(e.line))continue;if(options.line&&family(e.line)!==family(options.line))continue;if(options.lines&&!options.lines.some(l=>family(l)===family(e.line)))continue;if(options.allowed&&!options.allowed.has(e.to))continue;if(options.beforeViaAllowed&&!s.viaDone&&!options.beforeViaAllowed.has(e.to))continue;const change=!!s.line&&family(s.line)!==family(e.line);queue.push({at:e.to,viaDone:s.viaDone||e.to===via,line:e.line,stops:s.stops+1,transfers:s.transfers+Number(change),time:s.time+e.minutes+(change?7:!s.line?3:0),path:[...s.path,e.to],services:[...s.services,e.line]});}}
 return null;
}
export function evaluate(path,objective='stops'){
 if(!path.length)return null;let states=[{line:'',stops:0,transfers:0,time:0,services:[]}];
 for(let i=1;i<path.length;i++){const next=[];for(const e of edges[path[i-1]]??[])if(e.to===path[i])for(const s of states){let change=!!s.line&&family(s.line)!==family(e.line);next.push({line:e.line,stops:s.stops+1,transfers:s.transfers+Number(change),time:s.time+e.minutes+(change?7:!s.line?3:0),services:[...s.services,e.line]});}if(!next.length)return null;const best=new Map();for(const s of next){let v=objective==='transfers'?s.transfers*100000+s.time:objective==='time'?s.time:s.stops*100000+s.transfers*1000+s.time;if(!best.has(s.line)||v<best.get(s.line).v)best.set(s.line,{...s,v});}states=[...best.values()];}
 return states.sort((a,b)=>objective==='transfers'?a.transfers-b.transfers||a.time-b.time:objective==='time'?a.time-b.time:a.stops-b.stops||a.transfers-b.transfers||a.time-b.time)[0];
}

// Search badges identify lines without disclosing station sequence numbers.
export function stationLines(id){const labels={NS:"NSL",EW:"EWL",CG:"EWL",NE:"NEL",CC:"CCL",CE:"CCL",DT:"DTL",TE:"TEL",BP:"BPLRT",SE:"SKLRT",SW:"SKLRT",PE:"PGLRT",PW:"PGLRT"};return [...new Map(stations[id].lines.map(key=>[labels[key],{key,label:labels[key]}])).values()];}
