import fs from 'node:fs';
import {generateDaily,solveDaily} from '../dist/daily-generator.js';
import {validateDailyData,upgradeDailyData,dailySchemaVersion} from '../dist/daily.js';
import {stations,version} from '../dist/network.js';
const args=process.argv.slice(2),value=key=>args.includes(key)?args[args.indexOf(key)+1]:null;
const date=value('--date')??new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Singapore',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const file=value('--file')??new URL('../dist/data/daily-puzzles.json',import.meta.url);
const raw=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):{schemaVersion:dailySchemaVersion,networkVersion:version,timeZone:'Asia/Singapore',puzzles:[]};
// v1 files stored three per-objective pairs; upgrading keeps each date's shortest-stations pair for every objective.
const data=upgradeDailyData(raw);if(data!==raw)console.log('Upgraded daily manifest to one shared start/destination per date (schema v2).');
validateDailyData(data,stations);
const days=Number(value('--days')??1);if(!Number.isInteger(days)||days<1||days>366)throw Error('--days must be 1..366');
const reports=[];for(let offset=0;offset<days;offset++){
 const day=new Date(date+'T00:00:00Z');day.setUTCDate(day.getUTCDate()+offset);const key=day.toISOString().slice(0,10);
 let puzzle=data.puzzles.find(p=>p.date===key);
 if(!puzzle){puzzle=generateDaily(key);data.puzzles.push(puzzle);console.log('Added daily puzzle '+key);}else console.log('Preserved existing daily puzzle '+key);
 reports.push({date:key,networkVersion:version,timeModel:'Estimated fixed line running times + 3-minute initial wait + 7-minute transfers; not live timetables',solutions:solveDaily(puzzle)});
}
data.puzzles.sort((a,b)=>a.date.localeCompare(b.date));const serialized=JSON.stringify(data,null,2)+'\n';if(!fs.existsSync(file)||fs.readFileSync(file,'utf8')!==serialized)fs.writeFileSync(file,serialized);
const output=value('--solutions');if(output)fs.writeFileSync(output,JSON.stringify(days===1?reports[0]:{puzzles:reports},null,2)+'\n');
console.log(`Validated ${reports.length} daily puzzles and their three objective solutions.`);
