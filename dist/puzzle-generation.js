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

// Line-run puzzles: endpoints joined along one to four MRT lines, with 1-15 stations to guess.
export const sameLineKeys=['NS','EW','NE','CC','DT','TE'];
export const lineDifficulties={
 easy:{label:'Easy',min:1,max:3,lineCounts:[1],summary:'1–3 stations on one line'},
 medium:{label:'Medium',min:4,max:6,lineCounts:[1],summary:'4–6 stations on one line'},
 hard:{label:'Hard',min:7,max:10,lineCounts:[1,2],summary:'7–10 stations on one or two lines'},
 expert:{label:'Expert',min:10,max:15,lineCounts:[3,4],summary:'10–15 stations across three or four lines'}};
// 'random' picks one of the levels above for each new puzzle.
export const lineDifficultyChoices=[...Object.keys(lineDifficulties),'random'];
const familyOf=key=>key==='CE'?'CC':key;
// Line-length estimate: the most stations a puzzle on this line can ask for. On a loop the shorter
// way round is at most half the loop, so a longer segment would not be the line's best journey.
export function lineCapacity(network,key){const line=network.lines[key];if(!line)return 0;const n=line.stations.length;return Math.max(0,(line.loop?Math.floor(n/2):n-1)-1);}
// How many endpoint pairs on the line have exactly `count` stations between them.
export function segmentCount(network,key,count){const line=network.lines[key];if(!line||count<1||count>lineCapacity(network,key))return 0;const n=line.stations.length;return line.loop?n:n-1-count;}
export function suitableLines(network,count,lineKeys=sameLineKeys){return lineKeys.filter(key=>segmentCount(network,key,count)>0);}
const shuffle=(items,random)=>{const list=[...items];for(let n=list.length-1;n>0;n--){const m=Math.min(n,Math.floor(random()*(n+1)));[list[n],list[m]]=[list[m],list[n]];}return list;};
const weighted=(items,weight,random)=>{const total=items.reduce((t,x)=>t+weight(x),0);let r=random()*total;for(const x of items){r-=weight(x);if(r<0)return x;}return items.at(-1);};
const stepsAlong=(line,start,dir,steps)=>{const n=line.stations.length,out=[];for(let s=0;s<=steps;s++){let i=start+dir*s;if(line.loop)i=((i%n)+n)%n;else if(i<0||i>=n)return null;out.push(line.stations[i]);}return out;};
function checkRun(network,path,keys){const [a,b]=[path[0],path.at(-1)],route=network.solve(a,b,'stops',null,{lines:keys});if(!route||route.stops!==path.length-1)return false;return new Set(route.services.map(familyOf)).size===keys.length&&route.transfers===keys.length-1;}
function singleLine(network,count,random,avoid,lineKeys){const keys=suitableLines(network,count,lineKeys);if(!keys.length)return null;
 for(let tries=0;tries<40;tries++){const key=weighted(keys,k=>segmentCount(network,k,count),random),line=network.lines[key],start=Math.floor(random()*line.stations.length),path=stepsAlong(line,start,random()<.5?1:-1,count+1);if(!path||new Set(path).size!==path.length)continue;const [a,b]=[path[0],path.at(-1)];if(avoid&&new Set([a,b,...avoid]).size===2)continue;if(checkRun(network,path,[key]))return {from:a,to:b,lines:[key],count};}
 return null;}
function multiLine(network,count,lineTotal,random,avoid,lineKeys){
 for(let tries=0;tries<1500;tries++){let key=lineKeys[Math.floor(random()*lineKeys.length)],line=network.lines[key],index=Math.floor(random()*line.stations.length),path=[line.stations[index]];const keys=[key];let left=count+1,ok=true;
  for(let leg=0;leg<lineTotal&&ok;leg++){const last=leg===lineTotal-1,steps=last?left:1+Math.floor(random()*(left-(lineTotal-leg-1)));if(steps<1){ok=false;break;}const run=stepsAlong(line,index,random()<.5?1:-1,steps);if(!run){ok=false;break;}path.push(...run.slice(1));left-=steps;if(last)break;
   const at=run.at(-1),next=shuffle(network.stations[at].lines.filter(k=>lineKeys.includes(k)&&!keys.some(used=>familyOf(used)===familyOf(k))),random)[0];if(!next){ok=false;break;}key=next;line=network.lines[key];index=line.stations.indexOf(at);keys.push(key);}
  if(!ok||left!==0||new Set(path).size!==path.length)continue;const [a,b]=[path[0],path.at(-1)];if(avoid&&new Set([a,b,...avoid]).size===2)continue;if(checkRun(network,path,keys))return {from:a,to:b,lines:keys,count};}
 return null;}
// Pick a puzzle for a difficulty. A requested count is only tried on lines long enough for it.
export function linePuzzle(network,{difficulty='medium',random=Math.random,avoid=null,lineKeys=sameLineKeys}={}){
 if(difficulty==='random'){const levels=shuffle(Object.keys(lineDifficulties),random);for(const level of levels){try{return {...linePuzzle(network,{difficulty:level,random,avoid,lineKeys}),randomized:true};}catch{}}throw Error('No suitable line puzzle found. Try again.');}
 const level=lineDifficulties[difficulty]??lineDifficulties.medium,counts=shuffle(Array.from({length:level.max-level.min+1},(_,i)=>level.min+i),random);
 for(const lineTotal of shuffle(level.lineCounts,random))for(const count of counts){const found=lineTotal===1?singleLine(network,count,random,avoid,lineKeys):multiLine(network,count,lineTotal,random,avoid,lineKeys);if(found)return {...found,difficulty:lineDifficulties[difficulty]?difficulty:'medium'};}
 throw Error('No suitable line puzzle found for this difficulty. Try again.');
}
// Kept for earlier callers: a medium single-line pair as [from,to,line].
export function sameLinePair(network,options={}){const p=linePuzzle(network,{...options,difficulty:'medium'});return [p.from,p.to,p.lines[0]];}
