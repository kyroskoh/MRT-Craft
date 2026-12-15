import {pronunciationAliases} from './pronunciations.js';
// Speech dictation for station fields. Uses the browser's own speech recognition (Web Speech API).
// The mic button is always shown: where the browser lacks speech recognition, or exposes it without a
// working speech service (start() returns but no event ever fires), a tap explains why and what to use.
const Recognition=()=>globalThis.SpeechRecognition??globalThis.webkitSpeechRecognition;
export const dictationSupported=()=>!!Recognition();

const units=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];
const tens={twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90};
const clean=s=>String(s).toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const filler=/^(?:(?:um+|uh+|erm|go to|take me to|i think|maybe|its|it is|station|the|i want|want|try)\s+)+|(?:\s+(?:mrt|lrt|interchange|station|please|lah|leh|lor|ah|hor|meh|one))+$/g;
// "N S one", "ns 1", "en es twenty two" -> "ns1"/"ns22" for station-code matching.
export function spokenCode(text){
 const words=clean(text).replace(/\b(en|and)\b/g,'n').replace(/\b(es|ess)\b/g,'s').replace(/\b(oh)\b/g,'zero').split(' ').filter(Boolean),out=[];
 for(let i=0;i<words.length;i++){const w=words[i];if(w in tens){const next=units.indexOf(words[i+1]);if(next>0&&next<10){out.push(String(tens[w]+next));i++;}else out.push(String(tens[w]));}else if(units.includes(w))out.push(String(units.indexOf(w)));else out.push(w);}
 return out.join('');
}
// Spoken form of a station code, e.g. NS17 -> "N S seventeen", so examples are derived from the
// network data instead of typed by hand. spokenCode(speakCode(code)) gives the code back.
export function speakCode(code){const [,letters='',digits='']=String(code).match(/^([A-Z]*)(\d*)$/)??[],n=Number(digits),tensWord=Object.keys(tens).find(k=>tens[k]===n-n%10);
 const number=!digits?'':n<20?units[n]:n<100?tensWord+(n%10?' '+units[n%10]:''):digits;return [...letters].join(' ')+(number?' '+number:'');}
// Example shown to players: a station's name with its first code and that code spoken aloud.
export function dictationExample(station){const code=station.codes[0];return {name:station.name,code,spoken:speakCode(code)};}
export const spokenName=text=>clean(text).replace(filler,'').trim();

// Sound-alike key tolerant of Singapore English and recogniser spellings of Malay, Hokkien and
// Tamil names: non-rhotic r ("Pasir"/"passer"), ch/j/tj, final ng/n, dh/th/gh, w/v, merged vowels,
// dropped h. "Toa Payoh" and "tower pie oh" both become "tapa".
export function soundKey(text){
 // Per word: silent final e (more, lake) then join; a final d is devoiced (Aljunied/eat).
 let k=clean(text).replace(/[0-9]/g,'').split(' ').map(w=>(w.length>3?w.replace(/([^aeiou])e$/,'$1'):w)).join('').replace(/d$/,'t').replace(/(.)\1+/g,'$1');
 k=k.replace(/ph/g,'f').replace(/ck/g,'k').replace(/q/g,'k').replace(/x/g,'ks').replace(/z/g,'s').replace(/c(?=[eiy])/g,'s')
  .replace(/tj|ch|j/g,'J').replace(/sh/g,'s').replace(/c/g,'k').replace(/([dtgkb])h/g,'$1').replace(/v/g,'w').replace(/([aeiouy])w/g,'$1').replace(/ng/g,'n')
  .replace(/([aeiouy])r(?![aeiouy])/g,'$1').replace(/h(?![aeiouy])/g,'').replace(/(.)\1+/g,'$1')
  .replace(/^y(?=[aeiou])/,'').replace(/[aeiouy]+/g,'a').replace(/J/g,'j').replace(/h/g,'');
 return k;
}
function distance(a,b){const row=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){let prev=row[0];row[0]=i;for(let j=1;j<=b.length;j++){const temp=row[j];row[j]=Math.min(row[j]+1,row[j-1]+1,prev+(a[i-1]===b[j-1]?0:1));prev=temp;}}return row[b.length];}
const windows=text=>{const words=spokenName(text).split(' ').filter(Boolean),out=new Set();for(let i=0;i<words.length;i++)for(let j=i+1;j<=Math.min(words.length,i+5);j++)out.add(words.slice(i,j).join(' '));return [...out];};
// Closest station by sound across alternatives and word windows; null unless clearly ahead.
export function closestSpokenStation(alternatives,pool){
 const compact=t=>clean(t).replace(/\s+/g,''),entries=pool.map(s=>({s,spell:[s.name,...(s.aliases??[]).filter(a=>!/\d/.test(a))].map(compact),keys:[s.name,...(s.aliases??[]).filter(a=>!/\d/.test(a))].map(soundKey).filter(Boolean)})),best=new Map();
 for(const text of alternatives){const whole=Math.max(1,soundKey(spokenName(text)).length);for(const part of windows(text)){const heard=soundKey(part);if(heard.length<3)continue;
  // Prefer a match that explains the whole utterance over one hiding in a fragment.
  const uncovered=.5*(1-Math.min(1,heard.length/whole));
  for(const e of entries)for(const key of e.keys){const score=distance(heard,key)/Math.max(heard.length,key.length)+uncovered;if(score<(best.get(e.s)?.score??Infinity))best.set(e.s,{score,part});}}}
 const ranked=[...best].sort((a,b)=>a[1].score-b[1].score);if(!ranked.length)return null;const [top,{score,part}]=ranked[0],next=ranked[1]?.[1].score??1;
 if(!(score<=.34&&next-score>=.15)&&!(score===0&&next>0))return null;
 // The sound key is lossy ("chicken" and "Joo Koon" share one), so the spelling must also be close enough:
 // a perfect sound match tolerates a loose spelling ("tower pie oh"), a weaker one does not.
 const heard=compact(part),spelling=Math.min(...entries.find(e=>e.s===top).spell.map(k=>distance(heard,k)/Math.max(heard.length,k.length)));
 return score+.3*spelling<=.25?top:null;
}

// Choose a station from recogniser alternatives. Returns the station only for a clear match:
// an exact name/alias, a single station whose name the speech contains or starts, or a
// sound-alike match that is clearly closer than any other station.
export function pickSpokenStation(alternatives,pool){
 const all=(Array.isArray(alternatives)?alternatives:[alternatives]).filter(t=>typeof t==='string'&&t.trim());
 // Ignore spoken codes in every mode, including phonetic matching, so "en es one"
 // cannot become either a code guess or a similar-sounding name such as Eunos.
 const codeLike=t=>/^[a-z]{1,3}\d{1,2}$/.test(spokenCode(t)),list=all.filter(t=>!codeLike(t));
 const names=pool.map(s=>({s,keys:[s.name,...(s.aliases??[]).filter(a=>!/\d/.test(a)),...(pronunciationAliases[s.id]?.variants??[])].map(clean)}));
 for(const text of list){const name=spokenName(text);
  const exact=names.filter(n=>n.keys.includes(name));if(exact.length===1)return {station:exact[0].s,text};if(exact.length>1)return {station:null,text};}
 for(const text of list){const name=spokenName(text);if(name.length<3)continue;
  const inside=names.filter(n=>n.keys.some(k=>` ${name} `.includes(` ${k} `)));if(inside.length){const longest=Math.max(...inside.map(n=>Math.max(...n.keys.map(k=>k.length)))),best=inside.filter(n=>n.keys.some(k=>k.length===longest&&` ${name} `.includes(` ${k} `)));if(best.length===1)return {station:best[0].s,text};}
  const starts=names.filter(n=>n.keys.some(k=>k.startsWith(name)));if(starts.length===1)return {station:starts[0].s,text};}
 const near=closestSpokenStation(list,pool);if(near)return {station:near,text:list[0]};
 return {station:null,text:all[0]??''};
}

const errors={'not-allowed':'Microphone access is blocked. Allow the microphone for this site in your browser settings, then tap the mic again.','service-not-allowed':'Speech recognition is turned off or unavailable. On iPhone and iPad, turn on Siri & Dictation in Settings, then tap the mic again.','no-speech':'No speech heard. Tap the mic and say a station name.','audio-capture':'No microphone found. Check that one is connected and allowed.','network':'Speech recognition needs an internet connection in this browser.','phrases-not-supported':'Speech recognition could not start. Tap the mic and try again.'};
// Languages tried in order: Singapore English first, then broader English if the device lacks it.
const languages=['en-SG','en-GB','en-US'];
// A readable browser name for messages, from the user agent (nothing leaves the page).
export function browserName(nav=globalThis.navigator){const ua=nav?.userAgent??'';if(/SamsungBrowser\//.test(ua))return 'Samsung Internet';if(/OPR\/|OPT\/|Opera/.test(ua))return 'Opera';if(nav?.brave)return 'Brave';if(/EdgA?\/|EdgiOS\//.test(ua))return 'Microsoft Edge';if(/FxiOS\/|Firefox\//.test(ua))return 'Firefox';if(/CriOS\//.test(ua))return 'Chrome on iPhone';if(/; wv\)|FBAN|FBAV|Instagram|Line\//.test(ua))return 'this in-app browser';if(/Chrome\//.test(ua))return 'this browser';if(/Safari\//.test(ua))return 'Safari';return 'this browser';}
const keyboardTip='You can also tap the box and use the microphone key on your keyboard.';
// Where to turn next: Safari users need Siri & Dictation; everyone else is pointed at Chrome or Safari.
const elsewhere=name=>name==='Safari'?'On iPhone and iPad, check that Siri & Dictation is on in Settings.':name==='this browser'?'Speech recognition works in up-to-date Google Chrome and Safari.':'Speech recognition works in Google Chrome and Safari.';
export const dictationMessages={
 unsupported:name=>`Speech recognition isn’t available in ${name}. ${name==='Safari'?'It needs Safari 14.5 or later.':'It works in Google Chrome and Safari.'} ${keyboardTip}`,
 silent:name=>`The microphone didn’t start in ${name}: its speech recognition never began listening. ${elsewhere(name)} ${keyboardTip} The Mic test (below Network & data notes) shows each step.`,
 network:name=>`Speech recognition in ${name} couldn’t reach its speech service. Check your connection. ${elsewhere(name)} ${keyboardTip}`};
// How long a browser may take to begin listening before the session is treated as never started.
export const startTimeout=4000;
// After a start that never happened, check the microphone itself to give the precise reason.
export async function diagnoseMicrophone(nav=globalThis.navigator){if(!nav?.mediaDevices?.getUserMedia)return 'silent';try{const stream=await nav.mediaDevices.getUserMedia({audio:true});stream.getTracks().forEach(t=>t.stop());return 'silent';}catch(e){return e?.name==='NotAllowedError'||e?.name==='SecurityError'?'not-allowed':e?.name==='NotFoundError'||e?.name==='OverconstrainedError'?'audio-capture':'silent';}}
let active=null,activeCancel=null;
// Adds a microphone button after the input. onResult({station,text}) is called with the best match;
// onStatus(message) reports listening, what was heard and every way a session ends, so a tap never
// passes without feedback. onError is kept for older callers and receives problems too.
export function attachDictation(input,{pool,onResult,onError=()=>{},onStatus=null,wrap=false,label='Dictate a station name',lang=null}={}){
 // Needs a real page: skip where there is no document or element dataset (e.g. non-browser test harnesses).
 if(!input||typeof document==='undefined'||!input.dataset||input.dataset.dictation)return null;input.dataset.dictation='on';
 const say=message=>(onStatus??onError)(message),name=browserName();
 const button=document.createElement('button');button.type='button';button.className='dictation-button';button.setAttribute('aria-label',label);button.setAttribute('aria-pressed','false');button.title=label;
 button.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3Zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V21h2v-2.08A7 7 0 0 0 19 12h-2Z"/></svg>';
 if(wrap){const box=document.createElement('span');box.className='dictation-field';input.replaceWith(box);box.append(input,button);}else input.insertAdjacentElement('afterend',button);
 if(!dictationSupported()){button.classList.add('unsupported');button.onclick=()=>{say(dictationMessages.unsupported(name));input.focus();};return button;}
 let started=false,startTimer=null,recognition=null,timer=null,retryTimer=null,session=0,running=false,deadline=0,retries=0,previousValue='',placeholder=input.placeholder,lastHeard='',finals=null;
 const restore=()=>{clearTimeout(timer);clearTimeout(retryTimer);clearTimeout(startTimer);startTimer=null;timer=retryTimer=null;button.classList.remove('listening');button.setAttribute('aria-pressed','false');button.setAttribute('aria-label',label);button.title=label;input.placeholder=placeholder;};
 const close=()=>{running=false;restore();if(active===recognition)active=null;recognition=null;if(activeCancel===cancel)activeCancel=null;};
 const finish=alternatives=>{const candidates=typeof pool==='function'?pool():pool,match=pickSpokenStation(alternatives,candidates);if(!match.station&&/^[a-z]{1,3}\d{1,2}$/.test(spokenCode(match.text))){input.value=previousValue;say('Say the station name, not its line or station code.');return;}input.value=match.station?.name??match.text;input.dispatchEvent(new Event('input',{bubbles:true}));input.focus();say(match.station?`Heard “${match.text}”: ${match.station.name}.`:`Heard “${match.text}”. Pick the station from the suggestions.`);onResult?.(match);};
 const complete=message=>{const heard=finals?.length?finals:lastHeard?[lastHeard]:null;close();if(heard)finish(heard);else{input.value=previousValue;say(message);}};
 function cancel(){session++;const rec=recognition;close();rec?.abort();input.value=previousValue;say('Listening stopped. Tap the mic to try again.');}
 const listen=(token,languageIndex=0)=>{
  if(!running||token!==session)return;
  const rec=new (Recognition())();recognition=rec;active=rec;rec.lang=lang??languages[languageIndex];rec.interimResults=true;rec.maxAlternatives=5;rec.continuous=true;
  let failure=null,done=false;
  const current=()=>running&&session===token&&recognition===rec;
  // Any sign of life means the browser really began listening; cancel the never-started check.
  const alive=()=>{if(!current())return false;started=true;clearTimeout(startTimer);startTimer=null;return true;};
  rec.onstart=()=>{if(alive())say('Listening for up to 15 seconds. Say a station name; tap the mic to stop.');};
  rec.onaudiostart=()=>{if(alive())say('Microphone ready. Say the station name now.');};
  rec.onspeechstart=()=>{if(alive())say('Speech detected. Listening…');};
  rec.onresult=e=>{if(!alive())return;const complete=[];let partial='';for(let i=0;i<e.results.length;i++){const r=e.results[i];if(r.isFinal)complete.push(Array.from(r).map(a=>a.transcript).filter(Boolean));else partial+=r[0]?.transcript??'';}if(partial.trim()){lastHeard=partial.trim();input.value=lastHeard;}if(complete.length){finals=complete.reduce((all,part)=>all.flatMap(a=>part.map(b=>(a+' '+b).trim())).slice(0,5),['']);const heard=finals;close();rec.abort();finish(heard);}};
  rec.onerror=e=>{if(!current())return;failure=e.error;if(['not-allowed','service-not-allowed','audio-capture','network'].includes(failure)){close();input.value=previousValue;say(failure==='network'?dictationMessages.network(name):errors[failure]);}};
  rec.onend=()=>{if(done||!current())return;done=true;if(active===rec)active=null;recognition=null;
   if(finals?.length||lastHeard)return complete('');
   if(Date.now()>=deadline||retries>=15)return complete('No words were returned. Check microphone permission / Bluetooth input, or use your keyboard microphone.');
   if(failure&&!['aborted','no-speech','language-not-supported','phrases-not-supported'].includes(failure))return complete('Speech recognition stopped. Use your keyboard microphone or type the station name.');
   retries++;const next=lang?languageIndex:Math.min(languageIndex+1,languages.length-1);say('Still listening… say a station name.');retryTimer=setTimeout(()=>{retryTimer=null;listen(token,next);},1000);
  };
  try{rec.start();}catch{close();input.value=previousValue;say('This browser could not start speech recognition. Check microphone permission, or use your keyboard microphone.');}
 };
 button.onclick=()=>{if(running)return cancel();if(input.disabled)return say('Start a puzzle before dictating a guess.');activeCancel?.();active?.abort();previousValue=input.value;placeholder=input.placeholder;lastHeard='';finals=null;retries=0;running=true;deadline=Date.now()+15000;const token=++session;activeCancel=cancel;button.classList.add('listening');button.setAttribute('aria-pressed','true');button.setAttribute('aria-label','Stop listening');button.title='Listening · up to 15 seconds · tap to stop';input.placeholder='Listening… up to 15 seconds';say('Starting microphone… up to 15 seconds.');started=false;
  // Some browsers expose speech recognition without a working speech service: start() returns and no
  // event ever fires. If nothing has begun within a few seconds, stop, check the microphone and explain.
  startTimer=setTimeout(async()=>{startTimer=null;if(!running||session!==token||started)return;session++;const rec=recognition;close();try{rec?.abort();}catch{}input.value=previousValue;const reason=await diagnoseMicrophone();say(reason==='silent'?dictationMessages.silent(name):errors[reason]);input.focus();},startTimeout);
  timer=setTimeout(()=>{if(!running||session!==token)return;const rec=recognition;complete('Listening ended after 15 seconds. No words were returned; try your keyboard microphone or type a station name.');rec?.abort();},15000);listen(token);};
 return button;
}
