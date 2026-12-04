import {allowsStation} from './transit-filter.js';
export function generationPreference(state,mode){const choice=state.generation?.[mode]?.excludeLRT;if(typeof choice==='boolean')return choice;const current=state.games?.[state.activeKey];return current?.mode===mode&&current.excludeLRT===true;}
export function configureNextPuzzle(state,mode,excludeLRT){if(!['sandbox','unlimited'].includes(mode))throw Error('Unsupported generation mode');return {...state,generation:{...state.generation,[mode]:{excludeLRT:!!excludeLRT}}};}
export function randomPuzzlePair(network,{objective='stops',excludeLRT=false,random=Math.random,avoid=null}={}){
 if(!['stops','transfers','time'].includes(objective))throw Error('Choose a valid puzzle goal.');
 const ids=Object.keys(network.stations).filter(id=>allowsStation(network.stations[id],excludeLRT));
 for(let i=ids.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]];}
 let attempts=0;for(const a of ids)for(const b of ids){if(a===b||avoid&&((a===avoid[0]&&b===avoid[1])||(b===avoid[0]&&a===avoid[1])))continue;if(++attempts>400)throw Error('No suitable random puzzle found. Try again.');const route=network.solve(a,b,objective,null,{excludeLRT});if(route&&route.stops>=5&&route.stops<=20)return[a,b];}
 throw Error('No suitable random puzzle found.');
}

// Same-line puzzles: two stations on one MRT line with 2-8 stations between them, where the
// along-the-line segment is the shortest journey that stays on that line.
export const sameLineKeys=['NS','EW','NE','CC','DT','TE'];
export function sameLinePair(network,{random=Math.random,avoid=null,lineKeys=sameLineKeys}={}){
 const candidates=[];for(const key of lineKeys){const ids=network.lines[key]?.stations??[];for(let i=0;i<ids.length;i++)for(let j=i+3;j<=Math.min(ids.length-1,i+9);j++)candidates.push([key,i,j]);}
 for(let n=candidates.length-1;n>0;n--){const m=Math.min(n,Math.floor(random()*(n+1)));[candidates[n],candidates[m]]=[candidates[m],candidates[n]];}
 for(const [key,i,j]of candidates){const segment=network.lines[key].stations.slice(i,j+1),[a,b]=random()<.5?[segment[0],segment.at(-1)]:[segment.at(-1),segment[0]];if(avoid&&((a===avoid[0]&&b===avoid[1])||(a===avoid[1]&&b===avoid[0])))continue;
  const route=network.solve(a,b,'stops',null,{line:key});if(route&&route.stops===segment.length-1&&route.path.every(id=>segment.includes(id)))return[a,b,key];}
 throw Error('No suitable same-line puzzle found.');
}
