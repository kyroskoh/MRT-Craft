// Regenerates docs/screenshots from the local dist/ build. Serve dist/ first, for example:
//   python3 -m http.server 8132 --directory dist
// then run: node scripts/capture-screenshots.cjs   (needs Playwright with Chromium installed)
// Set MRT_CRAFT_URL to capture from another address.
const {chromium,devices}=require('playwright');
const path=require('node:path');
const OUT=path.join(__dirname,'..','docs','screenshots')+path.sep;
const BASE=process.env.MRT_CRAFT_URL??'http://127.0.0.1:8132/';
(async()=>{const b=await chromium.launch();
const desktop=(h=860)=>b.newContext({viewport:{width:1280,height:h},deviceScaleFactor:2,serviceWorkers:'block'});
const phone=()=>b.newContext({...devices['Pixel 7'],serviceWorkers:'block'});
const open=async(ctx,url=BASE)=>{const p=await ctx.newPage();p.on('pageerror',e=>console.log('E',e.message));p.goto(url).catch(()=>{});await p.waitForTimeout(3200);return p;};
const guess=async(p,name)=>{await p.fill('#station-search',name);await p.waitForTimeout(200);await p.press('#station-search','Enter');await p.waitForTimeout(500);};
// 1. Custom puzzle on desktop with a few guesses of each colour.
{const c=await desktop(),p=await open(c,BASE+'?from=jurongeast&to=bishan&objective=stops');for(const n of ['Clementi','Bukit Batok','Changi Airport','Toa Payoh'])await guess(p,n);await p.screenshot({path:OUT+'puzzle-desktop.png'});console.log('1',await p.textContent('#guess-counter'));await c.close();}
// 2. Line run on a phone: whole route, only Start and End named, ? stations to guess.
{const c=await phone(),p=await open(c,BASE+'?from=kallang&to=tampines&lines=EW&difficulty=medium&guess=aljunied,kembangan,bedok,simei');await guess(p,'Bedok');
 await p.locator('.map-frame').screenshot({path:OUT+'line-run-map-phone.png'});await p.locator('#game-controls').screenshot({path:OUT+'line-run-goal-phone.png'});console.log('2',await p.textContent('#line-goal'));await c.close();}
// 3. Line run Expert on desktop: multi-line route.
{const c=await desktop(1000),p=await open(c);await p.click('[data-mode=line]');await p.waitForTimeout(600);await p.selectOption('#line-difficulty','expert');await p.click('#generate-next-puzzle');await p.waitForTimeout(1500);await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(4600);await p.screenshot({path:OUT+'line-run-expert-desktop.png'});console.log('3',await p.textContent('#challenge-date'));await c.close();}
// 4. Results after a win.
{const c=await desktop(),p=await open(c,BASE+'?from=onenorth&to=shentonway&objective=stops');const ids=await p.evaluate(async()=>{const {solve,stations}=await import('./network.js?v=2.15.1');return solve('onenorth','shentonway','stops').path.slice(1,-1).map(id=>stations[id].name);});for(const n of ids)await guess(p,n);await p.waitForTimeout(400);await p.click('#see-results');await p.waitForTimeout(600);await p.screenshot({path:OUT+'results-desktop.png'});console.log('4',ids.length);await c.close();}
// 5. Journey planner.
{const c=await desktop(),p=await open(c);await p.click('[data-mode=planner]');await p.waitForTimeout(1500);await p.screenshot({path:OUT+'journey-planner-desktop.png'});await c.close();console.log('5');}
// 6. Speech dictation feedback on a phone (simulated recogniser so the capture is repeatable).
{const c=await phone();await c.addInitScript(()=>{class R{start(){setTimeout(()=>{this.onstart?.();setTimeout(()=>{const r=[{transcript:'tower pie oh'}];r.isFinal=true;this.onresult?.({resultIndex:0,results:[r]});this.onend?.();},200);},50);}stop(){}abort(){}}window.SpeechRecognition=window.webkitSpeechRecognition=R;});
 const p=await open(c,BASE+'?from=bishan&to=novena&objective=stops');await p.click('#station-search ~ .dictation-button');await p.waitForTimeout(900);await p.evaluate(()=>window.scrollTo(0,document.querySelector('#game-controls').getBoundingClientRect().top+scrollY-260));await p.waitForTimeout(300);await p.screenshot({path:OUT+'dictation-phone.png'});console.log('6',await p.textContent('#toast'));await c.close();}
// 7. Experimental future network.
{const c=await desktop(1000),p=await open(c,BASE+'experimental/');await p.click('#load-pack');await p.waitForTimeout(2500);await p.click('#random-puzzle').catch(()=>{});await p.waitForTimeout(1500);await p.evaluate(()=>{window.scrollTo(0,0);const l=document.querySelector('#scenario-link');if(l)l.value='https://kyroskoh.github.io/MRT-Craft/experimental/?scenario=…';});await p.waitForTimeout(500);await p.screenshot({path:OUT+'experimental-desktop.png'});console.log('7',(await p.textContent('#feedback')).slice(0,80));await c.close();}
await b.close();})();
