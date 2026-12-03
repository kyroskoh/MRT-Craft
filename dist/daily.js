export const objectives=['stops','transfers','time'];
export function validateDailyData(data,stations){if(data?.schemaVersion!==1||data.timeZone!=='Asia/Singapore'||!Array.isArray(data.puzzles))throw Error('Invalid daily puzzle manifest');const seen=new Set();for(const p of data.puzzles){if(!/^\d{4}-\d{2}-\d{2}$/.test(p.date)||new Date(p.date+'T00:00:00Z').toISOString().slice(0,10)!==p.date||seen.has(p.date))throw Error('Invalid or duplicate puzzle date');seen.add(p.date);for(const objective of objectives){const pair=p.objectives?.[objective];if(!pair||!stations[pair.from]||!stations[pair.to]||pair.from===pair.to)throw Error('Invalid station pair for '+p.date);}}return data;}
export function dailyForDate(data,date){return data?.puzzles.find(p=>p.date===date)??null;}
export function calendarCells(year,month){const first=new Date(Date.UTC(year,month,1)),start=(first.getUTCDay()+6)%7,last=new Date(Date.UTC(year,month+1,0)).getUTCDate();return Array.from({length:Math.ceil((start+last)/7)*7},(_,i)=>{const day=i-start+1;return day>0&&day<=last?`${year}-${String(month+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`:null;});}

const DAY_MS=86400000,SG_OFFSET_MS=8*3600000;
export function singaporeDate(now=Date.now()){return new Date(Number(now)+SG_OFFSET_MS).toISOString().slice(0,10);}
export function untilSingaporeMidnight(now=Date.now()){return DAY_MS-((Number(now)+SG_OFFSET_MS)%DAY_MS+DAY_MS)%DAY_MS;}
export function currentDailyDate(selected,now=Date.now(),followToday=true){return followToday?singaporeDate(now):selected;}
