"""Extract vector geometry from LTA SM-26-01-EN; no rasterization or invented georeferencing.
Usage: python scripts/import_lta_map.py /path/to/official.pdf
Requires PyMuPDF. Download URL and third-party notice are in DATA_SOURCES.md.
"""
import fitz,json,re,math,heapq,subprocess,sys
from pathlib import Path
pdf=fitz.open(sys.argv[1]);page=pdf[0];drawings=page.get_drawings();factor=.25
repo=Path(__file__).resolve().parents[1]
network=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {stations,edges} from './dist/network.js';console.log(JSON.stringify({stations,edges}))"],cwd=repo,text=True))
stations=network['stations'];edges=network['edges']
colours={'NS':(.883,.132,.100),'EW':(0,.586,.231),'NE':(.618,.150,.711),'CC':(1,.622,.064),'DT':(0,.336,.722),'TE':(.617,.351,.093),'LRT':(.436,.518,.450)}
def family(l):return 'CC' if l=='CE' else 'CG' if l=='CG' else 'LRT' if l in ['BP','SE','SW','PE','PW'] else l
def match_colour(c):
 if c is None:return None
 k=min(colours,key=lambda k:sum((a-b)**2 for a,b in zip(c,colours[k])))
 return k if sum((a-b)**2 for a,b in zip(c,colours[k]))<.002 else None
code_positions={};code_boxes={}
for block in page.get_text('rawdict')['blocks']:
 for line in block.get('lines',[]):
  for span in line['spans']:
   chars=span['chars'];text=''.join(c['c'] for c in chars)
   if not(900<span['bbox'][1]<4400) or span['size']>40:continue
   for m in re.finditer(r'\b(?:NS|EW|NE|CC|DT|TE|CG|BP|SE|SW|PE|PW)\s*\d{1,2}\b|\b(?:STC|PTC)\b',text):
    box=fitz.Rect(chars[m.start()]['bbox'])
    for c in chars[m.start()+1:m.end()]:box|=fitz.Rect(c['bbox'])
    code=re.sub(r'\s','',m.group());x=(box.x0+box.x1)/2;y=(box.y0+box.y1)/2
    rects=[d['rect'] for d in drawings if d['fill'] and match_colour(d['fill']) and d['rect'].contains(fitz.Point(x,y)) and d['rect'].width<230 and d['rect'].height<80]
    badge=min(rects,key=lambda r:r.get_area()) if rects else box
    code_positions[code]=[(badge.x0+badge.x1)/2,(badge.y0+badge.y1)/2];code_boxes[code]=list(badge)
# The new official map labels the completed loop CC33/CC34, retaining legacy aliases in routing input.
station_codes={i:[('CC33' if c=='CE2' else 'CC34' if c=='CE1' else c) for c in s['codes']] for i,s in stations.items()}
coords={}
for id,codes in station_codes.items():
 points=[code_positions[c] for c in codes if c in code_positions]
 if not points:raise RuntimeError(f'No official vector station anchor: {id}, {codes}')
 coords[id]=[round(sum(p[k] for p in points)/len(points)*factor,3) for k in [0,1]]
# Native path serialization preserves the official coast and curved line paths.
def d_path(d):
 parts=[];last=None
 for item in d['items']:
  op=item[0]
  if op in ['l','c']:
   start=item[1]
   if last is None or math.hypot(start.x-last.x,start.y-last.y)>.02:parts.append(f'M{start.x:.3f},{start.y:.3f}')
   if op=='l':p=item[2];parts.append(f'L{p.x:.3f},{p.y:.3f}');last=p
   else:parts.append('C'+ ' '.join(f'{p.x:.3f},{p.y:.3f}' for p in item[2:]));last=item[-1]
  elif op=='re':
   r=item[1];parts.append(f'M{r.x0:.3f},{r.y0:.3f}H{r.x1:.3f}V{r.y1:.3f}H{r.x0:.3f}Z');last=None
 if d.get('closePath'):parts.append('Z')
 return ' '.join(parts)
def colour(c):return '#'+''.join(f'{round(v*255):02x}' for v in c)
background='<g transform="scale(.25)">'
for i in [0,1,3,22]:
 d=drawings[i];background+=f'<path d="{d_path(d)}" fill="{colour(d["fill"])}" fill-rule="{"evenodd" if d.get("even_odd") else "nonzero"}"/>'
background+='</g>'
(repo/'dist/assets').mkdir(exist_ok=True)
(repo/'dist/assets/official-lta-base.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1403.688 1404.083"><title>LTA system map SM-26-01-EN base geometry, adapted for station guessing</title><rect width="1404" height="1405" fill="white"/>'+background+'</svg>')
# Sample each original Bezier densely, keeping all points in the correct PDF coordinate space.
graphs={};paths=[]
def node(p):return(round(p[0],2),round(p[1],2))
def add_edge(g,a,b):
 a=node(a);b=node(b);w=math.dist(a,b)
 if not w:return
 g.setdefault(a,{})[b]=min(w,g.get(a,{}).get(b,float('inf')));g.setdefault(b,{})[a]=min(w,g.get(b,{}).get(a,float('inf')))
for i,d in enumerate(drawings):
 fam=match_colour(d['color'])
 if d['type']!='s' or not fam or d['width']<3 or d['rect'].y0<900 or d['rect'].y1>4450:continue
 fam='CG' if i==4 else fam;g=graphs.setdefault(fam,{});endpoints=[]
 for item in d['items']:
  if item[0]=='l':
   a,b=item[1:];n=max(1,math.ceil(math.dist(a,b)/6));points=[(a.x+(b.x-a.x)*t/n,a.y+(b.y-a.y)*t/n) for t in range(n+1)]
  elif item[0]=='c':
   a,b,c,e=item[1:];n=max(8,math.ceil((math.dist(a,b)+math.dist(b,c)+math.dist(c,e))/6));points=[]
   for j in range(n+1):
    t=j/n;u=1-t;points.append((u**3*a.x+3*u*u*t*b.x+3*u*t*t*c.x+t**3*e.x,u**3*a.y+3*u*u*t*b.y+3*u*t*t*c.y+t**3*e.y))
  else:continue
  for a,b in zip(points,points[1:]):add_edge(g,a,b)
 paths.append({'family':fam,'d':d_path(d),'width':round(d['width'],3)})
# The source uses separate strokes across overprinted station tiles. Join nearby stroke nodes.
for fam,g in graphs.items():
 points=list(g);bucket={}
 for p in points:bucket.setdefault((int(p[0]//80),int(p[1]//80)),[]).append(p)
 for p in points:
  if len(g[p])>1:continue
  bx,by=int(p[0]//80),int(p[1]//80)
  for dx in [-1,0,1]:
   for dy in [-1,0,1]:
    for q in bucket.get((bx+dx,by+dy),[]):
     if p!=q and math.dist(p,q)<80:add_edge(g,p,q)
def nearest(g,p):return min(g,key=lambda n:math.dist(n,p))
def route(g,a,b):
 start=nearest(g,a);end=nearest(g,b);q=[(0,start)];cost={start:0};parent={}
 while q:
  distance,at=heapq.heappop(q)
  if distance!=cost.get(at):continue
  if at==end:
   path=[at]
   while at!=start:at=parent[at];path.append(at)
   return path[::-1]
  for n,w in g[at].items():
   c=distance+w
   if c<cost.get(n,float('inf')):cost[n]=c;parent[n]=at;heapq.heappush(q,(c,n))
 return None
segments={};missing=[]
for a,es in edges.items():
 for e in es:
  b=e['to'];key=':'.join(sorted([a,b]))+':'+e['line']
  if key in segments:continue
  fam=family(e['line']);g=graphs[fam]
  def service_point(id):
   choices=[code_positions[c] for c in station_codes[id] if c in code_positions and family(re.match(r'[A-Z]+',c)[0])==fam]
   return choices[0] if choices else[p/factor for p in coords[id]]
  pts=route(g,service_point(a),service_point(b))
  if pts is None:missing.append(key);continue
  # Straight samples are reduced, while curved geometry stays within 1 source-point tolerance.
  kept=[pts[0]]
  for j,p in enumerate(pts[1:-1],1):
   prev=kept[-1];nxt=pts[j+1];area=abs((p[0]-prev[0])*(nxt[1]-p[1])-(p[1]-prev[1])*(nxt[0]-p[0]));length=math.dist(prev,nxt)
   if length and area/length>.7:kept.append(p)
  kept.append(pts[-1]);segments[key]='M'+' L'.join(f'{x*factor:.2f},{y*factor:.2f}' for x,y in kept)
if missing:print('Missing source curves:',missing)
source={'url':'https://www.lta.gov.sg/content/dam/ltagov/getting_around/public_transport/rail_network/pdf/SM_EN_(Ver210726)_CCL6.pdf','map':'SM-26-01-EN','copyright':'© 2026 Land Transport Authority, Singapore','crs':'Simple image coordinates, NOT WGS84','factor':factor}
result={'source':source,'bounds':[0,225,1403.688,915],'coords':coords,'segments':segments,'networkPaths':paths,'background':background}
(repo/'dist/lta-map-data.js').write_text('// Extracted vector geometry. LTA copyright; see THIRD_PARTY_NOTICES.md.\nexport const ltaMap='+json.dumps(result,separators=(',',':'))+';\n')
print('Official map:',len(coords),'station anchors,',len(segments),'route segments,',len(paths),'native line paths')
