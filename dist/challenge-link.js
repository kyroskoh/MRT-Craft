import {allowsStation} from './transit-filter.js';
import {stations} from './network.js?v=2.15.11';
export function challengeLink(base,{from,to,objective,excludeLRT=false}){if(!allowsStation(stations[from],excludeLRT)||!allowsStation(stations[to],excludeLRT)||!['stops','transfers','time'].includes(objective))throw Error('Invalid custom puzzle');const link=new URL(base);link.search='';link.hash='';link.searchParams.set('from',from);link.searchParams.set('to',to);link.searchParams.set('objective',objective);if(excludeLRT)link.searchParams.set('excludeLRT','1');return link.href;}
