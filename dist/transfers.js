// Verified against the LTA system map and SimplyGo transfer rules, 2026-12-04.
export const transferSource='https://www.simplygo.com.sg/transfer-fare-rules/';
export const unpaidTransfers={
 newton:{lines:['NS','DT'],codes:['NS21','DT11']},
 tampines:{lines:['EW','DT'],codes:['EW2','DT32']},
 bukitpanjang:{lines:['BP','DT'],codes:['BP6','DT1']}
};
export function unpaidTransfer(id,from,to){const info=unpaidTransfers[id];if(!info||!from||!to||from===to)return null;return info.lines.includes(from)&&info.lines.includes(to)?{...info,minutes:15,source:transferSource}:null;}
export function separatesBadges(id,a,b){return !!unpaidTransfer(id,a?.match(/^[A-Z]+/)?.[0],b?.match(/^[A-Z]+/)?.[0]);}
export const unpaidTransferNote='Tap out and tap in within 15 minutes to transfer between lines.';
