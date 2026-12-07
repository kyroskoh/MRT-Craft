import test from 'node:test';import assert from 'node:assert/strict';import {spawnSync} from 'node:child_process';
test('December opening plan stages both extensions idempotently without changing active network',()=>{const code=`import importlib.util,json,copy\nfrom pathlib import Path\ns=importlib.util.spec_from_file_location('maintenance','scripts/update-stations.py');m=importlib.util.module_from_spec(s);s.loader.exec_module(m)\np=Path('data/network.json');original=p.read_bytes();network=json.loads(original);u=json.loads(Path('data/station-updates.json').read_text())['announcements'][0];proposed=m.apply_update(copy.deepcopy(network),u)\nassert proposed['lines']['DT']['names'].endswith('Expo|Xilin|Sungei Bedok')\nassert proposed['lines']['TE']['names'].endswith('Bayshore|Bedok South|Sungei Bedok')\nassert m.apply_update(copy.deepcopy(proposed),u)==proposed\nassert p.read_bytes()==original\nassert u['status']=='announced'\nassert u['passengerServiceStarts']=='2026-12-26T12:00:00+08:00'\nassert not m.eligible(u,'2026-12-26',True)\n`;const r=spawnSync('python3',['-c',code],{encoding:'utf8'});assert.equal(r.status,0,r.stderr);});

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
