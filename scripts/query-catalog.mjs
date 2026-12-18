// node scripts/query-catalog.mjs --q 寒天 --edition jp --as-of 2026-12-18
import fs from 'node:fs/promises';
import {queryPlaces,freshness} from '../data/client.mjs';
const read=async file=>JSON.parse(await fs.readFile(new URL('../data/v1/'+file,import.meta.url),'utf8'));
const [places,editions,sources]=await Promise.all(['places.json','editions.json','sources.json'].map(read));
const args=process.argv.slice(2),opts={};
for(let i=0;i<args.length;i+=2){if(!['--id','--q','--edition','--kind','--as-of'].includes(args[i])||!args[i+1])throw Error('Use --id, --q, --edition, --kind, --as-of with values');opts[args[i].slice(2)]=args[i+1];}
const asOf=opts['as-of']||new Date().toISOString().slice(0,10);
const results=queryPlaces(places,editions,opts).filter(p=>!opts.id||p.id===opts.id).map(p=>({
 ...p,review:Object.fromEntries(['openingHours','prices','paymentMethods','operationalStatus','restroom'].map(k=>[k,freshness(p[k],asOf)])),addressReview:freshness(p.location.address,asOf)
}));
const refs=new Set();function collect(v){if(!v||typeof v!=='object')return;if(Array.isArray(v.sourceRefs))v.sourceRefs.forEach(s=>refs.add(s));for(const x of Object.values(v))if(x&&typeof x==='object')collect(x);}results.forEach(collect);
console.log(JSON.stringify({asOf,realTime:false,count:results.length,results,sources:sources.filter(s=>refs.has(s.id)),note:'Null means unknown. Static historical evidence is not live availability. Edition ranks are editorial.'},null,2));
