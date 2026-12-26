import test from 'node:test';import assert from 'node:assert/strict';import {spawnSync} from 'node:child_process';
test('December opening is active, idempotent and recorded with its evidence',()=>{const code=`import importlib.util,json,copy\nfrom pathlib import Path\ns=importlib.util.spec_from_file_location('maintenance','scripts/update-stations.py');m=importlib.util.module_from_spec(s);s.loader.exec_module(m)\np=Path('data/network.json');original=p.read_bytes();network=json.loads(original);u=json.loads(Path('data/station-updates.json').read_text())['announcements'][0];proposed=m.apply_update(copy.deepcopy(network),u)\nassert proposed['lines']['DT']['names'].endswith('Expo|Xilin|Sungei Bedok')\nassert proposed['lines']['TE']['names'].endswith('Bayshore|Bedok South|Sungei Bedok')\nassert m.apply_update(copy.deepcopy(proposed),u)==proposed\nassert p.read_bytes()==original\nassert u['status']=='opened'\nassert u['passengerServiceStarts']=='2026-12-26T12:00:00+08:00'\nassert proposed==network, 'stations already active'\nassert not m.eligible(u,'2026-12-25',True)\nassert m.eligible(u,'2026-12-26',True)\nassert u['mapReview']['revision']=='SM-26-02-EN'\nnames={n for c in u['confirmations'] for n in c['stations']}\nassert names=={'Xilin','Sungei Bedok','Bedok South'}\nassert all(c['url'].startswith('https://www.lta.gov.sg/') for c in u['confirmations'])\n`;const r=spawnSync('python3',['-c',code],{encoding:'utf8'});assert.equal(r.status,0,r.stderr);});

test('official geodata downloads recover safely from HTTP failures',()=>{
 const result=spawnSync('python3',['tests/test_station_download.py'],{encoding:'utf8'});
 assert.equal(result.status,0,result.stdout+result.stderr);
});


test('selected extension snapshot includes every planned code and connection',()=>{
 const code=`import importlib.util,json,copy
from pathlib import Path
s=importlib.util.spec_from_file_location('maintenance','scripts/update-stations.py');m=importlib.util.module_from_spec(s);s.loader.exec_module(m)
base=json.loads(Path('data/network.json').read_text());update=json.loads(Path('data/station-updates.json').read_text())['announcements'][0];proposed=m.apply_update(copy.deepcopy(base),update)
for station in update['stations']:
 line=proposed['lines'][station['line']];names=line['names'].split('|');index=names.index(station['name']);assert names[index-1]==station['after'];assert line['codes'][index]==station['code']
`;
 const result=spawnSync('python3',['-c',code],{encoding:'utf8'});
 assert.equal(result.status,0,result.stdout+result.stderr);
});

test('opening confirmations must quote official pages verbatim and together cover every station',()=>{
 const code=`import importlib.util
s=importlib.util.spec_from_file_location('m','scripts/update-stations.py');m=importlib.util.module_from_spec(s);s.loader.exec_module(m)
pages={'https://www.lta.gov.sg/dtl':'Latest: the dtl3e extension opened for passenger service on 26 december 2026. xilin, sungei bedok.','https://www.lta.gov.sg/tel':'tel5 completes the line’s five-stage planned opening on 26 december 2026, with bedok south and sungei bedok.'}
fetch=lambda url:(pages[url],'h-'+url[-3:])
stations=[{'name':'Xilin'},{'name':'Sungei Bedok'},{'name':'Bedok South'}]
dtl={'url':'https://www.lta.gov.sg/dtl','excerpt':'The DTL3e extension opened for passenger service on 26 December 2026.','stations':['Xilin','Sungei Bedok']}
tel={'url':'https://www.lta.gov.sg/tel','excerpt':'TEL5 completes the line’s five-stage planned opening on 26 December 2026','stations':['Bedok South','Sungei Bedok']}
ok,h=m.confirmation_verified({'stations':stations,'confirmations':[dtl,tel]},fetch);assert ok and h==['h-dtl','h-tel'],h
assert not m.confirmation_verified({'stations':stations,'confirmations':[dtl]},fetch)[0],'Bedok South uncovered'
assert not m.confirmation_verified({'stations':stations,'confirmations':[dtl,dict(tel,excerpt='TEL5 is planned for 26 December 2026')]},fetch)[0],'not quoted verbatim'
assert not m.confirmation_verified({'stations':stations,'confirmations':[dtl,dict(tel,stations=['Bedok South','Xilin'])]},fetch)[0],'page must name its stations'
pages['https://www.lta.gov.sg/tel']='tel5 will open on 26 december 2026 at bedok south and sungei bedok.'
assert not m.confirmation_verified({'stations':stations,'confirmations':[dtl,dict(tel,excerpt='TEL5 will open on 26 December 2026')]},fetch)[0],'future tense is not confirmation'
legacy={'stations':[{'name':'Xilin'}],'confirmationUrl':'https://www.lta.gov.sg/dtl','confirmationExcerpt':'opened for passenger service on 26 December 2026'}
assert m.confirmation_verified(legacy,fetch)[0]
assert not m.confirmation_verified({'stations':stations},fetch)[0],'no evidence'
`;const r=spawnSync('python3',['-c',code],{encoding:'utf8'});assert.equal(r.status,0,r.stderr);});
