import {stations,version,solve,evaluate} from './network.js?v=2.20.0';
const hash=s=>[...s].reduce((a,c)=>(Math.imul(a,31)+c.charCodeAt(0))>>>0,0);
// Stations that opened during the daily-puzzle calendar. A puzzle never names a station before its opening day.
// Sources: LTA Circle Line 6 page (passenger service 12 July 2026); LTA TEL5/DTL3e pages (26 December 2026).
export const stationOpenings={keppel:'2026-07-12',cantonment:'2026-07-12',princeedwardroad:'2026-07-12',bedoksouth:'2026-12-26',sungeibedok:'2026-12-26',xilin:'2026-12-26'};
export const openOn=(id,date)=>!stationOpenings[id]||stationOpenings[id]<=date;
// A daily start or destination is not reused within this many days either side, and a start/destination pair
// (either direction) is never repeated anywhere in the calendar.
export const endpointGapDays=21;
const DAY=86400000,dayNumber=date=>Date.parse(date+'T00:00:00Z')/DAY,pairKey=(a,b)=>a<b?a+'|'+b:b+'|'+a;
// Mulberry32 seeded through a 32-bit string mix, so neighbouring dates give unrelated sequences.
function seededRandom(text){let h=1779033703^text.length;for(const c of text){h=Math.imul(h^c.charCodeAt(0),3432918353);h=h<<13|h>>>19;}h=Math.imul(h^h>>>16,2246822507);h=Math.imul(h^h>>>13,3266489909);let seed=(h^h>>>16)>>>0;
 return()=>{seed=seed+0x6D2B79F5>>>0;let t=seed;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
export function generateDaily(date,history=[]){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||new Date(date+'T00:00:00Z').toISOString().slice(0,10)!==date)throw Error('Invalid date');
 const others=history.filter(p=>p.date!==date),used=new Set(others.map(p=>pairKey(p.from,p.to))),day=dayNumber(date);
 const recent=new Set(others.filter(p=>Math.abs(dayNumber(p.date)-day)<=endpointGapDays).flatMap(p=>[p.from,p.to]));
 const pool=Object.keys(stations).filter(id=>openOn(id,date)).sort();const random=seededRandom(date+'shared-pair');
 // Strict rules first; relax them only if a crowded calendar leaves no candidate.
 for(const [avoidRecent,avoidUsed] of [[true,true],[false,true],[false,false]])for(let attempt=0;attempt<600;attempt++){
  const from=pool[Math.floor(random()*pool.length)],to=pool[Math.floor(random()*pool.length)];if(from===to)continue;
  if(avoidUsed&&used.has(pairKey(from,to)))continue;if(avoidRecent&&(recent.has(from)||recent.has(to)))continue;
  const answers=['stops','transfers','time'].map(objective=>({objective,answer:solve(from,to,objective)}));
  if(answers.some(({answer})=>!answer||answer.stops<4||answer.stops>24))continue;
  for(const {objective,answer}of answers){const checked=evaluate(answer.path,objective);if(!checked||['stops','transfers','time'].some(k=>Math.abs(checked[k]-answer[k])>1e-6))throw Error('Solution validation failed');}
  return {date,from,to};
 }
 throw Error('No suitable connected station pair for all objectives');
}
export function solveDaily(puzzle){const pair={from:puzzle.from,to:puzzle.to};return Object.fromEntries(['stops','transfers','time'].map(objective=>{const answer=solve(pair.from,pair.to,objective);if(!answer)throw Error('Disconnected daily puzzle');return [objective,{from:pair.from,to:pair.to,path:answer.path,stationNames:answer.path.map(id=>stations[id].name),services:answer.services,stops:answer.stops,transfers:answer.transfers,estimatedMinutes:answer.time}];}));}
