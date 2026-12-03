import fs from 'node:fs';
const root=new URL('../',import.meta.url),read=p=>fs.readFileSync(new URL(p,root),'utf8'),write=(p,s)=>fs.writeFileSync(new URL(p,root),s);
const {version}=JSON.parse(read('package.json'));if(!/^\d+\.\d+\.\d+$/.test(version))throw Error('Expected semantic release version');
for(const name of fs.readdirSync(new URL('dist/',root)).filter(n=>n.endsWith('.js'))){let s=read('dist/'+name).replace(/\?v=\d+\.\d+\.\d+/g,'?v='+version);if(name==='sw.js')s=s.replace(/mrtcraft-leaflet-release-\d+\.\d+\.\d+/g,'mrtcraft-leaflet-release-'+version);write('dist/'+name,s);}
let html=read('dist/index.html').replace(/\?v=\d+\.\d+\.\d+/g,'?v='+version).replace(/(<small id="app-version">)v[^<]+/,`$1v${version}`);write('dist/index.html',html);console.log('Synced app and cache release v'+version);
