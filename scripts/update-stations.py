#!/usr/bin/env python3
"""Review official station openings and refresh map/location data without premature activation.
See docs/STATION_MAINTENANCE.md. Does not commit, push or deploy.
"""
import argparse,copy,datetime,hashlib,html,json,re,subprocess,tempfile,urllib.parse,urllib.request
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
ALLOWED={'www.lta.gov.sg','lta.gov.sg','www.smrt.com.sg','smrt.com.sg','www.sbstransit.com.sg','sbstransit.com.sg'}
def date(value):return datetime.date.fromisoformat(value)
def normalize(value):return re.sub(r'\s+',' ',html.unescape(re.sub(r'<[^>]+>',' ',value))).strip().lower()
def official_text(url):
 if urllib.parse.urlparse(url).scheme!='https' or urllib.parse.urlparse(url).hostname not in ALLOWED:raise ValueError('Only official HTTPS LTA/operator notices are accepted')
 req=urllib.request.Request(url,headers={'User-Agent':'MRT-Craft station maintenance (official source verification)'})
 with urllib.request.urlopen(req,timeout=30) as response:
  if urllib.parse.urlparse(response.url).hostname not in ALLOWED:raise ValueError('Unexpected notice redirect')
  raw=response.read(4_000_000).decode('utf-8','replace')
 return normalize(raw),hashlib.sha256(raw.encode()).hexdigest()
def eligible(update,as_of,verified=False):
 return update.get('status')=='opened' and date(update['openingDate'])<=date(as_of) and verified

def apply_update(network,update):
 for station in update['stations']:
  line=network['lines'][station['line']];names=line['names'].split('|');codes=line.get('codes',list(range(line.get('start',1),line.get('start',1)+len(names))))
  if station['name'] in names:
   if codes[names.index(station['name'])]!=station['code']:raise ValueError('Existing station code conflict')
   continue
  if station['after'] not in names:raise ValueError('Unknown insertion anchor: '+station['after'])
  if station['code'] in codes:raise ValueError('Station code already assigned')
  index=names.index(station['after'])+1;names.insert(index,station['name']);codes.insert(index,station['code']);line['names']='|'.join(names);line['codes']=codes
 return network

def download_dataset(dataset_id,destination):
 if not re.fullmatch('d_[a-f0-9]{32}',dataset_id):raise ValueError('Invalid official dataset ID')
 endpoint='https://api-open.data.gov.sg/v1/public/api/datasets/'+dataset_id+'/poll-download'
 payload=json.load(urllib.request.urlopen(endpoint,timeout=30))
 if payload.get('code')!=0 or not payload.get('data',{}).get('url'):raise RuntimeError('Dataset download not ready; retry the command later')
 url=payload['data']['url'];parsed=urllib.parse.urlparse(url)
 if parsed.scheme!='https' or not (parsed.hostname.endswith('.amazonaws.com') or parsed.hostname.endswith('.data.gov.sg')):raise ValueError('Unexpected official download host')
 destination.write_bytes(urllib.request.urlopen(url,timeout=60).read())

def main():
 parser=argparse.ArgumentParser(description=__doc__)
 parser.add_argument('--as-of',default=datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=8))).date().isoformat())
 parser.add_argument('--catalog',type=Path,default=ROOT/'data/station-updates.json')
 parser.add_argument('--offline',action='store_true',help='Review catalog only; never authorizes activation')
 parser.add_argument('--apply',action='store_true',help='Activate officially confirmed opened stations, effective by --as-of')
 parser.add_argument('--refresh-geodata',action='store_true',help='Download official footprints/exits and rebuild WGS84 representative points')
 parser.add_argument('--refresh-map',action='store_true',help='Download the catalog official vector PDF and rebuild vector geometry')
 args=parser.parse_args();date(args.as_of)
 if args.offline and (args.apply or args.refresh_map or args.refresh_geodata):parser.error('--offline is read-only; activation/refresh requires source verification')
 catalog=json.loads(args.catalog.read_text());network=json.loads((ROOT/'data/network.json').read_text());report={'asOf':args.as_of,'networkVersion':network['version'],'checks':[]};approved=[]
 for update in catalog['announcements']:
  verified=False;entry={'id':update['id'],'status':update['status'],'openingDate':update['openingDate'],'officialSource':update['announcementUrl']}
  if not args.offline:
   try:
    announcement,sha=official_text(update['announcementUrl']);entry['announcementSha256']=sha;entry['announcementStationMentions']={s['name']:normalize(s['name']) in announcement for s in update['stations']}
    if update.get('status')=='opened' and update.get('confirmationUrl') and update.get('confirmationExcerpt'):
     body,sha=official_text(update['confirmationUrl']);excerpt=normalize(update['confirmationExcerpt']);verified=excerpt in body and bool(re.search(r'\b(opened|commenced|began|started)\b',excerpt)) and all(normalize(s['name']) in body for s in update['stations']);entry['confirmationSha256']=sha
   except Exception as error:entry['error']=str(error)
  entry['eligible']=eligible(update,args.as_of,verified);entry['reason']='Confirmed public opening; effective date reached' if entry['eligible'] else 'Planned/announced, future-dated, offline, or missing verified opened-for-service confirmation'
  report['checks'].append(entry)
  if entry['eligible']:approved.append(update)
 if args.apply and approved:
  proposed=copy.deepcopy(network)
  for update in sorted(approved,key=lambda u:u['openingDate']):apply_update(proposed,update)
  proposed['version']='SG-'+max(u['openingDate'] for u in approved)
  if proposed!=network:
   (ROOT/'data/network.json').write_text(json.dumps(proposed,indent=2)+'\n');subprocess.run(['node','scripts/build-network.mjs'],cwd=ROOT,check=True)
  report['appliedNetworkVersion']=proposed['version']
 if args.refresh_geodata or args.refresh_map:
  with tempfile.TemporaryDirectory(prefix='mrt-craft-data-') as tmp:
   temp=Path(tmp)
   if args.refresh_geodata:
    download_dataset(catalog['geodata']['footprints'],temp/'footprints.geojson');download_dataset(catalog['geodata']['exits'],temp/'exits.geojson');subprocess.run(['python',str(ROOT/'scripts/import_geo_stations.py'),str(temp/'footprints.geojson'),str(temp/'exits.geojson')],cwd=ROOT,check=True)
   if args.refresh_map:
    url=catalog['officialMapUrl']
    if urllib.parse.urlparse(url).hostname not in {'www.lta.gov.sg','lta.gov.sg'}:raise ValueError('Vector PDF must come from LTA')
    (temp/'map.pdf').write_bytes(urllib.request.urlopen(url,timeout=60).read());subprocess.run(['python',str(ROOT/'scripts/import_lta_map.py'),str(temp/'map.pdf')],cwd=ROOT,check=True)
 print(json.dumps(report,indent=2))
 if args.apply:print('No commit or deployment performed. Refresh map/geodata after network changes, preserve published daily records, run npm test, and review the diff.')
if __name__=='__main__':main()
