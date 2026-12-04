import {writeFileSync} from 'node:fs';
import {stations} from '../dist/network.js';
import {pronunciationAliases} from '../dist/pronunciations.js';
const header=`# Station pronunciation and microphone reference

This inventory covers every station in the app's active network, not every possible Singapore accent pronunciation. No complete verified station pronunciation lexicon was located. Canonical spellings come from the app network; a blank variant means **not reviewed**, not unsupported. Names still use the existing exact/fuzzy matcher.

## Sources and evidence

- [IMDA National Speech Corpus](https://www.imda.gov.sg/how-we-can-help/national-speech-corpus): a source for future Singapore-English evaluation, not a station dictionary imported into this app. Access and licensing must be reviewed before using recordings.
- [Koh et al., Interspeech 2019](https://www.isca-archive.org/interspeech_2019/koh19_interspeech.html): primary paper describing the corpus and locally relevant vocabulary. No corpus recordings or lexicon have been downloaded or used to train this app.
- [NHB Tampines Heritage Trail](https://www.roots.gov.sg/-/media/Roots/Files/tampines-heritage-trail/nhb_tampines_trail-booklet.pdf): documents the spelling/pronunciation discussion, including “tam-pee-nis.” Our transcript respellings are approximate, not official phonetic notation.
- [LTA station names dataset](https://data.gov.sg/datasets/d_d312a5b127e1ae74299b8ae664cedd4e/view): official English/Chinese naming reference, with older coverage. Names/translations alone do not establish pronunciation. Do not infer Chinese, Malay or Tamil recognition from this English reference.

**app-regression** entries are app-authored synthetic recognizer transcripts already exercised in unit tests. They are not recordings, measured accuracy, or claims about how every Singaporean speaks. **source-informed-respelling** entries have a cited linguistic clue but still need real-speaker/device validation. No accent is treated as the only correct one.

## Matching and review

The mic uses browser speech recognition with en-SG first and en-GB/en-US fallback (including empty recognition sessions, with a prompt to speak again). It matches returned text locally; this dictionary cannot retrain the browser or guarantee recognition. Names only: spoken station/line codes remain rejected. Exact transcript aliases apply only to stations in the current allowed pool, and collisions require manual selection. Existing conservative fuzzy checks remain in place.

For each new variant, record the station ID, exact transcript, source/evidence status and consented device/browser test outcome. Test confusion with neighboring names, prefixes (Tampines/East/West), ordinary words and spoken codes before adding it. Never upload users' audio automatically. Future/experimental stations fall back to their scenario names; unannounced names have no verified pronunciation.

Edit dist/pronunciations.js, add meaningful dictation tests, then run node scripts/generate-pronunciation-reference.mjs and npm test. Generated table below includes unreviewed stations explicitly.

## Active station inventory

| Station | Accepted transcript examples | Evidence |
| --- | --- | --- |
`;
const rows=Object.values(stations).sort((a,b)=>a.name.localeCompare(b.name)).map(s=>{const e=pronunciationAliases[s.id];return '| '+s.name+' | '+(e?.variants.join('; ')??'—')+' | '+(e?.evidence??'Not reviewed')+' |';});
writeFileSync(new URL('../docs/PRONUNCIATIONS.md',import.meta.url),header+rows.join('\n')+'\n');
