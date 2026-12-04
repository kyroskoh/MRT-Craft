// Speech dictation for station fields. Uses the browser's own speech recognition
// (Web Speech API); the button is not added where the browser lacks it.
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
// an exact name/alias/code, a single station whose name the speech contains or starts, or a
// sound-alike match that is clearly closer than any other station.
export function pickSpokenStation(alternatives,pool){
 const list=(Array.isArray(alternatives)?alternatives:[alternatives]).filter(t=>typeof t==='string'&&t.trim());
 const names=pool.map(s=>({s,keys:[s.name,...(s.aliases??[])].map(clean)}));
 for(const text of list){const name=spokenName(text),code=spokenCode(text);
  const exact=names.find(n=>n.keys.includes(name))??names.find(n=>n.s.codes.some(c=>c.toLowerCase()===code));if(exact)return {station:exact.s,text};}
 for(const text of list){const name=spokenName(text);if(name.length<3)continue;
  const inside=names.filter(n=>n.keys.some(k=>` ${name} `.includes(` ${k} `)));if(inside.length){const longest=Math.max(...inside.map(n=>Math.max(...n.keys.map(k=>k.length)))),best=inside.filter(n=>n.keys.some(k=>k.length===longest&&` ${name} `.includes(` ${k} `)));if(best.length===1)return {station:best[0].s,text};}
  const starts=names.filter(n=>n.keys.some(k=>k.startsWith(name)));if(starts.length===1)return {station:starts[0].s,text};}
 const near=closestSpokenStation(list,pool);if(near)return {station:near,text:list[0]};
 return {station:null,text:list[0]??''};
}

const errors={'not-allowed':'Microphone access is blocked. Allow it in your browser to dictate.','service-not-allowed':'Speech dictation is not available in this browser.','no-speech':'No speech heard. Tap the microphone and say a station name.','audio-capture':'No microphone found.','network':'Speech dictation needs a network connection in this browser.'};
let active=null;
// Adds a microphone button after the input. onResult({station,text}) is called with the best match.
export function attachDictation(input,{pool,onResult,onError=()=>{},wrap=false,label='Dictate a station name',lang='en-SG'}={}){
 if(!input||!dictationSupported()||input.dataset.dictation)return null;input.dataset.dictation='on';
 const button=document.createElement('button');button.type='button';button.className='dictation-button';button.setAttribute('aria-label',label);button.setAttribute('aria-pressed','false');button.title=label;
 button.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3Zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V21h2v-2.08A7 7 0 0 0 19 12h-2Z"/></svg>';
 if(wrap){const box=document.createElement('span');box.className='dictation-field';input.replaceWith(box);box.append(input,button);}else input.insertAdjacentElement('afterend',button);
 let recognition=null;const stop=()=>{button.classList.remove('listening');button.setAttribute('aria-pressed','false');if(active===recognition)active=null;recognition=null;};
 button.onclick=()=>{if(recognition){recognition.stop();return;}if(input.disabled)return;active?.abort();
  const R=Recognition();recognition=new R();active=recognition;recognition.lang=lang;recognition.interimResults=false;recognition.maxAlternatives=5;recognition.continuous=false;
  try{if('phrases' in recognition&&globalThis.SpeechRecognitionPhrase){const candidates=typeof pool==='function'?pool():pool;recognition.phrases=candidates.slice(0,500).map(s=>new SpeechRecognitionPhrase(s.name,5));}}catch{}
  recognition.onresult=e=>{const alternatives=[...e.results[0]].map(a=>a.transcript),candidates=typeof pool==='function'?pool():pool,match=pickSpokenStation(alternatives,candidates);input.value=match.station?.name??match.text;input.dispatchEvent(new Event('input',{bubbles:true}));input.focus();onResult?.(match);};
  recognition.onerror=e=>{if(e.error!=='aborted')onError(errors[e.error]??'Dictation stopped. Try again.');};recognition.onend=stop;
  try{recognition.start();button.classList.add('listening');button.setAttribute('aria-pressed','true');}catch{stop();onError('Dictation could not start. Try again.');}};
 return button;
}
