import fs from 'node:fs';
const root=new URL('../',import.meta.url),read=p=>fs.readFileSync(new URL(p,root),'utf8'),write=(p,s)=>fs.writeFileSync(new URL(p,root),s);
const {version}=JSON.parse(read('package.json'));if(!/^\d+\.\d+\.\d+$/.test(version))throw Error('Expected semantic release version');
function sync(folder){for(const entry of fs.readdirSync(new URL(folder,root),{withFileTypes:true})){if(entry.name==='vendor')continue;const path=folder+entry.name;if(entry.isDirectory()){sync(path+'/');continue;}if(!/\.(js|html)$/.test(entry.name))continue;let s=read(path).replace(/\?v=\d+\.\d+\.\d+/g,'?v='+version);if(entry.name==='sw.js')s=s.replace(/mrtcraft-leaflet-release-\d+\.\d+\.\d+/g,'mrtcraft-leaflet-release-'+version);s=s.replace(/(<small id="app-version">)v[^<]+/,`$1v${version}`);write(path,s);}}
sync('dist/');console.log('Synced app and cache release v'+version);
