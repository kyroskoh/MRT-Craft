#!/usr/bin/env python3
"""Prepare an isolated, source-verified release. Never modifies active app data."""
import argparse,hashlib,importlib.util,json,shutil,subprocess,tempfile,urllib.request,datetime
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location('maintenance',ROOT/'scripts/update-stations.py');maintenance=importlib.util.module_from_spec(spec);spec.loader.exec_module(maintenance)
def run(args,cwd):subprocess.run(args,cwd=cwd,check=True)
def prepare(output):
 catalog=json.loads((ROOT/'data/station-updates.json').read_text());update=next(u for u in catalog['announcements'] if u['id']=='tel5-dtl3e')
 body,notice_hash=maintenance.official_text(update['announcementUrl'])
 if '26 december 2026' not in body or not all(maintenance.normalize(s['name']) in body for s in update['stations']):raise ValueError('Official announcement changed; review required')
 url=catalog['officialMapUrl'];pdf=urllib.request.urlopen(url,timeout=60).read();sha=hashlib.sha256(pdf).hexdigest()
 expected=update.get('mapReview',{}).get('sha256')
 if not expected or expected!=sha:raise ValueError('Official PDF does not match reviewed map SHA-256')
 with tempfile.TemporaryDirectory(prefix='mrt-opening-') as name:
  stage=Path(name)
  for folder in ['dist','data','scripts','tests','docs']:shutil.copytree(ROOT/folder,stage/folder,ignore=shutil.ignore_patterns('__pycache__'))
  shutil.copy(ROOT/'package.json',stage/'package.json')
  for document in ROOT.glob('*.md'):shutil.copy(document,stage/document.name)
  network=json.loads((stage/'data/network.json').read_text());maintenance.apply_update(network,update);network['version']='SG-2026-12-26';(stage/'data/network.json').write_text(json.dumps(network,indent=2)+'\n')
  run(['node','scripts/build-network.mjs'],stage)
  (stage/'official.pdf').write_bytes(pdf)
  maintenance.download_dataset(catalog['geodata']['footprints'],stage/'footprints.geojson');maintenance.download_dataset(catalog['geodata']['exits'],stage/'exits.geojson')
  run(['python3','scripts/import_geo_stations.py','footprints.geojson','exits.geojson'],stage)
  run(['python3','scripts/import_lta_map.py','official.pdf','--source-url',url,'--map-id',update['mapReview']['revision']],stage)
  run(['python3','scripts/import-lta-labels.py','official.pdf'],stage)
  run(['node','scripts/validate-map.mjs','--expected-map-sha',sha],stage)
  run(['node','scripts/generate-pronunciation-reference.mjs'],stage)
  run(['npm','test'],stage)
  output.mkdir(parents=True,exist_ok=True)
  for path in ['data/network.json','dist/network-data.js','dist/lta-map-data.js','dist/lta-labels.js','dist/geo-stations.js','dist/assets/official-lta-base.svg','docs/PRONUNCIATIONS.md']:
   target=output/path;target.parent.mkdir(parents=True,exist_ok=True);shutil.copy(stage/path,target)
  report={'preparedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'release':'tel5-dtl3e','openingDate':'2026-12-26','passengerServiceStarts':'2026-12-26T12:00:00+08:00','activation':'pending user choice; preparation does not activate stations','announcementUrl':update['announcementUrl'],'announcementSha256':notice_hash,'mapUrl':url,'mapSha256':sha,'stations':['DT36 Xilin','DT37/TE31 Sungei Bedok','TE30 Bedok South']}
  (output/'release-report.json').write_text(json.dumps(report,indent=2)+'\n')
if __name__=='__main__':
 parser=argparse.ArgumentParser(description=__doc__);parser.add_argument('--output',type=Path,required=True);prepare(parser.parse_args().output.resolve())
