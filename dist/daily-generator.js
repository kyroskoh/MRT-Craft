import {stations,version,solve,evaluate} from './network.js?v=2.2.0';
const hash=s=>[...s].reduce((a,c)=>(Math.imul(a,31)+c.charCodeAt(0))>>>0,0);
export function generateDaily(date){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||new Date(date+'T00:00:00Z').toISOString().slice(0,10)!==date)throw Error('Invalid date');
 const pool=Object.keys(stations).sort(),objectives={};
 for(const objective of ['stops','transfers','time']){
  let seed=hash(date+objective+version);const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  for(let attempt=0;attempt<300;attempt++){
   const from=pool[Math.floor(random()*pool.length)],to=pool[Math.floor(random()*pool.length)];if(from===to)continue;
   const answer=solve(from,to,objective);if(!answer||answer.stops<4||answer.stops>24)continue;
   const checked=evaluate(answer.path,objective);if(!checked||['stops','transfers','time'].some(k=>Math.abs(checked[k]-answer[k])>1e-6))throw Error('Solution validation failed');
   objectives[objective]={from,to};break;
  }
  if(!objectives[objective])throw Error('No suitable connected station pair');
 }
 return {date,networkVersion:version,objectives};
}
export function solveDaily(puzzle){return Object.fromEntries(Object.entries(puzzle.objectives).map(([objective,pair])=>{const answer=solve(pair.from,pair.to,objective);if(!answer)throw Error('Disconnected daily puzzle');return [objective,{from:pair.from,to:pair.to,path:answer.path,stationNames:answer.path.map(id=>stations[id].name),services:answer.services,stops:answer.stops,transfers:answer.transfers,estimatedMinutes:answer.time}];}));}
