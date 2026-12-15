import test from 'node:test';import assert from 'node:assert/strict';
import {attachDictation,browserName,dictationMessages,diagnoseMicrophone,startTimeout} from '../dist/dictation.js';
// Fake clock, page and recogniser so every browser behaviour can be replayed deterministically.
function harness(Recognition,{ua='Mozilla/5.0 (Linux; Android 14) Chrome/131.0 Mobile Safari/537.36',media}={}){
 const saved={document:globalThis.document,SpeechRecognition:globalThis.SpeechRecognition,webkitSpeechRecognition:globalThis.webkitSpeechRecognition,setTimeout:globalThis.setTimeout,clearTimeout:globalThis.clearTimeout,navigator:Object.getOwnPropertyDescriptor(globalThis,'navigator')},tasks=new Map();let now=0,id=0;
 globalThis.setTimeout=(fn,ms)=>{tasks.set(++id,{fn,at:now+ms});return id;};globalThis.clearTimeout=i=>tasks.delete(i);
 globalThis.SpeechRecognition=Recognition;globalThis.webkitSpeechRecognition=undefined;
 globalThis.document={createElement:()=>({classList:{list:new Set(),add(c){this.list.add(c);},remove(...c){c.forEach(x=>this.list.delete(x));},contains(c){return this.list.has(c);}},setAttribute(){}})};
 Object.defineProperty(globalThis,'navigator',{value:{userAgent:ua,mediaDevices:media},configurable:true});
 const input={dataset:{},placeholder:'Search',value:'',disabled:false,insertAdjacentElement(){},dispatchEvent(){},focused:0,focus(){this.focused++;}},messages=[],results=[];
 const button=attachDictation(input,{pool:[{id:'bishan',name:'Bishan',codes:['NS17']}],onStatus:m=>messages.push(m),onResult:r=>results.push(r)});
 const advance=async ms=>{now+=ms;for(const [k,t] of [...tasks])if(t.at<=now){tasks.delete(k);await t.fn();}await new Promise(r=>setImmediate(r));};
 const restore=()=>{for(const k of ['document','SpeechRecognition','webkitSpeechRecognition','setTimeout','clearTimeout'])globalThis[k]=saved[k];if(saved.navigator)Object.defineProperty(globalThis,'navigator',saved.navigator);};
 return {input,messages,results,button,advance,tasks,restore};}
test('a browser whose speech recognition never starts is detected and explained, naming the browser',async()=>{
 class Silent{start(){}stop(){}abort(){}}const h=harness(Silent,{ua:'Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 SamsungBrowser/26.0 Chrome/122.0 Mobile Safari/537.36',media:{getUserMedia:async()=>({getTracks:()=>[{stop(){}}]})}});
 try{h.button.onclick();assert.match(h.messages.at(-1),/Starting microphone/);await h.advance(startTimeout-1);assert.ok(!h.messages.some(m=>m.includes('didn’t start')),'not before the timeout');await h.advance(1);
  assert.match(h.messages.at(-1),/didn’t start in Samsung Internet/);assert.match(h.messages.at(-1),/keyboard/);assert.ok(h.input.focused>0,'box focused for keyboard dictation');assert.equal(h.tasks.size,0,'no timers left');}finally{h.restore();}});
test('the microphone check turns a silent start into the precise reason',async()=>{
 class Silent{start(){}stop(){}abort(){}}
 for(const [errorName,want] of [['NotAllowedError',/blocked/],['NotFoundError',/No microphone found/]]){const h=harness(Silent,{media:{getUserMedia:async()=>{throw Object.assign(new Error(errorName),{name:errorName});}}});try{h.button.onclick();await h.advance(startTimeout);assert.match(h.messages.at(-1),want,errorName);}finally{h.restore();}}
 assert.equal(await diagnoseMicrophone({}),'silent','no media devices API');});
test('a browser that really starts is never cut off by the start check',async()=>{
 class Normal{start(){this.onstart?.();}stop(){this.onend?.();}abort(){}}const h=harness(Normal);
 try{h.button.onclick();await h.advance(startTimeout+100);assert.ok(!h.messages.some(m=>m.includes('didn’t start')));assert.match(h.messages.at(-1),/Listening/);}finally{h.restore();}});
test('audio starting without a start event also counts as listening',async()=>{
 class AudioOnly{start(){this.onaudiostart?.();}stop(){}abort(){}}const h=harness(AudioOnly);
 try{h.button.onclick();await h.advance(startTimeout+100);assert.ok(!h.messages.some(m=>m.includes('didn’t start')));}finally{h.restore();}});
test('no speech API still shows a mic button that explains, and network errors name the browser',async()=>{
 const h=harness(undefined,{ua:'Mozilla/5.0 (Android 14; Mobile; rv:133.0) Gecko/133.0 Firefox/133.0'});
 try{assert.ok(h.button,'button exists');assert.ok(h.button.classList.contains('unsupported'));h.button.onclick();assert.match(h.messages.at(-1),/isn’t available in Firefox/);assert.ok(h.input.focused>0);}finally{h.restore();}
 class Offline{start(){this.onstart?.();this.onerror?.({error:'network'});this.onend?.();}stop(){}abort(){}}const n=harness(Offline,{ua:'Mozilla/5.0 (Linux; Android 14) OPR/86.0 Chrome/131.0 Mobile Safari/537.36'});
 try{n.button.onclick();assert.match(n.messages.at(-1),/Opera couldn’t reach its speech service/);}finally{n.restore();}});
test('browser names come from the user agent',()=>{
 const ua=u=>browserName({userAgent:u});
 assert.equal(ua('Mozilla/5.0 (Linux; Android 14) SamsungBrowser/26.0 Chrome/122.0 Mobile Safari/537.36'),'Samsung Internet');
 assert.equal(ua('Mozilla/5.0 (Linux; Android 14) Chrome/131.0 Mobile Safari/537.36 OPR/86.0'),'Opera');
 assert.equal(browserName({userAgent:'Mozilla/5.0 Chrome/131.0 Safari/537.36',brave:{}}),'Brave');
 assert.equal(ua('Mozilla/5.0 (Linux; Android 14) Chrome/131.0 Mobile Safari/537.36 EdgA/131.0'),'Microsoft Edge');
 assert.equal(ua('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 CriOS/131.0 Mobile/15E148 Safari/604.1'),'Chrome on iPhone');
 assert.equal(ua('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1'),'Safari');
 assert.equal(ua('Mozilla/5.0 (Linux; Android 14; wv) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36 Instagram 300.0'),'this in-app browser');
 assert.equal(ua('Mozilla/5.0 (Linux; Android 14) Chrome/131.0 Mobile Safari/537.36'),'this browser');});
test('the mic test dialog lists every check and both test buttons',async()=>{const {micTestMarkup}=await import('../dist/mic-test.js');const html=micTestMarkup();for(const step of ['browser','secure','permission','input','speech'])assert.ok(html.includes(`data-mic-step="${step}"`),step);assert.ok(html.includes('id="mic-test-input"')&&html.includes('id="mic-test-speech"'));assert.ok(html.includes('role="meter"'));});
