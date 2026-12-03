"""Build WGS84 station representative points from official URA footprints and LTA exits.
Usage: python scripts/import_geo_stations.py footprints.geojson exits.geojson
Coordinates are data-derived representative locations, not surveyed platform positions.
"""
import json,re,subprocess,sys,collections
from pathlib import Path
root=Path(__file__).resolve().parents[1]
stations=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {stations} from './dist/network.js';console.log(JSON.stringify(stations))"],cwd=root,text=True))
def norm(n):return re.sub('[^a-z0-9]','',re.sub(r'\b(INTERCHANGE|MRT|LRT|STATION)\b','',n or '',flags=re.I).lower())
footprints=collections.defaultdict(list);exits=collections.defaultdict(list)
for f in json.load(open(sys.argv[1]))['features']:
 if f['properties'].get('NAME'):footprints[norm(f['properties']['NAME'])].append(f['geometry'])
for f in json.load(open(sys.argv[2]))['features']:exits[norm(f['properties']['STATION_NA'])].append(f['geometry']['coordinates'])
def ring_centroid(ring):
 area=x=y=0
 # Subtract a local origin to avoid cancellation with longitude values around 104 degrees.
 ox,oy=ring[0]
 for aa,bb in zip(ring,ring[1:]+ring[:1]):
  a,b=(aa[0]-ox,aa[1]-oy),(bb[0]-ox,bb[1]-oy);v=a[0]*b[1]-b[0]*a[1];area+=v;x+=(a[0]+b[0])*v;y+=(a[1]+b[1])*v
 return(x/(3*area)+ox,y/(3*area)+oy,abs(area)) if area else(ox,oy,1)
result={}
for id,s in stations.items():
 if id in footprints:
  rings=[]
  for g in footprints[id]:
   polys=[g['coordinates']] if g['type']=='Polygon' else g['coordinates']
   rings.extend(p[0] for p in polys)
  cs=[ring_centroid(r) for r in rings];weight=sum(p[2] for p in cs);lon=sum(p[0]*p[2] for p in cs)/weight;lat=sum(p[1]*p[2] for p in cs)/weight;source='URA station-footprint centroid'
 elif id in exits:
  pts=exits[id];lon=sum(p[0] for p in pts)/len(pts);lat=sum(p[1] for p in pts)/len(pts);source='LTA station-exit mean'
 else:raise ValueError('No verified WGS84 source for '+id)
 assert 103.5<lon<104.1 and 1.1<lat<1.6
 result[id]={'lat':round(lat,7),'lon':round(lon,7),'source':source}
(root/'dist/geo-stations.js').write_text('// WGS84 representative station points; sources and precision in DATA_SOURCES.md.\nexport const geographicStations='+json.dumps(result,separators=(',',':'))+';\n')
print('Verified representative WGS84 points:',len(result))
