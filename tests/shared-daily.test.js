import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {spawnSync} from 'node:child_process';
import {validateDailyData,dailyAttempt,dailyAttemptKey,dailyPair} from '../dist/daily.js';import {generateDaily,solveDaily} from '../dist/daily-generator.js';import {stations,version} from '../dist/network.js';import {engine} from '../dist/puzzle.js';
const objectives=['stops','transfers','time'];
test('every published daily date shares one endpoint pair and retains valid solutions for all objectives',()=>{const data=JSON.parse(fs.readFileSync(new URL('../dist/data/daily-puzzles.json',import.meta.url)));assert.equal(data.schemaVersion,2);validateDailyData(data,stations);const checked=new Set();for(const puzzle of data.puzzles){assert.deepEqual(Object.keys(puzzle).filter(k=>k!=='level').sort(),['date','from','to']);const key=JSON.stringify(dailyPair(puzzle));if(!checked.has(key)){checked.add(key);for(const answer of Object.values(solveDaily(puzzle))){assert.equal(answer.path[0],puzzle.from);assert.equal(answer.path.at(-1),puzzle.to);}}}const broken=structuredClone(data);broken.puzzles[0].objectives={time:{from:'woodlandssouth',to:'esplanade'}};assert.throws(()=>validateDailyData(broken,stations),/one shared start\/destination/);});
test('new shared-pair dailies are deterministic, solvable and independently playable per objective',()=>{for(const date of ['2028-01-01','2028-03-05','2029-12-31']){const puzzle=generateDaily(date);assert.deepEqual(puzzle,generateDaily(date));const answers=solveDaily(puzzle),games={};assert.deepEqual(Object.keys(puzzle).filter(k=>k!=='level').sort(),['date','from','to']);for(const objective of objectives){const pair=dailyPair(puzzle),key=dailyAttemptKey(date,objective,version,pair),game=engine.create(pair.from,pair.to,objective);games[key]=game;for(const id of [...answers[objective].path.slice(1,-1)].reverse())engine.guess(game,id);assert.equal(game.status,'won');assert.equal(dailyAttempt(games,date,objective,version,pair).game,game);}assert.equal(Object.keys(games).length,3);}const pair={from:'woodlandssouth',to:'esplanade'},answers=solveDaily(pair);assert.notDeepEqual(answers.stops.path,answers.transfers.path);});
test('daily progress reuses matching legacy attempts and keeps old different-pair attempts separate',()=>{const date='2026-12-04',pair={from:'jurongeast',to:'changiairport'},oldPair={from:'woodlandssouth',to:'esplanade'},stopsKey=`guess-v2:daily:${date}:stops:${version}`,transferKey=`guess-v2:daily:${date}:transfers:${version}`,games={[stopsKey]:engine.create(pair.from,pair.to,'stops'),[transferKey]:engine.create(oldPair.from,oldPair.to,'transfers')};engine.hint(games[transferKey]);const original=JSON.stringify(games);assert.equal(dailyAttempt(games,date,'stops',version,pair).key,stopsKey);const next=dailyAttempt(games,date,'transfers',version,pair);assert.equal(next.game,null);assert.notEqual(next.key,transferKey);assert.equal(JSON.stringify(games),original);games[next.key]=engine.create(pair.from,pair.to,'transfers');assert.equal(dailyAttempt(games,date,'transfers',version,pair).game,games[next.key]);assert.equal(games[transferKey].hints,1);assert.equal(dailyAttempt(games,date,'time',version,pair).game,null);});
test('daily migration preserves each shortest-station pair and is idempotent with matching solution exports',()=>{const dir=fs.mkdtempSync(path.join(os.tmpdir(),'mrt-shared-'));try{const file=path.join(dir,'daily.json'),solutions=path.join(dir,'solutions.json'),date='2026-12-04',stops={from:'jurongeast',to:'changiairport'};fs.writeFileSync(file,JSON.stringify({schemaVersion:1,timeZone:'Asia/Singapore',networkVersion:version,puzzles:[{date,objectives:{stops,transfers:{from:'woodlandssouth',to:'esplanade'},time:{from:'bukitpanjang',to:'expo'}}}]}));const args=['scripts/generate-daily-puzzles.mjs','--date',date,'--file',file,'--solutions',solutions];let run=spawnSync(process.execPath,args,{encoding:'utf8'});assert.equal(run.status,0,run.stderr);const before=fs.readFileSync(file,'utf8'),data=validateDailyData(JSON.parse(before),stations),answers=JSON.parse(fs.readFileSync(solutions));assert.equal(data.puzzles.length,1);assert.equal(data.schemaVersion,2);assert.deepEqual(data.puzzles[0],{date,...stops});for(const objective of objectives){assert.equal(answers.solutions[objective].from,stops.from);assert.equal(answers.solutions[objective].to,stops.to);}run=spawnSync(process.execPath,args,{encoding:'utf8'});assert.equal(run.status,0,run.stderr);assert.equal(fs.readFileSync(file,'utf8'),before);}finally{fs.rmSync(dir,{recursive:true,force:true});}});

test('future daily puzzles never repeat a pair, space out stations and only use stations open on the day',async()=>{
 const {openOn,endpointGapDays}=await import('../dist/daily-generator.js');
 const puzzles=JSON.parse(fs.readFileSync(new URL('../dist/data/daily-puzzles.json',import.meta.url))).puzzles;
 const pairOf=p=>[p.from,p.to].sort().join('|'),future=puzzles.filter(p=>p.date>'2026-12-26');
 assert.ok(future.length>=300);
 const earlier=new Set(puzzles.filter(p=>p.date<='2026-12-26').map(pairOf)),seen=new Set();
 for(const p of future){assert.ok(!seen.has(pairOf(p))&&!earlier.has(pairOf(p)),'repeated pair on '+p.date);seen.add(pairOf(p));}
 const last={};for(const p of future){const day=Date.parse(p.date)/864e5;for(const s of [p.from,p.to]){if(s in last)assert.ok(day-last[s]>endpointGapDays,`${s} reused within ${endpointGapDays} days on ${p.date}`);last[s]=day;}}
 for(const p of puzzles)assert.ok(openOn(p.from,p.date)&&openOn(p.to,p.date),'station not yet open on '+p.date);
 assert.ok(!openOn('xilin','2026-12-25')&&openOn('xilin','2026-12-26')&&!openOn('keppel','2026-07-11'));
});

test('a generated day avoids pairs and nearby endpoints already in the calendar',async()=>{
 const {generateDaily}=await import('../dist/daily-generator.js');
 const first=generateDaily('2028-01-01'),next=generateDaily('2028-01-02',[first]);
 assert.ok(![first.from,first.to].includes(next.from)&&![first.from,first.to].includes(next.to));
 assert.deepEqual(next,generateDaily('2028-01-02',[first]));
});

test('daily progress saved before a network update still belongs to that day',()=>{
 const pair={from:'choachukang',to:'marineparade'},old=engine.create(pair.from,pair.to,'stops');
 const games={[`guess-v2:daily:2026-12-26:stops:SG-2026-12-03:${pair.from}:${pair.to}`]:old};
 assert.equal(dailyAttempt(games,'2026-12-26','stops','SG-2026-12-26',pair).game,old);
 assert.equal(dailyAttempt(games,'2026-12-26','time','SG-2026-12-26',pair).game,null);
 assert.equal(dailyAttempt(games,'2026-12-26','stops','SG-2026-12-26',{from:'jurongeast',to:'expo'}).game,null);
});

test('daily difficulty follows smooth noise and every future puzzle fits its level',async()=>{
 const {dailyDifficulty,dailyLevels,stationNoise}=await import('../dist/daily-generator.js');const {solve}=await import('../dist/network.js');
 const puzzles=JSON.parse(fs.readFileSync(new URL('../dist/data/daily-puzzles.json',import.meta.url))).puzzles.filter(p=>p.date>'2026-12-26'),counts={};
 for(const p of puzzles){assert.equal(p.level,dailyDifficulty(p.date).level,p.date);counts[p.level]=(counts[p.level]||0)+1;const l=dailyLevels[p.level],s=solve(p.from,p.to,'stops').stops,t=solve(p.from,p.to,'transfers').transfers;assert.ok(s>=l.stops[0]&&s<=l.stops[1]&&t>=l.transfers[0]&&t<=l.transfers[1],`${p.date} ${p.level}: ${s} stops, ${t} transfers`);}
 for(const level of Object.keys(dailyLevels))assert.ok(counts[level]>=30,`${level} appears ${counts[level]} times`);
 let run=1,max=1;for(let i=1;i<puzzles.length;i++){run=puzzles[i].level===puzzles[i-1].level?run+1:1;max=Math.max(max,run);}assert.ok(max<=10,'same level for '+max+' days');
 const steps=puzzles.slice(1).map((p,i)=>Math.abs(dailyDifficulty(p.date).value-dailyDifficulty(puzzles[i].date).value));assert.ok(steps.reduce((a,b)=>a+b,0)/steps.length<.2,'difficulty should drift, not jump');
 const a=stationNoise('start','jurongeast','2027-01-01'),b=stationNoise('start','jurongeast','2027-01-02');assert.ok(a>=0&&a<=1&&Math.abs(a-b)<.35);
});
test('daily manifest rejects unknown difficulty levels',()=>{assert.throws(()=>validateDailyData({schemaVersion:2,timeZone:'Asia/Singapore',puzzles:[{date:'2027-01-01',from:'jurongeast',to:'expo',level:'impossible'}]},stations),/difficulty/);});
test('every date is shown in one locale-independent format',async()=>{const {formatDay}=await import('../dist/daily.js');assert.equal(formatDay('2026-12-26'),'Sat, 26 Dec 2026');assert.equal(formatDay('2025-01-01'),'Wed, 1 Jan 2025');assert.equal(formatDay('2026-02-30'),'');assert.equal(formatDay(''),'');});
