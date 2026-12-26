# Station pronunciation and microphone reference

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
| Admiralty | — | Not reviewed |
| Aljunied | al june eat | app-regression |
| Ang Mo Kio | ang more kio | app-regression |
| Bakau | — | Not reviewed |
| Bangkit | — | Not reviewed |
| Bartley | — | Not reviewed |
| Bayfront | — | Not reviewed |
| Bayshore | — | Not reviewed |
| Beauty World | — | Not reviewed |
| Bedok | be dock | app-regression |
| Bedok North | — | Not reviewed |
| Bedok Reservoir | — | Not reviewed |
| Bedok South | — | Not reviewed |
| Bencoolen | — | Not reviewed |
| Bendemeer | — | Not reviewed |
| Bishan | I want to go bishan lah | app-regression |
| Boon Keng | — | Not reviewed |
| Boon Lay | — | Not reviewed |
| Botanic Gardens | — | Not reviewed |
| Braddell | bread dell | app-regression |
| Bras Basah | — | Not reviewed |
| Bright Hill | — | Not reviewed |
| Buangkok | — | Not reviewed |
| Bugis | boogies | app-regression |
| Bukit Batok | — | Not reviewed |
| Bukit Gombak | — | Not reviewed |
| Bukit Panjang | — | Not reviewed |
| Buona Vista | — | Not reviewed |
| Caldecott | — | Not reviewed |
| Canberra | — | Not reviewed |
| Cantonment | — | Not reviewed |
| Cashew | — | Not reviewed |
| Changi Airport | — | Not reviewed |
| Cheng Lim | — | Not reviewed |
| Chinatown | — | Not reviewed |
| Chinese Garden | — | Not reviewed |
| Choa Chu Kang | — | Not reviewed |
| City Hall | — | Not reviewed |
| Clarke Quay | — | Not reviewed |
| Clementi | — | Not reviewed |
| Commonwealth | — | Not reviewed |
| Compassvale | — | Not reviewed |
| Coral Edge | — | Not reviewed |
| Cove | — | Not reviewed |
| Dakota | — | Not reviewed |
| Damai | — | Not reviewed |
| Dhoby Ghaut | dobby gat | app-regression |
| Dover | — | Not reviewed |
| Downtown | — | Not reviewed |
| Esplanade | — | Not reviewed |
| Eunos | u noss | app-regression |
| Expo | — | Not reviewed |
| Fajar | — | Not reviewed |
| Farmway | — | Not reviewed |
| Farrer Park | — | Not reviewed |
| Farrer Road | — | Not reviewed |
| Fernvale | — | Not reviewed |
| Fort Canning | — | Not reviewed |
| Gardens by the Bay | — | Not reviewed |
| Geylang Bahru | — | Not reviewed |
| Great World | — | Not reviewed |
| Gul Circle | — | Not reviewed |
| HarbourFront | — | Not reviewed |
| Havelock | — | Not reviewed |
| Haw Par Villa | — | Not reviewed |
| Hillview | — | Not reviewed |
| Holland Village | — | Not reviewed |
| Hougang | hoe gang | app-regression |
| Hume | — | Not reviewed |
| Jalan Besar | — | Not reviewed |
| Jelapang | — | Not reviewed |
| Joo Koon | jew koon | app-regression |
| Jurong East | — | Not reviewed |
| Kadaloor | — | Not reviewed |
| Kaki Bukit | — | Not reviewed |
| Kallang | car lung | app-regression |
| Kangkar | — | Not reviewed |
| Katong Park | — | Not reviewed |
| Keat Hong | — | Not reviewed |
| Kembangan | — | Not reviewed |
| Kent Ridge | — | Not reviewed |
| Keppel | — | Not reviewed |
| Khatib | — | Not reviewed |
| King Albert Park | — | Not reviewed |
| Kovan | — | Not reviewed |
| Kranji | — | Not reviewed |
| Kupang | — | Not reviewed |
| Labrador Park | — | Not reviewed |
| Lakeside | — | Not reviewed |
| Lavender | — | Not reviewed |
| Layar | — | Not reviewed |
| Lentor | — | Not reviewed |
| Little India | — | Not reviewed |
| Lorong Chuan | lo rong chew an | app-regression |
| MacPherson | — | Not reviewed |
| Marina Bay | — | Not reviewed |
| Marina South Pier | — | Not reviewed |
| Marine Parade | — | Not reviewed |
| Marine Terrace | — | Not reviewed |
| Marsiling | — | Not reviewed |
| Marymount | — | Not reviewed |
| Mattar | — | Not reviewed |
| Maxwell | — | Not reviewed |
| Mayflower | — | Not reviewed |
| Meridian | — | Not reviewed |
| Mountbatten | — | Not reviewed |
| Napier | — | Not reviewed |
| Newton | — | Not reviewed |
| Nibong | — | Not reviewed |
| Nicoll Highway | — | Not reviewed |
| Novena | — | Not reviewed |
| Oasis | — | Not reviewed |
| one-north | — | Not reviewed |
| Orchard | — | Not reviewed |
| Orchard Boulevard | — | Not reviewed |
| Outram Park | — | Not reviewed |
| Pasir Panjang | — | Not reviewed |
| Pasir Ris | passer rees | app-regression |
| Paya Lebar | — | Not reviewed |
| Pending | — | Not reviewed |
| Petir | — | Not reviewed |
| Phoenix | — | Not reviewed |
| Pioneer | pie near | app-regression |
| Potong Pasir | — | Not reviewed |
| Prince Edward Road | — | Not reviewed |
| Promenade | — | Not reviewed |
| Punggol | — | Not reviewed |
| Punggol Coast | — | Not reviewed |
| Punggol Point | — | Not reviewed |
| Queenstown | — | Not reviewed |
| Raffles Place | — | Not reviewed |
| Ranggung | — | Not reviewed |
| Redhill | — | Not reviewed |
| Renjong | — | Not reviewed |
| Riviera | — | Not reviewed |
| Rochor | — | Not reviewed |
| Rumbia | — | Not reviewed |
| Sam Kee | — | Not reviewed |
| Samudera | — | Not reviewed |
| Segar | — | Not reviewed |
| Sembawang | — | Not reviewed |
| Sengkang | — | Not reviewed |
| Senja | — | Not reviewed |
| Serangoon | sarang goon | app-regression |
| Shenton Way | — | Not reviewed |
| Siglap | — | Not reviewed |
| Simei | see may | app-regression |
| Sixth Avenue | — | Not reviewed |
| Somerset | — | Not reviewed |
| Soo Teck | — | Not reviewed |
| South View | — | Not reviewed |
| Springleaf | — | Not reviewed |
| Stadium | — | Not reviewed |
| Stevens | — | Not reviewed |
| Sumang | — | Not reviewed |
| Sungei Bedok | — | Not reviewed |
| Tai Seng | — | Not reviewed |
| Tampines | tam pee nis; tam pee knees | source-informed-respelling |
| Tampines East | — | Not reviewed |
| Tampines West | — | Not reviewed |
| Tan Kah Kee | — | Not reviewed |
| Tanah Merah | tana mera | app-regression |
| Tanjong Katong | — | Not reviewed |
| Tanjong Pagar | tan jong pager | app-regression |
| Tanjong Rhu | — | Not reviewed |
| Teck Lee | — | Not reviewed |
| Teck Whye | — | Not reviewed |
| Telok Ayer | — | Not reviewed |
| Telok Blangah | teh lok blanga | app-regression |
| Thanggam | — | Not reviewed |
| Tiong Bahru | — | Not reviewed |
| Toa Payoh | tower pie oh | app-regression |
| Tongkang | — | Not reviewed |
| Tuas Crescent | — | Not reviewed |
| Tuas Link | — | Not reviewed |
| Tuas West Road | — | Not reviewed |
| Ubi | — | Not reviewed |
| Upper Changi | — | Not reviewed |
| Upper Thomson | — | Not reviewed |
| Woodlands | — | Not reviewed |
| Woodlands North | — | Not reviewed |
| Woodlands South | — | Not reviewed |
| Woodleigh | — | Not reviewed |
| Xilin | — | Not reviewed |
| Yew Tee | — | Not reviewed |
| Yio Chu Kang | you chew kang | app-regression |
| Yishun | ee soon | app-regression |
