import {allowsStation} from './transit-filter.js';
import {stations,edges,solve,family} from './network.js?v=2.15.0';

// Core rules have no dependency on the DOM or storage. Inject tiny graphs in tests.
export function createGuessEngine(network={stations,edges,solve}) {
 const cache=new Map();
 // Line-run puzzles (g.lines) only count journeys that stay on those lines.
 const restrict=g=>({excludeLRT:!!g.excludeLRT,...(puzzleLines(g)?{lines:puzzleLines(g)}:{})});
 const solution=(g,via=null,options={})=>network.solve(g.from,g.to,g.objective,via,{...options,...restrict(g)});
 const scoreKey=(r,objective)=>!r?null:objective==='transfers'?[r.transfers,r.time]:objective==='time'?[r.time]:[r.stops];
 const sameScore=(a,b,objective)=>{const x=scoreKey(a,objective),y=scoreKey(b,objective);return !!x&&!!y&&x.every((v,i)=>Math.abs(v-y[i])<1e-6);};
 function optimum(g){const key=[g.from,g.to,g.objective,!!g.excludeLRT,(puzzleLines(g)??[]).join(',')].join(':');if(!cache.has(key))cache.set(key,solution(g));return cache.get(key);}
 function create(from,to,objective='stops',options={}) {
  if(!network.stations[from]||!network.stations[to]||!['stops','transfers','time'].includes(objective))throw Error('Invalid puzzle');
  if(!allowsStation(network.stations[from],options.excludeLRT)||!allowsStation(network.stations[to],options.excludeLRT))throw Error('Choose MRT stations when LRT is excluded.');
  const g={from,to,objective,excludeLRT:!!options.excludeLRT,...(options.lines?.length||options.line?{lines:options.lines?.length?[...options.lines]:[options.line]}:{}),...(options.difficulty?{difficulty:options.difficulty}:{}),...(options.given?.length?{given:[...options.given]}:{}),guesses:[],hints:0,hintStation:null,initials:[],status:'playing',reason:null};const opt=optimum(g);
  if(!opt)throw Error('Unreachable destination');g.budget=Math.max(0,opt.path.length-2-(g.given?.length??0))+4;
  if(opt.path.length<=2)g.status='won';return g;
 }
 // Line-run puzzles may show some route stations up front (g.given); only the rest are guessed.
 function revealed(g){return new Set([g.from,g.to,...(g.given??[]),...g.guesses.map(x=>x.id)]);}
 function connectedRoute(g){return solution(g,null,{allowed:revealed(g)});}
 function isOptimal(g,route){return sameScore(route,optimum(g),g.objective);}
 function guess(g,id) {
  if(g.status!=='playing')return {accepted:false,reason:'finished'};
  if(!allowsStation(network.stations[id],g.excludeLRT))return {accepted:false,reason:'unknown'};
  if(id===g.from||id===g.to)return {accepted:false,reason:'endpoint'};
  if(g.guesses.some(x=>x.id===id))return {accepted:false,reason:'duplicate'};
  if(g.given?.includes(id))return {accepted:false,reason:'given'};
  const via=solution(g,id),onRoute=isOptimal(g,via);let status;
  if(onRoute){const prefixAllowed=revealed(g);prefixAllowed.add(id);status=isOptimal(g,solution(g,id,{beforeViaAllowed:prefixAllowed}))?'perfect':'good';}
  else {
   // A transparent proximity measure, not an attempt to infer MRTle's private threshold.
   const viaStops=network.solve(g.from,g.to,'stops',id,restrict(g)),baseStops=network.solve(g.from,g.to,'stops',null,restrict(g));
   const detour=viaStops&&baseStops?viaStops.stops-baseStops.stops:Infinity;
   status=detour<=4?'near':'off';
  }
  g.guesses.push({id,status});const connected=connectedRoute(g);
  if(isOptimal(g,connected)){g.status='won';g.reason=null;}
  else if(g.guesses.length>=g.budget){g.status='lost';g.reason='attempts';}
  return {accepted:true,status,finished:g.status!=='playing',route:connected};
 }
 function nextMissing(g){const opt=optimum(g),known=revealed(g);return opt.path.slice(1,-1).find(id=>!known.has(id))??null;}
 function hint(g){if(g.status!=='playing'||g.hints>=3)return false;g.hints++;if(g.hints===1)g.hintStation=nextMissing(g);return true;}
 function giveUp(g){if(g.status!=='playing')return false;g.status='lost';g.reason='gave-up';return true;}
 function result(g){const route=g.status==='won'?connectedRoute(g):optimum(g);const minimum=Math.max(0,optimum(g).path.length-2-(g.given?.length??0));return {route,minimum,extra:Math.max(0,g.guesses.length-minimum),wrong:wrongAttempts(g),correct:g.guesses.length-wrongAttempts(g),perfect:g.status==='won'&&g.hints===0&&g.guesses.every(x=>x.status==='perfect'),feedback:g.guesses.map(x=>({perfect:'✅',good:'🟩',near:'🟧',off:'🟥'})[x.status]).join('')};}
 return {create,guess,hint,giveUp,optimum,revealed,connectedRoute,isOptimal,nextMissing,result};
}
// Nearby detour and off course guesses are kept on the board and use an attempt; they are tallied as wrong attempts.
// Same-line mode hides every station code except the two endpoints until the round ends.
// Lines a line-run puzzle is restricted to (older saves stored a single g.line).
export const puzzleLines=g=>g?.lines?.length?g.lines:g?.line?[g.line]:null;
export const hidesStationCode=(g,id)=>!!puzzleLines(g)&&g.status==='playing'&&id!==g.from&&id!==g.to;
// Codes a station shows in a game: in Same-line mode the endpoints show only their code on the
// puzzle line, and other stations show a line prefix (badge colour only, no text) while playing.
export function puzzleCodes(g,id,codes){const own=puzzleLines(g);if(!own)return codes;const prefix=c=>c.match(/^[A-Z]+/)[0];if(hidesStationCode(g,id))return [...new Set(codes.map(prefix))];if(id===g.from||id===g.to){const mine=codes.filter(c=>own.some(l=>family(l)===family(prefix(c))));return mine.length?mine:codes;}return codes;}
export const isWrongGuess=status=>status==='near'||status==='off';
export const wrongAttempts=g=>(g?.guesses??[]).filter(x=>isWrongGuess(x.status)).length;
export const engine=createGuessEngine();
export const feedback={perfect:{symbol:'✅',title:'Connected',detail:'On a best route and connected to your start.',color:'#2a8f61'},good:{symbol:'🟩',title:'On route',detail:'On a best route. The missing stations have not connected it to your start yet.',color:'#91ae50'},near:{symbol:'🟧',title:'Nearby detour',detail:'Off the target route, within four extra stops of a shortest journey via this station. Added to the map and counted as a wrong attempt.',color:'#de9638'},off:{symbol:'🟥',title:'Off course',detail:'This station takes the journey significantly off course. Added to the map and counted as a wrong attempt.',color:'#cd6260'}};
export const initials=name=>name.split(/[\s-]+/).filter(Boolean).map(w=>w[0].toUpperCase()).join('');
