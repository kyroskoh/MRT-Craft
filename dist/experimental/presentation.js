import {touchesTrack} from '../label-clearance.js';
import {stationCodes} from '../transit-filter.js';
import {separatesBadges,unpaidTransfer,unpaidTransferNote} from '../transfers.js';
import {ltaMap} from '../lta-map-data.js';
import {geographicStations} from '../geo-stations.js';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const families={NSL:'NS',EWL:'EW',CGL:'CG',NEL:'NE',CCL:'CC',DTL:'DT',TEL:'TE',BPLRT:'BP',SKLRT:'SE',PGLRT:'PE'};
export function vectorPositions(pack){const anchors=pack.stations.filter(s=>ltaMap.coords[s.id.slice(3)]&&geographicStations[s.id.slice(3)]);return Object.fromEntries(pack.stations.map(s=>{const exact=ltaMap.coords[s.id.slice(3)];if(exact)return[s.id,[...exact]];const reviewed=s.codes.map(code=>ltaMap.codeAnchors[code]).filter(Boolean);if(reviewed.length)return[s.id,[reviewed.reduce((n,p)=>n+p[0],0)/reviewed.length,reviewed.reduce((n,p)=>n+p[1],0)/reviewed.length]];const nearest=anchors.map(a=>({a,d:(a.lon-s.lon)**2+(a.lat-s.lat)**2})).sort((a,b)=>a.d-b.d).slice(0,5);let total=0,x=0,y=0;for(const {a,d}of nearest){const w=1/Math.max(d,.000001),p=ltaMap.coords[a.id.slice(3)];total+=w;x+=(p[0]+(s.lon-a.lon)*2400)*w;y+=(p[1]-(s.lat-a.lat)*3000)*w;}return[s.id,[x/total,y/total]];}));}
export function vectorPath(edge,positions){const a=edge.a.slice(3),b=edge.b.slice(3),key=[a,b].sort().join(':')+':'+families[edge.line];return ltaMap.segments[key]??`M${positions[edge.a]} L${positions[edge.b]}`;}
export const baseSize=ltaMap.pageSize;
const codeFamilies={NS:'NSL',EW:'EWL',CG:'CGL',NE:'NEL',CC:'CCL',CE:'CCL',DT:'DTL',TE:'TEL',BP:'BPLRT',SE:'SKLRT',SW:'SKLRT',STC:'SKLRT',PE:'PGLRT',PW:'PGLRT',PTC:'PGLRT',JE:'JRL',JS:'JRL',JW:'JRL',CR:'CRL',CP:'CRL'};
const palette={NSL:'#d42e12',EWL:'#009645',CGL:'#009645',NEL:'#9900aa',CCL:'#fa9e0d',DTL:'#005ec4',TEL:'#9d5b25',BPLRT:'#718472',SKLRT:'#718472',PGLRT:'#718472'};
export function lineColour(line,network){return palette[line]??network.lines[line]?.color??'#718472';}
export function codeColour(code,network){const prefix=code.match(/^[A-Z]+/)?.[0];return lineColour(codeFamilies[prefix]??prefix,network);}
export function routeMarkup(route,network,{excludeLRT=false}={}){return `<ol class="journey-stations" aria-label="Journey stations in travel order">${route.path.map((id,i)=>{const s={...network.stations[id],codes:stationCodes(network.stations[id],excludeLRT)},arrival=route.services[i-1],departure=route.services[i],colour=lineColour(departure??arrival,network);return `<li class="journey-station" style="--journey-line:${colour}"><span class="journey-stop"><span class="journey-codes">${s.codes.map((code,n)=>`${separatesBadges(id.slice(3),s.codes[n-1],code)?`<span class="journey-transfer-link" role="img" aria-label="Tap out to transfer" style="--transfer-first:${codeColour(s.codes[n-1],network)};--transfer-second:${codeColour(code,network)}"></span>`:''}<span class="journey-code" style="--badge-line:${codeColour(code,network)}">${esc(code)}</span>`).join('')}</span><span class="journey-name">${esc(s.name)}</span></span>${arrival&&departure&&arrival!==departure?`<span class="journey-change">Change from ${esc(arrival)} to ${esc(departure)}</span>`:''}${unpaidTransfer(id.slice(3),families[arrival],families[departure])?`<span class="journey-unpaid-note">${unpaidTransferNote}</span>`:''}${s.tier!=='existing'?'<span class="journey-change">Unofficial scenario · subject to change</span>':''}</li>`;}).join('')}</ol>`;}

// Each service joins its own badge anchor, rather than the physical-station centroid.
export function vectorGeometry(pack,positions){
 const ports=Object.fromEntries(pack.stations.map(s=>{const services=[...new Set(pack.edges.filter(e=>e.a===s.id||e.b===s.id).map(e=>e.line))];return[s.id,services.map((line,i)=>{const codes=s.codes.filter(c=>(codeFamilies[c.match(/^[A-Z]+/)?.[0]]??c.match(/^[A-Z]+/)?.[0])===line),anchor=codes.map(c=>ltaMap.codeAnchors[c]).find(Boolean),p=positions[s.id];return{line,codes,point:anchor?[...anchor]:[p[0]+(services.length>1?(i-(services.length-1)/2)*14:0),p[1]]};})];}));
 const paths=pack.edges.map(e=>{const a=ports[e.a].find(p=>p.line===e.line).point,b=ports[e.b].find(p=>p.line===e.line).point,original=ltaMap.segments[[e.a.slice(3),e.b.slice(3)].sort().join(':')+':'+families[e.line]];
 if(original){const values=original.match(/-?\d+(?:\.\d+)?/g).map(Number),start=values.slice(0,2),end=values.slice(-2),distance=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);const [first,last]=distance(start,a)+distance(end,b)<=distance(start,b)+distance(end,a)?[a,b]:[b,a];return `M${first} L${start} ${original.replace(/^M[^L]+/,'')} L${last}`;}
 const dx=b[0]-a[0],dy=b[1]-a[1],diagonal=Math.min(Math.abs(dx),Math.abs(dy)),corner=Math.abs(dx)>Math.abs(dy)?[b[0]-Math.sign(dx)*diagonal,a[1]]:[a[0],b[1]-Math.sign(dy)*diagonal];return `M${a} L${corner} L${b}`;
 });return{ports,paths};
}
export function lineBadgeLabel(id){return id==='CGL'?'EWL':id==='BPLRT'?'BPLRT':id==='SKLRT'?'SKLRT':id==='PGLRT'?'PGLRT':id;}

export function coordinateDetails(station){const estimated=station.coordinateStatus==='estimated'||station.tier!=='existing';return `WGS84 (EPSG:4326) · latitude ${Number(station.lat).toFixed(estimated?3:5)}, longitude ${Number(station.lon).toFixed(estimated?3:5)} · ${estimated?'Estimated model location, not officially confirmed; subject to change':'Representative station point'}`;}

const overlap=(a,b)=>a[0]<b[0]+b[2]&&a[0]+a[2]>b[0]&&a[1]<b[1]+b[3]&&a[1]+a[3]>b[1];
export function layoutScenarioLabels({stations,positions,ports,known,hintIds,from,to,unit,view,trackSegments=[]}){
 const rows=stations.map(s=>{const endpoint=s.id===from?'START':s.id===to?'END':null,shown=known.has(s.id),hint=hintIds.has(s.id),p=positions[s.id],badges=ports[s.id].map(port=>{const w=(port.codes.join('/').length*6.2+7)*unit;return[port.point[0]-w/2,port.point[1]-8*unit,w,16*unit];});return{s,endpoint,shown,hint,p,badges,compact:false};});
 for(const r of rows)for(const q of rows)for(let i=0;i<r.badges.length;i++)for(let j=0;j<q.badges.length;j++)if((r!==q||i!==j)&&overlap(r.badges[i],q.badges[j]))r.compact=true;
 const occupied=[];for(const r of rows){r.badgeBoxes=ports[r.s.id].map((p,i)=>r.shown&&!r.compact?r.badges[i]:[p.point[0]-4*unit,p.point[1]-4*unit,8*unit,8*unit]);occupied.push(...r.badgeBoxes);}
 const inside=b=>b[0]>=view[0]+5*unit&&b[1]>=view[1]+5*unit&&b[0]+b[2]<=view[0]+view[2]-5*unit&&b[1]+b[3]<=view[1]+view[3]-5*unit;
 const ordered=[...rows].sort((a,b)=>Number(!!b.endpoint)-Number(!!a.endpoint)||Number(b.shown)-Number(a.shown)||a.s.name.localeCompare(b.s.name));
 for(const r of ordered){if(!r.shown&&!r.hint)continue;if(!r.endpoint&&ordered.some(q=>q.labelBox&&Math.hypot(q.p[0]-r.p[0],q.p[1]-r.p[1])<44*unit))continue;const raw=r.shown?r.s.name:r.s.name.split(/[\s-]+/).map(w=>w[0]).join(''),words=raw.split(' '),textLines=[];for(const word of words){if(textLines.length&&textLines.at(-1).length+word.length+1<=19)textLines[textLines.length-1]+=' '+word;else if(word.length>19){for(let i=0;i<word.length;i+=19)textLines.push(word.slice(i,i+19));}else textLines.push(word);}const textWidth=Math.max(...textLines.map(s=>s.length))*7.4*unit+4*unit,codeWidth=r.shown&&r.compact?(r.s.codes.join(' / ').length*6.2+6)*unit:0,width=Math.max(textWidth,codeWidth,r.endpoint?44*unit:0),height=(textLines.length*14+(codeWidth?13:0)+(r.endpoint?14:0)+4)*unit;
 const left=Math.min(...r.badgeBoxes.map(b=>b[0])),right=Math.max(...r.badgeBoxes.map(b=>b[0]+b[2])),top=Math.min(...r.badgeBoxes.map(b=>b[1])),bottom=Math.max(...r.badgeBoxes.map(b=>b[1]+b[3])),cx=r.p[0],cy=r.p[1];const candidates=[];
 for(let ring=0;ring<5;ring++){const gap=(6+ring*16)*unit;candidates.push([right+gap,cy-height/2,width,height],[left-gap-width,cy-height/2,width,height],[cx-width/2,top-gap-height,width,height],[cx-width/2,bottom+gap,width,height],[right+gap,top-height-gap,width,height],[left-width-gap,top-height-gap,width,height],[right+gap,bottom+gap,width,height],[left-width-gap,bottom+gap,width,height]);}
 const box=candidates.find(b=>inside(b)&&!touchesTrack(b,trackSegments,5*unit)&&!occupied.some(o=>overlap(b,o)));r.textLines=textLines;r.labelBox=box??null;r.codeRow=!!codeWidth;if(box){occupied.push(box);let y=box[1];if(r.endpoint){r.endpointBox=[box[0],y,width,13*unit];y+=14*unit;}if(codeWidth){r.codeBox=[box[0],y,width,12*unit];y+=13*unit;}r.nameBox=[box[0],y,width,textLines.length*14*unit];}
 }return rows;
}

export const vectorBackground=ltaMap.background;
