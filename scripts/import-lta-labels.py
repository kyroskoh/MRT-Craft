"""Extract station name boxes from the same official PDF as the track geometry.
Usage: python scripts/import-lta-labels.py /path/to/official.pdf
Requires PyMuPDF. Re-run after reviewed map revisions; fails on missing names.
"""
import fitz,json,re,subprocess,sys,math
from pathlib import Path
root=Path(__file__).resolve().parents[1]
network=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import{stations}from'./dist/network.js';import{ltaMap}from'./dist/lta-map-data.js';console.log(JSON.stringify({stations,coords:ltaMap.coords}))"],cwd=root,text=True))
# LTA publishes later system-map editions scaled down (SM-26-02-EN is 405.35 pt wide; SM-26-01-EN was the
# 5614.75 pt authored size). Every threshold here is in authored units, so show a scaled-down page at the
# authored size before reading it. The PDF file itself, and its SHA-256, are unchanged.
AUTHORED_WIDTH=5614.75
def authored_page(path):
 source=fitz.open(path);page=source[0]
 if abs(page.rect.width-AUTHORED_WIDTH)<1:return page
 scale=AUTHORED_WIDTH/page.rect.width;design=fitz.open();target=design.new_page(width=page.rect.width*scale,height=page.rect.height*scale);target.show_pdf_page(target.rect,source,0)
 authored_page.keep=(source,design);return target
page=authored_page(sys.argv[1]);words=page.get_text('words');spans=[s for b in page.get_text('dict')['blocks'] for l in b.get('lines',[]) for s in l['spans']];norm=lambda s:re.sub('[^a-z0-9]','',s.lower())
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
 box=labels[id]['box'];runs=[]
 for text in labels[id]['lines']:
  candidates=[s for s in spans if norm(text) in norm(s['text'])]
  span=min(candidates,key=lambda s:math.dist([s['bbox'][0]/4,s['bbox'][1]/4],box[:2]))
  runs.append({'text':text,'x':box[0],'y':span['origin'][1]/4,'size':span['size']/4})
 labels[id]['runs']=runs
(root/'dist/lta-labels.js').write_text('// Station label boxes from LTA SM-26-01-EN; same quarter-scale PDF coordinates as lta-map-data.js.\nexport const ltaLabels='+json.dumps(labels,separators=(',',':'))+';\n')
badges={};drawings=page.get_drawings()
for block in page.get_text('rawdict')['blocks']:
 for line in block.get('lines',[]):
  for span in line['spans']:
   chars=span['chars'];text=''.join(c['c'] for c in chars)
   if not(900<span['bbox'][1]<4400) or span['size']>40:continue
   for m in re.finditer(r'\b(?:NS|EW|NE|CC|DT|TE|CG|BP|SE|SW|PE|PW)\s*\d{1,2}\b|\b(?:STC|PTC)\b',text):
    box=fitz.Rect(chars[m.start()]['bbox'])
    for c in chars[m.start()+1:m.end()]:box|=fitz.Rect(c['bbox'])
    center=(box.tl+box.br)/2;rects=[d['rect'] for d in drawings if d['fill'] and d['rect'].contains(center) and d['rect'].width<230 and d['rect'].height<80]
    rect=min(rects,key=lambda r:r.get_area()) if rects else box
    badges[re.sub(r'\s','',m.group())]={'box':[rect.x0/4,rect.y0/4,rect.width/4,rect.height/4],'x':chars[m.start()]['origin'][0]/4,'y':chars[m.start()]['origin'][1]/4,'size':span['size']/4,'text':m.group()}
with (root/'dist/lta-labels.js').open('a') as f:f.write('export const ltaBadges='+json.dumps(badges,separators=(',',':'))+';\n')
print('Extracted',len(labels),'official station labels and',len(badges),'badges.')
