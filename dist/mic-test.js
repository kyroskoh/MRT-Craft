// Mic test: checks this browser and device step by step so a player can see why dictation does or
// does not work. Runs entirely in the page; audio is only measured for a level meter, never stored.
import {browserName,startTimeout} from './dictation.js?v=2.15.12';

const Recognition=()=>globalThis.SpeechRecognition??globalThis.webkitSpeechRecognition;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const steps=[['browser','Browser'],['secure','Secure page'],['permission','Microphone permission'],['input','Microphone input'],['speech','Speech recognition']];

export function micTestMarkup(){return `<div class="dialog-eyebrow">MICROPHONE</div><h2 id="mic-test-title">Mic test</h2><p>Checks this browser step by step. Nothing is recorded or sent by the test itself; the speech step uses your browser’s speech service, as dictation does.</p>
<ol class="mic-steps" aria-live="polite">${steps.map(([id,label])=>`<li data-mic-step="${id}" data-state="pending"><span class="mic-state" aria-hidden="true">•</span><div><strong>${label}</strong><small data-mic-detail="${id}">Not checked yet.</small></div></li>`).join('')}</ol>
<div class="mic-level" role="meter" aria-label="Microphone level" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span id="mic-level-bar"></span></div>
<p id="mic-transcript" class="mic-transcript" aria-live="polite"></p>
<div class="mic-actions"><button id="mic-test-input" class="primary" type="button">1. Test microphone</button><button id="mic-test-speech" type="button">2. Test speech recognition</button></div>
<p id="mic-summary" class="mic-summary" aria-live="polite"></p>`;}

// Wires the dialog. The two buttons run separately because some browsers only let speech recognition
// start directly from a tap. Returns a cleanup function that stops any microphone use.
export function wireMicTest(root,{lang='en-SG',nav=globalThis.navigator,listenFor=8000,levelFor=3000}={}){
 const $=s=>root.querySelector(s),set=(id,state,detail)=>{const li=root.querySelector(`[data-mic-step="${id}"]`);li.dataset.state=state;li.querySelector('.mic-state').textContent=state==='pass'?'✓':state==='fail'?'✕':state==='warn'?'!':state==='running'?'…':'•';root.querySelector(`[data-mic-detail="${id}"]`).textContent=detail;};
 const summary=t=>{$('#mic-summary').textContent=t;};
 let stream=null,audio=null,frame=0,rec=null,timers=[];
 const stopAudio=()=>{cancelAnimationFrame(frame);stream?.getTracks().forEach(t=>t.stop());stream=null;audio?.close?.().catch?.(()=>{});audio=null;};
 const stopSpeech=()=>{timers.forEach(clearTimeout);timers=[];const old=rec;rec=null;try{old?.abort();}catch{}};
 const name=browserName(nav),supported=!!Recognition();
 set('browser',supported?'pass':'fail',supported?`${name==='this browser'?'Browser':name} has speech recognition.`:`${name==='this browser'?'This browser':name} has no speech recognition. Use Google Chrome or Safari, or your keyboard’s microphone key.`);
 set('secure',globalThis.isSecureContext===false?'fail':'pass',globalThis.isSecureContext===false?'This page is not secure (HTTPS), so the microphone is blocked.':'Page is secure (HTTPS or local).');
 const permission=async()=>{try{const p=await nav.permissions?.query({name:'microphone'});if(!p){set('permission','warn','This browser does not report microphone permission; the test below will ask.');return;}set('permission',p.state==='denied'?'fail':p.state==='granted'?'pass':'warn',p.state==='denied'?'Blocked. Allow the microphone for this site in your browser’s site settings.':p.state==='granted'?'Allowed.':'Not decided yet; your browser will ask when you test.');}catch{set('permission','warn','This browser does not report microphone permission; the test below will ask.');}};
 permission();
 $('#mic-test-input').onclick=async()=>{stopAudio();set('input','running','Listening for sound… speak or tap near the microphone.');
  if(!nav.mediaDevices?.getUserMedia){set('input','fail','This browser cannot open the microphone.');return summarise();}
  try{stream=await nav.mediaDevices.getUserMedia({audio:true});}catch(e){set('input','fail',e?.name==='NotAllowedError'||e?.name==='SecurityError'?'Microphone access was blocked. Allow it in your browser’s site settings.':e?.name==='NotFoundError'?'No microphone was found.':`The microphone could not open (${e?.name||'error'}).`);permission();return summarise();}
  permission();const Ctx=globalThis.AudioContext??globalThis.webkitAudioContext;if(!Ctx){stopAudio();set('input','warn','Microphone opened, but this browser cannot measure its level.');return summarise();}
  audio=new Ctx();const analyser=audio.createAnalyser();analyser.fftSize=1024;audio.createMediaStreamSource(stream).connect(analyser);const data=new Uint8Array(analyser.fftSize),bar=$('#mic-level-bar'),meter=root.querySelector('.mic-level');let peak=0;const t0=performance.now();
  await new Promise(done=>{const tick=()=>{analyser.getByteTimeDomainData(data);let sum=0;for(const v of data)sum+=((v-128)/128)**2;const level=Math.min(100,Math.round(Math.sqrt(sum/data.length)*400));peak=Math.max(peak,level);bar.style.width=level+'%';meter.setAttribute('aria-valuenow',String(level));if(performance.now()-t0<levelFor)frame=requestAnimationFrame(tick);else done();};tick();});
  stopAudio();bar.style.width='0%';set('input',peak>=4?'pass':'warn',peak>=4?`Sound is coming in (peak level ${peak}).`:'The microphone opened but picked up almost no sound. Check it isn’t muted, or that a Bluetooth headset isn’t taking over.');summarise();};
 $('#mic-test-speech').onclick=()=>{stopSpeech();stopAudio();const R=Recognition();if(!R){set('speech','fail','No speech recognition in this browser.');return summarise();}
  const events=[],log=e=>{events.push(e);set('speech','running',`Events: ${events.join(' → ')}`);};let started=false,heard='';
  const mine=new R(),current=()=>rec===mine;rec=mine;rec.lang=lang;rec.interimResults=true;rec.continuous=false;rec.maxAlternatives=3;
  // Events from a recogniser this test already cancelled are ignored, so they can't overwrite the result.
  const alive=e=>{if(!current())return;started=true;log(e);};rec.onstart=()=>alive('start');rec.onaudiostart=()=>alive('audio');rec.onspeechstart=()=>alive('speech');
  rec.onresult=e=>{if(!current())return;started=true;heard=Array.from(e.results).map(r=>r[0]?.transcript??'').join(' ').trim();$('#mic-transcript').textContent=heard?`Heard: “${heard}”`:'';if(!events.includes('result'))log('result');};
  rec.onerror=e=>{if(current())log(`error: ${e.error}`);};
  rec.onend=()=>{if(!current())return;log('end');timers.forEach(clearTimeout);timers=[];rec=null;const error=events.find(e=>e.startsWith('error'));set('speech',heard?'pass':'fail',heard?`Working. Heard “${heard}”.`:error?`Stopped with ${error.replace('error: ','')}. ${advice(error.replace('error: ',''),name)}`:`Ended without any words. Say a station name clearly, close to the microphone.`);summarise();};
  set('speech','running','Starting… then say a station name, such as “Bishan”.');$('#mic-transcript').textContent='';
  try{rec.start();}catch(e){set('speech','fail',`Speech recognition could not start (${e?.name||'error'}).`);return summarise();}
  // A browser without a working speech service never fires any event: report it instead of waiting.
  timers.push(setTimeout(()=>{if(started||!current())return;rec=null;try{mine.abort();}catch{}set('speech','fail',`Speech recognition never started in ${name}. This browser has no working speech service; use Google Chrome or Safari, or your keyboard’s microphone key.`);summarise();},startTimeout));
  timers.push(setTimeout(()=>{if(current())try{mine.stop();}catch{}},listenFor));};
 function summarise(){const states=Object.fromEntries(steps.map(([id])=>[id,root.querySelector(`[data-mic-step="${id}"]`).dataset.state]));
  summary(states.speech==='pass'?'Dictation should work here. Tap the mic next to a station box and say a station name.':states.browser==='fail'?'Dictation can’t work in this browser. Use the microphone key on your keyboard, or open the game in Google Chrome or Safari.':states.input==='fail'||states.permission==='fail'?'Fix microphone access first, then run the test again.':states.speech==='fail'?'The microphone works, but speech recognition doesn’t in this browser. Use the keyboard microphone key, or Google Chrome or Safari.':'Run both tests to finish the check.');}
 return ()=>{stopAudio();stopSpeech();};
}
function advice(error,name){return error==='not-allowed'?'Allow the microphone for this site.':error==='service-not-allowed'?'Speech recognition is turned off; on iPhone and iPad turn on Siri and Dictation.':error==='network'?`${name==='this browser'?'This browser':name} couldn’t reach its speech service; check your connection.`:error==='no-speech'?'No speech was heard; speak closer to the microphone.':error==='language-not-supported'?'Singapore English isn’t available; dictation will fall back to other English.':'Try again, or use your keyboard’s microphone key.';}
