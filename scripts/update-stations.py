#!/usr/bin/env python3
"""Review official station openings and refresh map/location data without premature activation.
See docs/STATION_MAINTENANCE.md. Does not commit, push or deploy.
"""
import argparse,copy,datetime,hashlib,html,json,re,subprocess,tempfile,urllib.parse,urllib.request,urllib.error,contextlib,time,uuid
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
# Official wording that service has started: a past-tense verb, or LTA's "completes ... opening" phrasing.
CONFIRMS=re.compile(r'\b(opened|commenced|began|started)\b|\bcompletes\b.*\bopening\b')
def confirmations(update):
 '''Official confirmations: each {url, excerpt, stations}. A legacy confirmationUrl/Excerpt pair must cover every station.'''
 items=[dict(c) for c in update.get('confirmations') or []]
 if update.get('confirmationUrl') and update.get('confirmationExcerpt'):items.append({'url':update['confirmationUrl'],'excerpt':update['confirmationExcerpt'],'stations':[s['name'] for s in update['stations']]})
 return items
def confirmation_verified(update,fetch=official_text):
 '''True only if every station is covered by an official page that quotes the excerpt verbatim, names
 that station, and states that service opened. Returns (verified, page hashes).'''
 covered,hashes=set(),[]
 for item in confirmations(update):
  body,sha=fetch(item['url']);hashes.append(sha);excerpt=normalize(item['excerpt'])
  if excerpt in body and CONFIRMS.search(excerpt) and item.get('stations') and all(normalize(n) in body for n in item['stations']):covered|=set(item['stations'])
 return bool(hashes) and covered>={s['name'] for s in update['stations']},hashes
def eligible(update,as_of,verified=False):
 try:return update.get('status')=='opened' and date(update['openingDate'])<=date(as_of) and verified
 except (ValueError,TypeError,KeyError):return False

def map_review_ready(update,map_url,as_of):
 review=update.get('mapReview') or {};url=urllib.parse.urlparse(review.get('officialMapUrl',''))
 try:return review.get('status')=='confirmed' and url.scheme=='https' and url.hostname in {'www.lta.gov.sg','lta.gov.sg'} and review.get('officialMapUrl')==map_url and bool(review.get('revision')) and bool(re.fullmatch('[a-f0-9]{64}',review.get('sha256',''))) and date(review.get('reviewedOn',''))<=date(as_of)
 except (ValueError,TypeError):return False

@contextlib.contextmanager
def atomic_outputs(root=ROOT):
 paths=['data/network.json','dist/network-data.js','dist/lta-map-data.js','dist/geo-stations.js','dist/assets/official-lta-base.svg']
 previous={root/p:(root/p).read_bytes() if (root/p).exists() else None for p in paths}
 try:yield
 except BaseException:
  for path,content in previous.items():
   if content is None:path.unlink(missing_ok=True)
   else:path.parent.mkdir(parents=True,exist_ok=True);path.write_bytes(content)
  raise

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

DATA_USER_AGENT='MRT-Craft/2.17 station-maintenance (+https://github.com/kyroskoh/MRT-Craft)'

def dataset_request(url,accept):
 return urllib.request.Request(url,headers={
  'User-Agent':DATA_USER_AGENT,'Accept':accept,'Cache-Control':'no-cache'})

def download_dataset(dataset_id,destination,attempts=3):
 """Fetch official GeoJSON; renew signed links after a 403, never guess data.

 Non-CSV datasets can use poll-download directly (data.gov.sg developer guide).
 A fresh poll is required on retry: replaying an expired S3 URL cannot fix it.
 """
 if not re.fullmatch('d_[a-f0-9]{32}',dataset_id):raise ValueError('Invalid official dataset ID')
 if attempts<1:raise ValueError('At least one download attempt is required')
 endpoint='https://api-open.data.gov.sg/v1/public/api/datasets/'+dataset_id+'/poll-download'
 last_error='download not ready'
 for attempt in range(attempts):
  phase='poll-download API'
  try:
   # Avoid a cached response containing an expired, temporary signed URL.
   poll_url=endpoint if attempt==0 else endpoint+'?requestId='+uuid.uuid4().hex
   with urllib.request.urlopen(dataset_request(poll_url,'application/json'),timeout=30) as response:
    payload=json.load(response)
   if payload.get('code')!=0:raise ValueError('Official dataset API reported an error for '+dataset_id)
   url=payload.get('data',{}).get('url')
   if not url:
    last_error='download not ready'
   else:
    parsed=urllib.parse.urlparse(url);host=parsed.hostname or ''
    if parsed.scheme!='https' or not (host.endswith('.amazonaws.com') or host.endswith('.data.gov.sg')):raise ValueError('Unexpected official download host')
    phase='GeoJSON file'
    with urllib.request.urlopen(dataset_request(url,'application/geo+json, application/json'),timeout=60) as response:
     raw=response.read()
    # A successful HTTP response can still be an HTML error/interstitial.
    data=json.loads(raw)
    if data.get('type')!='FeatureCollection' or not isinstance(data.get('features'),list) or not data['features']:
     raise ValueError('Official dataset is not a non-empty GeoJSON FeatureCollection: '+dataset_id)
    destination.write_bytes(raw)
    return
  except urllib.error.HTTPError as error:
   # Do not include signed URLs or response bodies in logs.
   last_error=f'{phase} returned HTTP {error.code}'
   if error.code not in {403,408,429,500,502,503,504}:break
  except (urllib.error.URLError,TimeoutError):
   last_error=f'{phase} connection failed or timed out'
  if attempt+1<attempts:time.sleep(15*(attempt+1))
 raise RuntimeError(f'Official dataset {dataset_id}: {last_error} after download attempts. '
                    'Check data.gov.sg availability and runner egress; no replacement coordinates were used.') from None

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
  verified=False;entry={'id':update['id'],'status':update['status'],'openingDate':update.get('openingDate'),'officialSource':update.get('announcementUrl')}
  if not args.offline:
   try:
    announcement,sha=official_text(update['announcementUrl']);entry['announcementSha256']=sha;entry['announcementStationMentions']={s['name']:normalize(s['name']) in announcement for s in update['stations']}
    if update.get('status')=='opened' and confirmations(update):
     verified,hashes=confirmation_verified(update);entry['confirmationSha256']=hashes
   except Exception as error:entry['error']=str(error)
  entry['openingConfirmed']=eligible(update,args.as_of,verified);entry['mapDesignReviewed']=map_review_ready(update,catalog['officialMapUrl'],args.as_of);entry['eligible']=entry['openingConfirmed'] and entry['mapDesignReviewed'];entry['reason']='Public opening and official map redesign reviewed; effective date reached' if entry['eligible'] else 'Not activated: opening evidence/date or confirmed official map review is missing; future designs are subject to change'
  report['checks'].append(entry)
  if entry['eligible']:approved.append(update)
 with atomic_outputs():
  if args.apply and approved and len({u['mapReview']['sha256'] for u in approved})!=1:raise ValueError('All station updates must reference the same reviewed official map revision')
  if args.apply and approved:
   proposed=copy.deepcopy(network)
   for update in sorted(approved,key=lambda u:u['openingDate']):apply_update(proposed,update)
   proposed['version']='SG-'+max([network['version'].removeprefix('SG-')]+[u['openingDate'] for u in approved])
   if proposed!=network:
    if not(args.refresh_map and args.refresh_geodata):raise ValueError('Network changes require --refresh-map --refresh-geodata in the same transaction; incomplete map designs cannot activate')
    (ROOT/'data/network.json').write_text(json.dumps(proposed,indent=2)+'\n');subprocess.run(['node','scripts/build-network.mjs'],cwd=ROOT,check=True)
   report['appliedNetworkVersion']=proposed['version']
  if args.refresh_geodata or args.refresh_map:
   with tempfile.TemporaryDirectory(prefix='mrt-craft-data-') as tmp:
    temp=Path(tmp)
    if args.refresh_geodata:
     download_dataset(catalog['geodata']['footprints'],temp/'footprints.geojson');download_dataset(catalog['geodata']['exits'],temp/'exits.geojson');subprocess.run(['python',str(ROOT/'scripts/import_geo_stations.py'),str(temp/'footprints.geojson'),str(temp/'exits.geojson')],cwd=ROOT,check=True)
    if args.refresh_map:
     url=catalog['officialMapUrl']
     if urllib.parse.urlparse(url).scheme!='https' or urllib.parse.urlparse(url).hostname not in {'www.lta.gov.sg','lta.gov.sg'}:raise ValueError('Vector PDF must come from LTA')
     (temp/'map.pdf').write_bytes(urllib.request.urlopen(url,timeout=60).read());subprocess.run(['python',str(ROOT/'scripts/import_lta_map.py'),str(temp/'map.pdf'),'--source-url',url,'--map-id',approved[-1]['mapReview']['revision'] if approved else next((u['mapReview']['revision'] for u in catalog['announcements'] if (u.get('mapReview') or {}).get('officialMapUrl')==url),'SM-26-02-EN')],cwd=ROOT,check=True)
  if args.apply and approved or args.refresh_map or args.refresh_geodata:
   command=['node','scripts/validate-map.mjs']
   if args.apply and approved:command+=['--expected-map-sha',approved[-1]['mapReview']['sha256']]
   subprocess.run(command,cwd=ROOT,check=True)
 print(json.dumps(report,indent=2))
 if args.apply:print('No commit or deployment performed. Network, map and location coverage were validated together. Preserve published daily records, run npm test and visually review the updated official map before publishing.')
if __name__=='__main__':main()
