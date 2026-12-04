import test from 'node:test';import assert from 'node:assert/strict';
import {pickSpokenStation,spokenCode,spokenName} from '../dist/dictation.js';
import {stations} from '../dist/network.js';
const pool=Object.values(stations),pick=t=>pickSpokenStation(t,pool).station?.id??null;
test('spoken station codes become compact codes',()=>{assert.equal(spokenCode('N S one'),'ns1');assert.equal(spokenCode('E W twenty four'),'ew24');assert.equal(spokenCode('CC 29'),'cc29');});
test('filler words around a spoken station name are ignored',()=>{assert.equal(spokenName('Go to Bishan station please'),'bishan');assert.equal(spokenName('Jurong East MRT'),'jurong east');});
test('exact spoken names and codes pick one station',()=>{assert.equal(pick('Jurong East'),'jurongeast');assert.equal(pick('bishan station'),'bishan');assert.equal(pick('N S one'),'jurongeast');assert.equal(pick(['one north']),'onenorth');});
test('a clear name inside a phrase is picked, ambiguous speech is not',()=>{assert.equal(pick('I think it is Dhoby Ghaut'),'dhobyghaut');assert.equal(pick('Woodlands'),'woodlands');assert.equal(pick('Bukit'),null);assert.equal(pick('banana'),null);});
test('later recogniser alternatives are tried when the first misses',()=>{assert.equal(pick(['bee shan','Bishan']),'bishan');});
