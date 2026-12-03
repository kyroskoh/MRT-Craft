export const version='SG-2026-12-03';
export const lines={
NS:{name:'North–South',color:'#e95460',minutes:2.6,codes:[1,2,3,4,5,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28],names:'Jurong East|Bukit Batok|Bukit Gombak|Choa Chu Kang|Yew Tee|Kranji|Marsiling|Woodlands|Admiralty|Sembawang|Canberra|Yishun|Khatib|Yio Chu Kang|Ang Mo Kio|Bishan|Braddell|Toa Payoh|Novena|Newton|Orchard|Somerset|Dhoby Ghaut|City Hall|Raffles Place|Marina Bay|Marina South Pier'},
EW:{name:'East–West',color:'#25a985',minutes:2.5,start:1,names:'Pasir Ris|Tampines|Simei|Tanah Merah|Bedok|Kembangan|Eunos|Paya Lebar|Aljunied|Kallang|Lavender|Bugis|City Hall|Raffles Place|Tanjong Pagar|Outram Park|Tiong Bahru|Redhill|Queenstown|Commonwealth|Buona Vista|Dover|Clementi|Jurong East|Chinese Garden|Lakeside|Boon Lay|Pioneer|Joo Koon|Gul Circle|Tuas Crescent|Tuas West Road|Tuas Link'},
CG:{name:'Airport shuttle',color:'#25a985',minutes:4,start:0,names:'Tanah Merah|Expo|Changi Airport'},
NE:{name:'North East',color:'#a774da',minutes:2.4,codes:[1,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18],names:'HarbourFront|Outram Park|Chinatown|Clarke Quay|Dhoby Ghaut|Little India|Farrer Park|Boon Keng|Potong Pasir|Woodleigh|Serangoon|Kovan|Hougang|Buangkok|Sengkang|Punggol|Punggol Coast'},
CC:{name:'Circle',color:'#e6ae39',minutes:2.1,codes:[4,5,6,7,8,9,10,11,12,13,14,15,16,17,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34],loop:true,names:'Promenade|Nicoll Highway|Stadium|Mountbatten|Dakota|Paya Lebar|MacPherson|Tai Seng|Bartley|Serangoon|Lorong Chuan|Bishan|Marymount|Caldecott|Botanic Gardens|Farrer Road|Holland Village|Buona Vista|one-north|Kent Ridge|Haw Par Villa|Pasir Panjang|Labrador Park|Telok Blangah|HarbourFront|Keppel|Cantonment|Prince Edward Road|Marina Bay|Bayfront'},
CE:{name:'Circle branch',color:'#e6ae39',minutes:2.1,codes:[1,2,3,4],names:'Dhoby Ghaut|Bras Basah|Esplanade|Promenade'},
DT:{name:'Downtown',color:'#5986ed',minutes:2.2,start:1,names:'Bukit Panjang|Cashew|Hillview|Hume|Beauty World|King Albert Park|Sixth Avenue|Tan Kah Kee|Botanic Gardens|Stevens|Newton|Little India|Rochor|Bugis|Promenade|Bayfront|Downtown|Telok Ayer|Chinatown|Fort Canning|Bencoolen|Jalan Besar|Bendemeer|Geylang Bahru|Mattar|MacPherson|Ubi|Kaki Bukit|Bedok North|Bedok Reservoir|Tampines West|Tampines|Tampines East|Upper Changi|Expo'},
TE:{name:'Thomson–East Coast',color:'#bb9278',minutes:2.5,codes:[1,2,3,4,5,6,7,8,9,11,12,13,14,15,16,17,18,19,20,22,23,24,25,26,27,28,29],names:'Woodlands North|Woodlands|Woodlands South|Springleaf|Lentor|Mayflower|Bright Hill|Upper Thomson|Caldecott|Stevens|Napier|Orchard Boulevard|Orchard|Great World|Havelock|Outram Park|Maxwell|Shenton Way|Marina Bay|Gardens by the Bay|Tanjong Rhu|Katong Park|Tanjong Katong|Marine Parade|Marine Terrace|Siglap|Bayshore'},
BP:{name:'Bukit Panjang LRT',color:'#83aaa3',minutes:1.8,start:1,names:'Choa Chu Kang|South View|Keat Hong|Teck Whye|Phoenix|Bukit Panjang|Petir|Pending|Bangkit|Fajar|Segar|Jelapang|Senja'},
SE:{name:'Sengkang East LRT',color:'#83aaa3',minutes:1.6,start:0,loop:true,names:'Sengkang|Compassvale|Rumbia|Bakau|Kangkar|Ranggung'},
SW:{name:'Sengkang West LRT',color:'#83aaa3',minutes:1.6,start:0,loop:true,names:'Sengkang|Cheng Lim|Farmway|Kupang|Thanggam|Fernvale|Layar|Tongkang|Renjong'},
PE:{name:'Punggol East LRT',color:'#83aaa3',minutes:1.6,start:0,loop:true,names:'Punggol|Cove|Meridian|Coral Edge|Riviera|Kadaloor|Oasis|Damai'},
PW:{name:'Punggol West LRT',color:'#83aaa3',minutes:1.6,codes:[0,1,2,3,4,5,6,7],loop:true,names:'Punggol|Sam Kee|Teck Lee|Punggol Point|Samudera|Nibong|Sumang|Soo Teck'}
};
export const stations={};export const edges={};
export const idOf=n=>n.toLowerCase().replace(/[^a-z0-9]/g,'');
for(const [key,l] of Object.entries(lines)){l.stations=l.names.split('|').map((name,i)=>{let id=idOf(name);stations[id]??={id,name,codes:[],lines:[]};stations[id].codes.push(key+(l.codes?.[i]??i+l.start));stations[id].lines.push(key);edges[id]??=[];return id});for(let i=1;i<l.stations.length;i++)link(l.stations[i-1],l.stations[i],key);if(l.loop)link(l.stations.at(-1),l.stations[0],key);}
function link(a,b,line){for(const [x,y] of [[a,b],[b,a]])edges[x].push({to:y,line,minutes:lines[line].minutes});}
// Bukit Panjang loop closes back to the branch junction.
link(idOf('Senja'),idOf('Bukit Panjang'),'BP');
// Canonical Circle Line station codes, including the Dhoby Ghaut branch.
for(const [name,code] of [['Dhoby Ghaut','CC1'],['Bras Basah','CC2'],['Esplanade','CC3'],['Promenade','CC4'],['Bayfront','CE1'],['Marina Bay','CE2']]){const s=stations[idOf(name)];s.codes=s.codes.filter(c=>!/^CE|^CC/.test(c));s.codes.push(code);}
for(const s of Object.values(stations))s.codes=s.codes.filter(c=>!['CG0','SE0','SW0','PE0','PW0'].includes(c));
stations.sengkang.codes.push('STC');stations.punggol.codes.push('PTC');
export function search(q){q=q.trim().toLowerCase().replace(/\s+/g,' ');return Object.values(stations).filter(s=>!q||s.name.toLowerCase().includes(q)||s.codes.some(c=>c.toLowerCase().startsWith(q))).sort((a,b)=>Number(!a.codes.some(c=>c.toLowerCase()===q))-Number(!b.codes.some(c=>c.toLowerCase()===q))||Number(!a.name.toLowerCase().startsWith(q))-Number(!b.name.toLowerCase().startsWith(q))||a.name.localeCompare(b.name));}
export const family=l=>l==='CE'?'CC':l;
export function solve(from,to,objective='stops',via=null,options={}){
 if(via&&!stations[via])return null;
 if(!stations[from]||!stations[to])return null;
 const queue=[{at:from,viaDone:!via||from===via,line:'',stops:0,transfers:0,time:0,path:[from],services:[]}],best=new Map();
 const cost=s=>objective==='transfers'?[s.transfers,s.time,s.stops]:objective==='time'?[s.time,s.transfers,s.stops]:[s.stops,s.transfers,s.time];
 const compare=(a,b)=>{const x=cost(a),y=cost(b);return x[0]-y[0]||x[1]-y[1]||x[2]-y[2]};
 while(queue.length){queue.sort(compare);const s=queue.shift(),key=s.at+':'+s.line+':'+s.viaDone;if(best.has(key)&&compare(best.get(key),s)<=0)continue;best.set(key,s);if(s.at===to&&s.viaDone)return s;for(const e of edges[s.at]){if(options.allowed&&!options.allowed.has(e.to))continue;if(options.beforeViaAllowed&&!s.viaDone&&!options.beforeViaAllowed.has(e.to))continue;const change=!!s.line&&family(s.line)!==family(e.line);queue.push({at:e.to,viaDone:s.viaDone||e.to===via,line:e.line,stops:s.stops+1,transfers:s.transfers+Number(change),time:s.time+e.minutes+(change?7:!s.line?3:0),path:[...s.path,e.to],services:[...s.services,e.line]});}}
 return null;
}
export function evaluate(path,objective='stops'){
 if(!path.length)return null;let states=[{line:'',stops:0,transfers:0,time:0,services:[]}];
 for(let i=1;i<path.length;i++){const next=[];for(const e of edges[path[i-1]]??[])if(e.to===path[i])for(const s of states){let change=!!s.line&&family(s.line)!==family(e.line);next.push({line:e.line,stops:s.stops+1,transfers:s.transfers+Number(change),time:s.time+e.minutes+(change?7:!s.line?3:0),services:[...s.services,e.line]});}if(!next.length)return null;const best=new Map();for(const s of next){let v=objective==='transfers'?s.transfers*100000+s.time:objective==='time'?s.time:s.stops*100000+s.transfers*1000+s.time;if(!best.has(s.line)||v<best.get(s.line).v)best.set(s.line,{...s,v});}states=[...best.values()];}
 return states.sort((a,b)=>objective==='transfers'?a.transfers-b.transfers||a.time-b.time:objective==='time'?a.time-b.time:a.stops-b.stops||a.transfers-b.transfers||a.time-b.time)[0];
}
