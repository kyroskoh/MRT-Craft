export const objectives=['stops','transfers','time'];
// Schema v2: each date has exactly one start/destination pair, shared by every objective.
export const dailySchemaVersion=2;
const dateOk=d=>/^\d{4}-\d{2}-\d{2}$/.test(d)&&new Date(d+'T00:00:00Z').toISOString().slice(0,10)===d;
// Upgrades a v1 manifest (three per-objective pairs) to v2, keeping each date's shortest-stations pair.
export function upgradeDailyData(data){if(data?.schemaVersion!==1||!Array.isArray(data.puzzles))return data;const {pairPolicy,...rest}=data;return {...rest,schemaVersion:dailySchemaVersion,puzzles:data.puzzles.map(p=>({date:p.date,from:p.objectives?.stops?.from,to:p.objectives?.stops?.to}))};}
export function validateDailyData(data,stations){if(data?.schemaVersion!==dailySchemaVersion||data.timeZone!=='Asia/Singapore'||!Array.isArray(data.puzzles))throw Error('Invalid daily puzzle manifest');const seen=new Set();for(const p of data.puzzles){if(!dateOk(p?.date)||seen.has(p.date))throw Error('Invalid or duplicate puzzle date');seen.add(p.date);if('objectives' in p)throw Error('Daily puzzles use one shared start/destination; remove per-objective pairs for '+p.date);if(!stations[p.from]||!stations[p.to]||p.from===p.to)throw Error('Invalid station pair for '+p.date);if('level' in p&&!['easy','medium','hard','expert'].includes(p.level))throw Error('Invalid difficulty level for '+p.date);}return data;}
// One display format for every date in the app ("Sat, 26 Dec 2026"), independent of the device's locale.
const WEEKDAYS=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],MONTHS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
export function formatDay(date){if(!dateOk(date))return '';const d=new Date(date+'T00:00:00Z');return `${WEEKDAYS[d.getUTCDay()]}, ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;}
export function dailyPair(puzzle){return puzzle?{from:puzzle.from,to:puzzle.to}:null;}
export function dailyForDate(data,date){return data?.puzzles.find(p=>p.date===date)??null;}
export function calendarCells(year,month){const first=new Date(Date.UTC(year,month,1)),start=(first.getUTCDay()+6)%7,last=new Date(Date.UTC(year,month+1,0)).getUTCDate();return Array.from({length:Math.ceil((start+last)/7)*7},(_,i)=>{const day=i-start+1;return day>0&&day<=last?`${year}-${String(month+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`:null;});}

const DAY_MS=86400000,SG_OFFSET_MS=8*3600000;
export function singaporeDate(now=Date.now()){return new Date(Number(now)+SG_OFFSET_MS).toISOString().slice(0,10);}
export function untilSingaporeMidnight(now=Date.now()){return DAY_MS-((Number(now)+SG_OFFSET_MS)%DAY_MS+DAY_MS)%DAY_MS;}
export function currentDailyDate(selected,now=Date.now(),followToday=true){return followToday?singaporeDate(now):selected;}

export function dailyAttemptKey(date,objective,networkVersion,pair){return `guess-v2:daily:${date}:${objective}:${networkVersion}:${pair.from}:${pair.to}`;}
export function dailyAttempt(games,date,objective,networkVersion,pair){const key=dailyAttemptKey(date,objective,networkVersion,pair),legacy=`guess-v2:daily:${date}:${objective}:${networkVersion}`,matches=g=>g&&g.from===pair.from&&g.to===pair.to&&g.objective===objective&&!g.excludeLRT;if(matches(games[key]))return {key,game:games[key]};if(matches(games[legacy]))return {key:legacy,game:games[legacy]};
 // Progress saved under an earlier network snapshot (e.g. before new stations opened) still belongs to this day's puzzle.
 const prefix=`guess-v2:daily:${date}:${objective}:`,earlier=Object.keys(games).filter(k=>k.startsWith(prefix)&&matches(games[k])).sort().pop();if(earlier)return {key:earlier,game:games[earlier]};return {key,game:null};}
