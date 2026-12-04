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
