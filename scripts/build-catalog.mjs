import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {validateCatalog} from './catalog-integrity.mjs';
const root=new URL('../',import.meta.url);
const read=async n=>JSON.parse(await fs.readFile(new URL('catalog/'+n+'.json',root),'utf8'));
export const hashRecord=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
const [places,editions,sources,changes,policy,registry]=await Promise.all(['places','editions','sources','changes','policy','id-registry'].map(read));
validateCatalog({places,editions,sources,changes,registry});
const research=await read('research').catch(e=>{if(e.code==='ENOENT')return [];throw e;});
const out=new URL('data/v1/',root);await fs.mkdir(new URL('places/',out),{recursive:true});
const files={};
async function write(name,value){const body=JSON.stringify(value,null,2)+'\n';await fs.writeFile(new URL(name,out),body);files[name]={sha256:createHash('sha256').update(body).digest('hex'),bytes:Buffer.byteLength(body)};}
await write('places.json',places);await write('editions.json',editions);await write('sources.json',sources);await write('changes.json',changes);await write('policy.json',policy);
await write('research.json',research);
for(const p of places)await write('places/'+p.id+'.json',p);
await write('quality.json',{
 asOf:policy.releaseDate,recordCount:places.length,editionCount:editions.length,
 assertionCounts:Object.fromEntries(['openingHours','prices','paymentMethods','operationalStatus','restroom'].map(k=>[k,{known:places.filter(p=>p[k].value!==null).length,unknown:places.filter(p=>p[k].value===null).length}])),
 geoKnown:places.filter(p=>p.location.geo.value!==null).length,
 foodResearch:{researched:research.length,fields:Object.fromEntries(['openingHours','regularClosures','prices','paymentMethods'].map(k=>[k,{filled:research.filter(r=>r.fields[k].decision!=='unknown').length,partial:research.filter(r=>r.fields[k].decision==='partially_filled').length,unknown:research.filter(r=>r.fields[k].decision==='unknown').length}]))},
 note:'Known means a published assertion exists, not verified current. Public sources were researched on 2026-12-18; no merchants were contacted and there were no on-site visits. Check coverage, source date, retrieval date, notes and unresolved findings.'
});
const manifest={schemaVersion:policy.schemaVersion,releaseDate:policy.releaseDate,status:policy.status,
 title:'士林夜市在地商業資料庫・第一版底座',description:'Versioned static records with field-level evidence and editorial language editions.',
 realTime:false,serverSideQuery:false,records:places.length,editions:editions.length,
 entrypoints:{allPlaces:'./places.json',placeById:'./places/{id}.json',editions:'./editions.json',sources:'./sources.json',changes:'./changes.json',quality:'./quality.json',research:'./research.json',policy:'./policy.json',schema:'../schemas/place.schema.json',client:'../client.mjs'},
 supportedQueries:['id','text_in_existing_labels_and_addresses','editorial_edition','entity_type','field_evidence_and_review_dates'],
 unsupportedQueries:['open_now','live_prices','nearest_from_gps','real_time_inventory','verified_current_payment_availability'],
 importIsVerification:false,license:policy.licensing,files};
await fs.writeFile(new URL('manifest.json',out),JSON.stringify(manifest,null,2)+'\n');
console.log(JSON.stringify({records:places.length,editions:editions.length,files:Object.keys(files).length,status:policy.status}));
