import {ltaLabels,ltaBadges} from './lta-labels.js';
import {roundedTrack} from './rounded-track.js';
import {pathSegments,touchesTrack} from './label-clearance.js';
import {isLRTLine,allowsStation,stationCodes} from './transit-filter.js';
import {separatesBadges,unpaidTransfers,unpaidTransferNote} from './transfers.js?v=2.17.1';
import {feedback,initials,hidesStationCode,puzzleCodes,puzzleLines} from './puzzle.js?v=2.17.1';
import {stations,lines,idOf,edges,family} from './network.js?v=2.17.1';
import {ltaMap} from './lta-map-data.js?v=2.17.1';
export const coords=ltaMap.coords;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const stationIds=Object.keys(stations);
export const stationAtIndex=i=>stationIds[Number(i)];
// Keep each service on its own official badge anchor instead of the interchange centroid.
export function serviceAnchor(id,line){const codes=stations[id].codes,own=codes.find(c=>c.match(/^[A-Z]+/)[0]===line)??codes.find(c=>family(c.match(/^[A-Z]+/)[0])===family(line));return ltaMap.codeAnchors[own]??coords[id];}
const joinedPaths=new Map();
export function edgePath(a,b,line,positions=coords){const key=[a,b].sort().join(':')+':'+line;if(positions!==coords)return `M${positions[a].join(',')} L${positions[b].join(',')}`;if(joinedPaths.has(key))return joinedPaths.get(key);const path=ltaMap.segments[key];if(!path)return null;const segments=pathSegments(path);if(!segments.length)return null;const start=segments[0].slice(0,2),end=segments.at(-1).slice(2),pa=serviceAnchor(a,line),pb=serviceAnchor(b,line),distance=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]),forward=distance(start,pa)+distance(end,pb)<=distance(start,pb)+distance(end,pa),first=forward?pa:pb,last=forward?pb:pa;const middle=segments.slice(0,-1).map(v=>v.slice(2));const joined='M'+first.join(',')+middle.map(p=>' L'+p.join(',')).join('')+' L'+last.join(',');const curved=roundedTrack(joined);joinedPaths.set(key,curved);return curved;}

export function fitBounds(ids,full=false){if(full)return[...ltaMap.bounds];const points=[...ids].map(id=>coords[id]).filter(Boolean);if(!points.length)return[...ltaMap.bounds];const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);let width=Math.max(220,Math.max(...xs)-Math.min(...xs)+180),height=Math.max(200,Math.max(...ys)-Math.min(...ys)+150);if(width/height<1.25)width=height*1.25;else height=width/1.25;return[(Math.min(...xs)+Math.max(...xs)-width)/2,(Math.min(...ys)+Math.max(...ys)-height)/2,width,height];}
// Map-only palette and label metrics; game feedback colours stay in the guess history.
const railColours={NS:'#d42e12',EW:'#009645',CG:'#009645',NE:'#9900aa',CC:'#fa9e0d',CE:'#fa9e0d',DT:'#005ec4',TE:'#9d5b25',BP:'#718472',SE:'#718472',SW:'#718472',PE:'#718472',PW:'#718472',STC:'#718472',PTC:'#718472'};
function nameLines(name){if(name.length<=16||!name.includes(' '))return[name];const words=name.split(' ');let best=1;for(let i=1;i<words.length;i++)if(Math.abs(words.slice(0,i).join(' ').length-words.slice(i).join(' ').length)<Math.abs(words.slice(0,best).join(' ').length-words.slice(best).join(' ').length))best=i;return[words.slice(0,best).join(' '),words.slice(best).join(' ')];}
export function rectanglesOverlap(a,b,padding=0){return a[0]<b[0]+b[2]+padding&&a[0]+a[2]+padding>b[0]&&a[1]<b[1]+b[3]+padding&&a[1]+a[3]+padding>b[1];}
function textWidth(text,font){return[...text].reduce((w,c)=>w+(/[MW@]/.test(c)?.97:/[A-Z]/.test(c)?.78:/[mw]/.test(c)?.86:/[ilI.,' ]/.test(c)?.34:.65)*font,0);}
export function layoutStations(ids,{from,to,selected=null,hintIds=new Set(),unit=1,view,positions=coords,emphasisIds=new Set(),excludeLRT=false,codesOf=id=>stationCodes(stations[id],excludeLRT),obstacles=[],trackSegments=[],labelPlacements=null,sourceBadges=false,flexibleLabels=false}){
 const font=12*unit,badgeHeight=13*unit,gap=4*unit,padding=2*unit;
 const records=ids.map(id=>{const s={...stations[id],codes:codesOf(id)},[x,y]=positions[id],hintOnly=hintIds.has(id),endpoint=id===from?'START':id===to?'END':'',textLines=hintOnly?[initials(s.name)]:sourceBadges&&ltaLabels[id]?ltaLabels[id].lines:nameLines(s.name),codeWidths=s.codes.map(c=>(c.length*4.1+6)*unit),codeGaps=s.codes.map((c,i)=>separatesBadges(id,c,s.codes[i+1])?10*unit:0),barWidth=hintOnly?18*unit:codeWidths.reduce((a,b)=>a+b,0)+codeGaps.reduce((a,b)=>a+b,0),priority=(endpoint?1000:0)+(id===selected?500:0)+(hintOnly?200:0)+(emphasisIds.has(id)?300:0)+(s.lines.length>1?100:0);
 return{id,x,y,codeLabels:s.codes,hintOnly,endpoint,textLines,codeWidths,codeGaps,barWidth,priority,badgeBox:[x-barWidth/2,y-badgeHeight/2,barWidth,badgeHeight],nameBox:null,compact:false,inView:x>=view[0]&&x<=view[0]+view[2]&&y>=view[1]&&y<=view[1]+view[3]};}).sort((a,b)=>b.priority-a.priority||a.y-b.y||a.x-b.x||a.id.localeCompare(b.id));
 // Official artwork is an authored layout: preserve source dimensions and baselines,
 // allowing minor overlaps rather than relocating or hiding known station labels.
 if(sourceBadges)return records.map(r=>{const label=ltaLabels[r.id];r.sourceLabel=label;r.nameBox=label?.box??null;r.side='right';r.sourceBadgeData=r.codeLabels.map(c=>ltaBadges[c]??ltaBadges[stations[r.id].codes.find(code=>code.startsWith(c))]);const boxes=r.sourceBadgeData.filter(Boolean).map(b=>b.box);if(boxes.length){const left=Math.min(...boxes.map(b=>b[0])),top=Math.min(...boxes.map(b=>b[1])),right=Math.max(...boxes.map(b=>b[0]+b[2])),bottom=Math.max(...boxes.map(b=>b[1]+b[3]));r.badgeBox=[left,top,right-left,bottom-top];r.codePoints=boxes.map(b=>[b[0]+b[2]/2,b[1]+b[3]/2]);}return r;});

 const anchors=records.map(r=>({id:r.id,box:[r.x-2.5*unit,r.y-2.5*unit,5*unit,5*unit]}));const occupied=[];
 for(const r of records){if(r.endpoint){r.endpointBox=[r.x-13*unit,r.y-badgeHeight/2-14*unit,26*unit,9*unit];occupied.push(r.endpointBox);}}
 for(const r of records){if(r.internalCollision||occupied.some(b=>rectanglesOverlap(r.badgeBox,b,padding))||anchors.some(a=>a.id!==r.id&&rectanglesOverlap(r.badgeBox,a.box,padding))){r.compact=true;r.badgeBox=[r.x-2.5*unit,r.y-2.5*unit,5*unit,5*unit];}occupied.push(r.badgeBox);}
 occupied.push(...obstacles);
 const inside=b=>b[0]>=view[0]+6*unit&&b[1]>=view[1]+6*unit&&b[0]+b[2]<=view[0]+view[2]-6*unit&&b[1]+b[3]<=view[1]+view[3]-27*unit;
 for(const r of records){if(!r.inView)continue;const width=Math.max(...r.textLines.map(t=>textWidth(t,font)))+2*unit,height=r.textLines.length*font*1.12,half=r.badgeBox[2]/2;
 if(!r.endpoint&&r.id!==selected&&records.some(q=>q.nameBox&&Math.hypot(q.x-r.x,q.y-r.y)<44*unit))continue;
 const candidates=[0,-font*.65,font*.65].map(dy=>({side:'right',box:[r.x+half+gap,r.y-height/2+dy,width,height]}));
 // All modes may place names above/below tracks rather than masking a line.
 if(flexibleLabels){const top=r.badgeBox[1],bottom=r.badgeBox[1]+r.badgeBox[3];candidates.push(...[0,-font*.65,font*.65].map(dy=>({side:'left',box:[r.x-half-gap-width,r.y-height/2+dy,width,height]})),{side:'center',box:[r.x-width/2,bottom+gap,width,height]},{side:'center',box:[r.x-width/2,top-gap-height-(r.endpointBox?10*unit:0),width,height]});}
 // Interchanges need diagonal and wider placements: nearby crossing tracks can
 // block every immediate side even when the surrounding viewport has ample space.
 if(flexibleLabels)for(let ring=1;ring<=6;ring++){const offset=(8+ring*10)*unit,top=r.badgeBox[1],bottom=top+r.badgeBox[3];candidates.push(
 {side:'right',box:[r.x+half+gap,r.y-height/2-offset,width,height]},
 {side:'right',box:[r.x+half+gap,r.y-height/2+offset,width,height]},
 {side:'left',box:[r.x-half-gap-width,r.y-height/2-offset,width,height]},
 {side:'left',box:[r.x-half-gap-width,r.y-height/2+offset,width,height]},
 {side:'center',box:[r.x-width/2,top-gap-height-offset,width,height]},
 {side:'center',box:[r.x-width/2,bottom+gap+offset,width,height]},
 {side:'right',box:[r.x+half+gap+offset,r.y-height/2,width,height]},
 {side:'left',box:[r.x-half-gap-width-offset,r.y-height/2,width,height]},
 {side:'right',box:[r.x+half+gap+offset,r.y-height/2-offset,width,height]},
 {side:'left',box:[r.x-half-gap-width-offset,r.y-height/2-offset,width,height]},
 {side:'right',box:[r.x+half+gap+offset,r.y-height/2+offset,width,height]},
 {side:'left',box:[r.x-half-gap-width-offset,r.y-height/2+offset,width,height]});}
 if(sourceBadges&&ltaLabels[r.id]){const [sx,sy,sw,sh]=ltaLabels[r.id].box,cx=sx+sw/2,cy=sy+sh/2,side=sx+sw<r.x?'left':sx>r.x?'right':'center',left=side==='left'?sx+sw-width:side==='right'?sx:cx-width/2;candidates.splice(0,candidates.length,{side,box:[left,cy-height/2,width,height]});}
 const saved=!sourceBadges&&labelPlacements?.get(r.id);if(saved)candidates.splice(0,candidates.length,{side:saved.side,box:[r.x+saved.dx,r.y+saved.dy,width,height]});
 const placement=candidates.find(c=>inside(c.box)&&!touchesTrack(c.box,trackSegments,5*unit)&&occupied.every(b=>!rectanglesOverlap(c.box,b,padding)));
 if(placement){r.nameBox=placement.box;r.side=placement.side;if(labelPlacements&&!saved)labelPlacements.set(r.id,{side:r.side,dx:r.nameBox[0]-r.x,dy:r.nameBox[1]-r.y});occupied.push(placement.box);}
 }
 return records;
}
export function journeyHighlight(solution){
 const ids=new Set(solution?.path??[]),segments=new Set(),services=new Map();
 for(let i=1;i<(solution?.path.length??0);i++){const a=solution.path[i-1],b=solution.path[i],line=solution.services?.[i-1];if(!line)continue;segments.add([a,b].sort().join(':')+':'+line);for(const id of [a,b]){if(!services.has(id))services.set(id,new Set());services.get(id).add(family(line));}}
 return {ids,segments,services};
}
export function gameMap({game,solution=null,connected=null,planner=false,selected=null,bounds=null,canvasWidth=950,canvasHeight=null,renderUnit=null,layoutBounds=null,positions=coords,includeBackground=true,showLabels=true,labelPlacements=null}){
 const guessed=new Map(game.guesses.map(x=>[x.id,x.status])),ended=game.status!=='playing',highlight=(planner||ended)&&solution?journeyHighlight(solution):null;
 const known=new Set([game.from,game.to,...(game.given??[]),...guessed.keys()]);if(ended&&solution)solution.path.forEach(id=>known.add(id));if(planner)stationIds.forEach(id=>known.add(id));
 const hintIds=new Set([...(game.initials??[]),...(game.hintStation?[game.hintStation]:[])]);for(const id of known)hintIds.delete(id);
 // Line run shows its whole route while playing. Only Start and End are named: stations to guess
 // are "?" nodes and the other route stations (given) are plain unnamed nodes.
 const lineRun=!!puzzleLines(game)&&!ended&&!!solution,unnamed=new Set(lineRun?game.given??[]:[]),blanks=lineRun?solution.path.filter(id=>!known.has(id)&&!hintIds.has(id)):[],routeEdges=new Set();if(lineRun)for(let i=1;i<solution.path.length;i++)routeEdges.add([solution.path[i-1],solution.path[i]].sort().join(':')+':'+solution.services[i-1]);
 const full=planner||game.hints>=2||ended,visible=full?new Set(stationIds.filter(id=>allowsStation(stations[id],game.excludeLRT))):new Set([...known,...hintIds]);
 const view=bounds??fitBounds(new Set([...known,...hintIds,...blanks]),planner),unit=renderUnit??Math.max(view[2]/Math.max(280,canvasWidth),canvasHeight?view[3]/Math.max(160,canvasHeight):0),font=12*unit,badgeHeight=13*unit;
 const solutionEdges=new Set();if(solution&&ended)for(let i=1;i<solution.path.length;i++)solutionEdges.add([solution.path[i-1],solution.path[i]].sort().join(':'));
 let html=`<svg id="rail-map" xmlns="http://www.w3.org/2000/svg" viewBox="${view.join(' ')}" aria-label="Singapore rail puzzle map. ${known.size} named stations revealed." role="group">${includeBackground?'<rect x="-2000" y="-2000" width="6000" height="6000" fill="#fff"/>'+ltaMap.background:''}<g class="rail-lines">`;
 const trackSegments=[];const edgeMarkup=[];const seen=new Set();for(const[a,list]of Object.entries(edges))for(const e of list){if(game.excludeLRT&&isLRTLine(e.line))continue;const key=[a,e.to].sort().join(':')+':'+e.line;if(seen.has(key))continue;seen.add(key);const shown=(known.has(a)&&known.has(e.to))||routeEdges.has(key),hintConnection=visible.has(a)&&visible.has(e.to)&&(hintIds.has(a)||hintIds.has(e.to));if(!full&&!shown&&!hintConnection)continue;if(!edgePath(a,e.to,e.line,positions))continue;const onSolution=highlight?highlight.segments.has(key):solutionEdges.has([a,e.to].sort().join(':')),colour=highlight?(onSolution?railColours[e.line]:'#bfc4c2'):(shown||hintConnection?railColours[e.line]:'#a6aaab');trackSegments.push(...pathSegments(edgePath(a,e.to,e.line,positions)));edgeMarkup.push({active:onSolution,svg:`<path data-edge="${key}" data-journey="${highlight?(onSolution?'active':'muted'):'none'}" d="${edgePath(a,e.to,e.line,positions)}" fill="none" stroke="${colour}" stroke-width="${(onSolution?4.2:shown?3.5:2)*unit}" stroke-linecap="round" stroke-linejoin="round" opacity="${highlight?(onSolution?'1':'.48'):shown?'1':hintConnection?'.55':'.32'}"/>`});}
 html+=edgeMarkup.sort((a,b)=>Number(a.active)-Number(b.active)).map(e=>e.svg).join('');
 html+='</g>';
 for(const id of visible){if(known.has(id)||hintIds.has(id)||blanks.includes(id))continue;const[x,y]=positions[id],i=stationIds.indexOf(id);html+=`<g class="anonymous-stop"${game.hints>=3&&!ended?` role="button" tabindex="0" data-hidden-index="${i}" aria-label="Reveal station initials"`:''}><rect x="${x-3.2*unit}" y="${y-2*unit}" width="${6.4*unit}" height="${4*unit}" rx="${1.2*unit}" fill="#fff" stroke="#a5aaab" stroke-width="${.8*unit}"/></g>`;}
 for(const id of unnamed){const[x,y]=positions[id],colour=railColours[solution.services[Math.max(0,solution.path.indexOf(id)-1)]]??'#718472';html+=`<g class="route-stop" data-route-station="true" aria-label="Route station"><rect x="${x-4*unit}" y="${y-4*unit}" width="${8*unit}" height="${8*unit}" rx="${1.6*unit}" fill="${colour}" stroke="#fff" stroke-width="${unit}"/></g>`;}
 for(const id of blanks){const[x,y]=positions[id],i=stationIds.indexOf(id),colour=railColours[solution.services[Math.max(0,solution.path.indexOf(id)-1)]]??'#718472',w=11*unit,h=11*unit;html+=`<g class="blank-stop" data-blank-station="true"${game.hints>=3?` role="button" tabindex="0" data-hidden-index="${i}" aria-label="Station to guess. Reveal initials"`:' aria-label="Station to guess"'}><rect x="${x-w/2}" y="${y-h/2}" width="${w}" height="${h}" rx="${2.4*unit}" fill="#fff" stroke="${colour}" stroke-width="${1.4*unit}"/><text class="map-code" x="${x}" y="${y+2.9*unit}" text-anchor="middle" font-size="${8*unit}" fill="${colour}">?</text></g>`;}
 // Same-line mode: hidden stations keep a line-coloured badge but no code text.
 const hidden=id=>hidesStationCode(game,id),codesOf=id=>puzzleCodes(game,id,stationCodes(stations[id],game.excludeLRT));
 const layout=layoutStations([...known,...hintIds].filter(id=>!unnamed.has(id)),{from:game.from,to:game.to,selected,hintIds,unit,view:layoutBounds??view,positions,excludeLRT:game.excludeLRT,emphasisIds:highlight?.ids??new Set(),codesOf,trackSegments,labelPlacements,sourceBadges:positions===coords,flexibleLabels:true,obstacles:[...blanks,...unnamed].map(id=>{const[x,y]=positions[id];return[x-5.5*unit,y-5.5*unit,11*unit,11*unit];})});
 if(!showLabels)for(const r of layout){r.nameBox=null;r.compact=true;r.endpointBox=null;}
 html+=`<g class="station-layer" data-deferred-labels="${showLabels?layout.filter(r=>r.inView&&!r.nameBox).length:0}">`;
 for(const r of layout){const {id,x,y,hintOnly,endpoint,textLines,codeWidths,codeGaps,barWidth,badgeBox,compact,nameBox,side}=r,s={...stations[id],codes:codesOf(id)},muted=!!highlight&&!highlight.ids.has(id);
 html+=`<g data-station-id="${id}" data-journey="${highlight?(muted?'muted':'active'):'none'}" class="named-stop map-station ${selected===id?'focused-stop':''}"${!hintOnly?` role="button" tabindex="0" data-known-index="${stationIds.indexOf(id)}" aria-label="${esc(s.name)}${hidden(id)?'':' · '+esc(s.codes.join(' / '))}${endpoint?', '+endpoint:''}${unpaidTransfers[id]?', Tap out to transfer':''}"`:''}>`;
 if(r.codePoints&&!compact&&r.codePoints.length>1){for(let i=1;i<r.codePoints.length;i++){if(unpaidTransfers[id])html+=`<g class="unpaid-transfer-connector" data-transfer-station="${id}">`;html+=`<path class="station-interchange-link" d="M${r.codePoints[i-1]} L${r.codePoints[i]}" stroke="${muted?'#c4c9c6':'#718472'}" stroke-width="${1.5*unit}" fill="none"/>`;if(unpaidTransfers[id])html+='</g>';}}

 if(selected===id)html+=`<rect class="station-focus" x="${badgeBox[0]-2*unit}" y="${badgeBox[1]-2*unit}" width="${badgeBox[2]+4*unit}" height="${badgeBox[3]+4*unit}" rx="${3*unit}" fill="none" stroke="#cfb778" stroke-width="${unit}"/>`;
 if(compact){html+=`<circle class="compact-station" cx="${x}" cy="${y}" r="${2.3*unit}" fill="${muted?'#bfc4c2':hintOnly?'#dba53d':railColours[[...(highlight?.services.get(id)??[])][0]??s.lines[0]]}" stroke="#fff" stroke-width="${unit}"/>`;}
 else if(hintOnly){html+=`<rect x="${x-barWidth/2}" y="${y-badgeHeight/2}" width="${barWidth}" height="${badgeHeight}" rx="${3*unit}" fill="#e9ba59"/><text class="map-code" x="${x}" y="${y+3*unit}" text-anchor="middle" fill="#34270c" font-size="${9*unit}">?</text>`;}
 else if(r.sourceBadgeData?.every(Boolean)){for(let i=0;i<r.sourceBadgeData.length;i++){const b=r.sourceBadgeData[i],c=s.codes[i],prefix=c.match(/^[A-Z]+/)[0],colour=muted?'#bfc4c2':railColours[prefix]??'#718472';html+=`<rect data-code="${c}" data-journey="${highlight?(muted?'muted':'active'):'none'}" class="station-code-block" x="${b.box[0]}" y="${b.box[1]}" width="${b.box[2]}" height="${b.box[3]}" rx="${b.box[3]*.2}" fill="${colour}"/><text class="map-code" x="${b.x}" y="${b.y}" font-size="${b.size}" fill="${prefix==='CC'||prefix==='CE'?'#272212':'#fff'}">${hidden(id)?'':esc(b.text)}</text>`;}}
 else{let bx=x-barWidth/2;for(let i=0;i<s.codes.length;i++){if(r.codePoints)bx=r.codePoints[i][0]-codeWidths[i]/2;const c=s.codes[i],prefix=c.match(/^[A-Z]+/)[0],badgeActive=!highlight||highlight.ids.has(id),colour=badgeActive?(railColours[prefix]??'#718472'):'#bfc4c2';html+=`<rect data-code="${c}" data-journey="${highlight?(badgeActive?'active':'muted'):'none'}" class="station-code-block" x="${bx}" y="${y-badgeHeight/2}" width="${codeWidths[i]+.2*unit}" height="${badgeHeight}" rx="${2.4*unit}" fill="${colour}"/><text class="map-code" x="${bx+codeWidths[i]/2}" y="${y+3*unit}" text-anchor="middle" font-size="${8.7*unit}" fill="${!badgeActive?'#f8f9f8':prefix==='CC'||prefix==='CE'?'#272212':'#fff'}">${hidden(id)?'':esc(c)}</text>`;bx+=codeWidths[i];if(codeGaps[i]){const end=bx+codeGaps[i],middle=(bx+end)/2,nextPrefix=s.codes[i+1].match(/^[A-Z]+/)[0],rightColour=badgeActive?railColours[nextPrefix]:'#bfc4c2';html+=`<g class="unpaid-transfer-connector" data-transfer-station="${id}" aria-hidden="true"><path d="M${bx},${y} H${end}" fill="none" stroke="#fff" stroke-width="${5*unit}"/><path d="M${bx},${y} H${middle}" fill="none" stroke="${colour}" stroke-width="${3*unit}"/><path d="M${middle},${y} H${end}" fill="none" stroke="${rightColour}" stroke-width="${3*unit}"/></g>`;bx=end;}}}
 // LTA's official label placement needs no invented dotted leaders.
 // Geographic labels may use a short guide starting outside the badge, never a long tether.
 if(nameBox&&positions!==coords){const cx=badgeBox[0]+badgeBox[2]/2,cy=badgeBox[1]+badgeBox[3]/2,tx=Math.max(nameBox[0],Math.min(cx,nameBox[0]+nameBox[2])),ty=Math.max(nameBox[1],Math.min(cy,nameBox[1]+nameBox[3])),dx=tx-cx,dy=ty-cy,d=Math.hypot(dx,dy),edge=Math.min(dx?badgeBox[2]/2/Math.abs(dx):Infinity,dy?badgeBox[3]/2/Math.abs(dy):Infinity)*d,start=edge+2*unit,length=Math.min(8*unit,d-start-2*unit);if(length>2*unit)html+=`<path class="station-label-guide" data-label-guide="${id}" d="M${cx+dx/d*start},${cy+dy/d*start} L${cx+dx/d*(start+length)},${cy+dy/d*(start+length)}" fill="none" stroke="#909b96" stroke-width="${.6*unit}" stroke-dasharray="${unit} ${2*unit}" pointer-events="none"/>`;}

 if(nameBox&&r.sourceLabel){for(const run of r.sourceLabel.runs)html+=`<text class="station-label" data-label-id="${id}" x="${run.x}" y="${run.y}" font-size="${run.size}" fill="${muted?'#929a96':'#242521'}">${esc(hintOnly?initials(stations[id].name):run.text)}</text>`;}
 else if(nameBox){const lx=side==='left'?nameBox[0]+nameBox[2]:side==='center'?nameBox[0]+nameBox[2]/2:nameBox[0],ly=nameBox[1]+font*.83;html+=`<text class="station-label" data-label-id="${id}" x="${lx}" y="${ly}" text-anchor="${side==='left'?'end':side==='center'?'middle':'start'}" font-size="${font}" fill="${muted?'#929a96':'#242521'}">${textLines.map((line,i)=>`<tspan x="${lx}" dy="${i?font*1.12:0}">${esc(line)}</tspan>`).join('')}</text>`;}
 if(r.endpointBox)html+=`<text class="endpoint-label" x="${x}" y="${r.endpointBox[1]+7*unit}" font-size="${8*unit}" text-anchor="middle" fill="${endpoint==='START'?'#ce5684':'#10877e'}">${endpoint}</text>`;
 html+='</g>';
 }
 html+='</g>';
 return html+'</svg>';
}
