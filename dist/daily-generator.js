import {stations,version,solve,evaluate} from './network.js?v=2.20.0';
import {geographicStations} from './geo-stations.js?v=2.20.0';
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
// Daily difficulty is 1-D value noise over the calendar: random greyscale values on a lattice, smoothly
// interpolated, so difficulty drifts up and down over days instead of jumping. A slow 5-day wave carries a
// quicker 2-day ripple; the result (0 = lightest, 1 = darkest) picks the day's level.
export const dailyLevels={
 easy:{label:'Easy',stops:[4,8],transfers:[0,1]},
 medium:{label:'Medium',stops:[9,13],transfers:[1,2]},
 hard:{label:'Hard',stops:[14,19],transfers:[2,9]},
 expert:{label:'Expert',stops:[20,28],transfers:[2,9]}};
const lattice=(octave,k)=>seededRandom(`difficulty:${octave}:${k}`)();
const smooth=t=>t*t*(3-2*t);
function valueNoise(day,period,octave){const x=day/period,k=Math.floor(x),t=smooth(x-k);return lattice(octave,k)*(1-t)+lattice(octave,k+1)*t;}
export function dailyDifficulty(date){
 const day=dayNumber(date),raw=.6*valueNoise(day,5,1)+.4*valueNoise(day,2,2);
 const value=Math.min(1,Math.max(0,(raw-.5)*1.8+.5));// stretch contrast so every level appears
 const level=value<.28?'easy':value<.52?'medium':value<.76?'hard':'expert';
 return {value:Math.round(value*1000)/1000,level};}
// Start and destination come from two greyscale noise fields laid over the island's map (3-D value noise:
// east-west, north-south and time). Each field drifts a little every day, so the darker regions where stations
// are likely to be picked wander across Singapore over the calendar instead of jumping at random.
const geo=Object.values(geographicStations),minLat=Math.min(...geo.map(g=>g.lat)),maxLat=Math.max(...geo.map(g=>g.lat)),minLon=Math.min(...geo.map(g=>g.lon)),maxLon=Math.max(...geo.map(g=>g.lon));
const cell3=(field,x,y,z)=>seededRandom(`${field}:${x}:${y}:${z}`)();
function valueNoise3(field,x,y,z){const ix=Math.floor(x),iy=Math.floor(y),iz=Math.floor(z),tx=smooth(x-ix),ty=smooth(y-iy),tz=smooth(z-iz),lerp=(a,b,t)=>a+(b-a)*t;
 const plane=k=>lerp(lerp(cell3(field,ix,iy,k),cell3(field,ix+1,iy,k),tx),lerp(cell3(field,ix,iy+1,k),cell3(field,ix+1,iy+1,k),tx),ty);return lerp(plane(iz),plane(iz+1),tz);}
export function stationNoise(field,id,date){const g=geographicStations[id];if(!g)return .5;const x=(g.lon-minLon)/(maxLon-minLon)*3,y=(g.lat-minLat)/(maxLat-minLat)*2;return valueNoise3(field,x,y,dayNumber(date)/6);}
// Darker (higher) noise gives a station much more weight; a small floor keeps every open station possible.
function weightedPicker(field,ids,date,random){const weights=ids.map(id=>.03+stationNoise(field,id,date)**3),total=weights.reduce((a,b)=>a+b,0);
 return()=>{let r=random()*total;for(let i=0;i<ids.length;i++){r-=weights[i];if(r<=0)return ids[i];}return ids[ids.length-1];};}
const fitsLevel=(level,stops,transfers)=>{const l=dailyLevels[level];return stops>=l.stops[0]&&stops<=l.stops[1]&&transfers>=l.transfers[0]&&transfers<=l.transfers[1];};
export function generateDaily(date,history=[]){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||new Date(date+'T00:00:00Z').toISOString().slice(0,10)!==date)throw Error('Invalid date');
 const others=history.filter(p=>p.date!==date),used=new Set(others.map(p=>pairKey(p.from,p.to))),day=dayNumber(date);
 const recent=new Set(others.filter(p=>Math.abs(dayNumber(p.date)-day)<=endpointGapDays).flatMap(p=>[p.from,p.to]));
 const pool=Object.keys(stations).filter(id=>openOn(id,date)).sort();const random=seededRandom(date+'shared-pair'),pickStart=weightedPicker('start',pool,date,random),pickEnd=weightedPicker('end',pool,date,random);
 // Strict rules first; relax them only if a crowded calendar leaves no candidate.
 const {level}=dailyDifficulty(date);
 for(const [avoidRecent,avoidUsed,matchLevel] of [[true,true,true],[false,true,true],[true,true,false],[false,false,false]])for(let attempt=0;attempt<4000;attempt++){
  const from=pickStart(),to=pickEnd();if(from===to)continue;
  if(avoidUsed&&used.has(pairKey(from,to)))continue;if(avoidRecent&&(recent.has(from)||recent.has(to)))continue;
  const answers=['stops','transfers','time'].map(objective=>({objective,answer:solve(from,to,objective)}));
  if(answers.some(({answer})=>!answer||answer.stops<4||answer.stops>28))continue;
  if(matchLevel&&!fitsLevel(level,answers[0].answer.stops,answers[1].answer.transfers))continue;
  for(const {objective,answer}of answers){const checked=evaluate(answer.path,objective);if(!checked||['stops','transfers','time'].some(k=>Math.abs(checked[k]-answer[k])>1e-6))throw Error('Solution validation failed');}
  return {date,from,to,level};
 }
 throw Error('No suitable connected station pair for all objectives');
}
export function solveDaily(puzzle){const pair={from:puzzle.from,to:puzzle.to};return Object.fromEntries(['stops','transfers','time'].map(objective=>{const answer=solve(pair.from,pair.to,objective);if(!answer)throw Error('Disconnected daily puzzle');return [objective,{from:pair.from,to:pair.to,path:answer.path,stationNames:answer.path.map(id=>stations[id].name),services:answer.services,stops:answer.stops,transfers:answer.transfers,estimatedMinutes:answer.time}];}));}
