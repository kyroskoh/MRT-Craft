import {allowsStation} from './transit-filter.js';
import {unpaidTransfers,unpaidTransferNote} from './transfers.js?v=2.17.3';
import {stations,edges} from './network.js?v=2.17.3';
import {gameMap,coords,stationAtIndex} from './map.js?v=2.17.3';
import {hidesStationCode,puzzleCodes} from './puzzle.js?v=2.17.3';
import {ltaMap} from './lta-map-data.js?v=2.17.3';
import {geographicStations} from './geo-stations.js?v=2.17.3';
const L=window.L;
const escapeText=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Web Mercator is only used for the geographic view. Its inputs remain WGS84 lon/lat.
const geoScale=5000;
const project=({lat,lon})=>{const sin=Math.sin(lat*Math.PI/180);return[(lon+180)/360*256,(.5-Math.log((1+sin)/(1-sin))/(4*Math.PI))*256];};
const projected=Object.fromEntries(Object.entries(geographicStations).map(([id,p])=>[id,project(p)]));
const minX=Math.min(...Object.values(projected).map(p=>p[0])),minY=Math.min(...Object.values(projected).map(p=>p[1]));
const geoPositions=Object.fromEntries(Object.entries(projected).map(([id,p])=>[id,[(p[0]-minX)*geoScale,(p[1]-minY)*geoScale]]));
const geoWorld=[0,0,Math.max(...Object.values(geoPositions).map(p=>p[0])),Math.max(...Object.values(geoPositions).map(p=>p[1]))];
export class PuzzleMap {
 constructor(host,{mode='official',onKnown=()=>{},onInitials=()=>{},onLabelCount=()=>{}}={}){this.host=host;this.onKnown=onKnown;this.onInitials=onInitials;this.onLabelCount=onLabelCount;this.manual=false;this.context='';this.labelPlacements=new Map();this.mode=mode;this.create();}
 create(){
  this.host.replaceChildren();this.map=L.map(this.host,{crs:this.mode==='official'?L.CRS.Simple:L.CRS.EPSG3857,minZoom:this.mode==='official'?-6:10,maxZoom:this.mode==='official'?1.5:19,zoomControl:false,zoomSnap:.25,zoomDelta:this.mode==='official'?.25:.5,dragging:true,touchZoom:true,scrollWheelZoom:true,doubleClickZoom:true,boxZoom:true,keyboard:true,inertia:true,attributionControl:true});
  this.map.attributionControl.setPrefix('<a href="https://leafletjs.com" target="_blank" rel="noreferrer">Leaflet</a>');L.control.zoom({position:'topright'}).addTo(this.map);
  const world=this.mode==='official'?[0,0,...ltaMap.pageSize]:geoWorld;this.world=world;this.positions=this.mode==='official'?coords:geoPositions;
  this.overlayBounds=L.latLngBounds(this.worldToLatLng([world[0],world[1]+world[3]]),this.worldToLatLng([world[0]+world[2],world[1]]));
  if(this.mode==='official'){L.imageOverlay('./assets/official-lta-base.svg',this.overlayBounds,{interactive:false,attribution:'Base © 2026 LTA · adapted for puzzle'}).addTo(this.map);}
  else{L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> · points: URA / LTA'}).addTo(this.map);}
  this.map.on('dragstart',()=>this.manual=true);this.map.on('zoomstart',()=>{if(!this.programmatic)this.manual=true;});this.map.on('moveend zoomend',()=>this.scheduleDraw());
  this.resize=new ResizeObserver(()=>{this.map.invalidateSize({pan:false});this.updateOverviewLimit();if(this.data&&!this.manual)this.fit();this.scheduleDraw();});this.resize.observe(this.host);
 }
 worldToLatLng(p){if(this.mode==='official')return L.latLng(-p[1],p[0]);return this.map.unproject(L.point(p[0]/geoScale+minX,p[1]/geoScale+minY),0);}
 latLngToWorld(p){if(this.mode==='official')return[p.lng,-p.lat];const q=this.map.project(p,0);return[(q.x-minX)*geoScale,(q.y-minY)*geoScale];}
 setMode(mode){if(mode===this.mode)return;const previous=this.context;this.resize.disconnect();cancelAnimationFrame(this.frame);this.map.remove();this.mode=mode;this.labelPlacements.clear();this.overlay=null;this.manual=false;this.create();this.context=previous;if(this.data){this.fit();this.draw();}}
 update(data){const changed=this.context!==data.contextKey;this.context=data.contextKey;this.data=data;if(changed){this.labelPlacements.clear();this.manual=false;this.fit();}else if(!this.manual)this.fit();this.draw();}
 updateOverviewLimit(){if(this.mode!=='official')return;const previous=this.programmatic;this.programmatic=true;const [x,y,w,h]=ltaMap.bounds;this.overviewBounds=L.latLngBounds(this.worldToLatLng([x,y+h]),this.worldToLatLng([x+w,y]));const zoom=this.map.getBoundsZoom(this.overviewBounds,false,L.point(48,48));this.map.setMinZoom(Math.min(1.5,Math.floor(zoom*4)/4));this.programmatic=previous;}
 fit(){if(!this.data)return;if(this.mode==='official'){this.programmatic=true;this.updateOverviewLimit();this.map.fitBounds(this.overviewBounds,{padding:[24,24],maxZoom:1.5,animate:false});this.programmatic=false;return;}const {game:g,solution,planner}=this.data,known=new Set([g.from,g.to,...(g.given??[]),...(g.lines&&g.status==='playing'&&solution?solution.path:[]),...g.guesses.map(x=>x.id),...(g.initials??[]),...(g.hintStation?[g.hintStation]:[])]);if(g.status!=='playing'&&solution)solution.path.forEach(id=>known.add(id));const full=!planner&&g.status==='playing'&&g.hints>=2;const points=(planner||g.status!=='playing')&&solution?solution.path:full?Object.keys(this.positions):[...known];const latlngs=points.filter(id=>this.positions[id]&&allowsStation(stations[id],g.excludeLRT)).map(id=>this.worldToLatLng(this.positions[id]));if(!latlngs.length)return;this.programmatic=true;this.map.fitBounds(L.latLngBounds(latlngs),{paddingTopLeft:[70,42],paddingBottomRight:[70,42],maxZoom:this.mode==='official'?.5:15,animate:false});this.programmatic=false;}
 reset(){this.manual=false;this.fit();this.draw();}
 focus(id){if(!this.positions[id])return;this.manual=true;this.map.setView(this.worldToLatLng(this.positions[id]),Math.max(this.map.getZoom(),this.mode==='official'?1:16),{animate:false});this.draw();}
 zoom(delta){this.manual=true;this.map.setZoom(this.map.getZoom()+delta);}
 scheduleDraw(){cancelAnimationFrame(this.frame);this.frame=requestAnimationFrame(()=>this.draw());}
 draw(){
  if(!this.data||!this.map._loaded)return;const bounds=this.map.getBounds(),nw=this.latLngToWorld(bounds.getNorthWest()),se=this.latLngToWorld(bounds.getSouthEast()),layoutBounds=[nw[0],nw[1],se[0]-nw[0],se[1]-nw[1]],size=this.map.getSize(),unit=layoutBounds[2]/Math.max(1,size.x);
  const showLabels=this.map.getZoom()>=(this.mode==='official'?-1:13);
  const markup=gameMap({...this.data,showLabels,labelPlacements:this.labelPlacements,bounds:this.world,layoutBounds,positions:this.positions,renderUnit:unit,includeBackground:false,canvasWidth:size.x,canvasHeight:size.y});const svg=new DOMParser().parseFromString(markup,'image/svg+xml').documentElement;
  if(this.overlay)this.map.removeLayer(this.overlay);this.overlay=L.svgOverlay(svg,this.overlayBounds,{interactive:true}).addTo(this.map);
  svg.querySelectorAll('[data-known-index]').forEach(el=>{const select=e=>{if(this.map.dragging.moved())return;L.DomEvent.stopPropagation(e);const id=stationAtIndex(el.dataset.knownIndex);this.onKnown(id);const pos=this.positions[id];L.popup({autoPan:false}).setLatLng(this.worldToLatLng(pos)).setContent(`<strong>${escapeText(stations[id].name)}</strong>${hidesStationCode(this.data?.game,id)?'':'<br>'+escapeText(puzzleCodes(this.data?.game,id,stations[id].codes).join(' / '))}${unpaidTransfers[id]?'<br><span class="transfer-popup-note">'+unpaidTransferNote+'</span>':''}`).openOn(this.map);};L.DomEvent.on(el,'click',select);el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();select(e);}};});
  svg.querySelectorAll('[data-hidden-index]').forEach(el=>{const reveal=e=>{if(this.map.dragging.moved())return;L.DomEvent.stopPropagation(e);this.onInitials(stationAtIndex(el.dataset.hiddenIndex));};L.DomEvent.on(el,'click',reveal);el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();reveal(e);}};});
  this.onLabelCount(Number(svg.querySelector('[data-deferred-labels]')?.dataset.deferredLabels??0));
 }
}
