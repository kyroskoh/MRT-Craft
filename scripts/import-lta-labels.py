"""Extract station name boxes from the same official PDF as the track geometry.
Usage: python scripts/import-lta-labels.py /path/to/official.pdf
Requires PyMuPDF. Re-run after reviewed map revisions; fails on missing names.
"""
import fitz,json,re,subprocess,sys,math
from pathlib import Path
root=Path(__file__).resolve().parents[1]
network=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import{stations}from'./dist/network.js';import{ltaMap}from'./dist/lta-map-data.js';console.log(JSON.stringify({stations,coords:ltaMap.coords}))"],cwd=root,text=True))
page=fitz.open(sys.argv[1])[0];words=page.get_text('words');norm=lambda s:re.sub('[^a-z0-9]','',s.lower())
labels={}
for id,station in network['stations'].items():
 target=norm(station['name']);matches=[]
 for i in range(len(words)):
  text=''
  for n in range(1,7):
   group=words[i:i+n]
   if len(group)<n:break
   text=norm(' '.join(w[4] for w in group))
   if text!=target:continue
   x0=min(w[0] for w in group)/4;y0=min(w[1] for w in group)/4;x1=max(w[2] for w in group)/4;y1=max(w[3] for w in group)/4
   center=[(x0+x1)/2,(y0+y1)/2];distance=math.dist(center,network['coords'][id])
   if distance>100 or x1-x0>140:continue
   lines=[]
   for w in group:
    if lines and abs(w[1]-lines[-1][0])<3:lines[-1][1].append(w[4])
    else:lines.append([w[1],[w[4]]])
   matches.append((distance,{'box':[round(v,4) for v in [x0,y0,x1-x0,y1-y0]],'lines':[' '.join(row[1]) for row in lines]}))
 if not matches:raise ValueError('Missing official label: '+id)
 labels[id]=min(matches,key=lambda p:p[0])[1]
(root/'dist/lta-labels.js').write_text('// Station label boxes from LTA SM-26-01-EN; same quarter-scale PDF coordinates as lta-map-data.js.\nexport const ltaLabels='+json.dumps(labels,separators=(',',':'))+';\n')
print('Extracted',len(labels),'official station labels.')
