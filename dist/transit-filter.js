export const isLRTLine=line=>['BP','SE','SW','PE','PW','BPLRT','SKLRT','PGLRT','STC','PTC'].includes(line);
export const allowsStation=(station,excludeLRT=false)=>!!station&&(!excludeLRT||!station.lines?.length||station.lines.some(line=>!isLRTLine(line)));

export const stationCodes=(station,excludeLRT=false)=>station.codes.filter(code=>!excludeLRT||!isLRTLine(code.match(/^[A-Z]+/)?.[0]));
