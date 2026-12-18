import {createHash} from 'node:crypto';
export const hashRecord=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
export function validateCatalog({places,editions,sources,changes,registry}){
 const fail=m=>{throw Error(m);};
 const ids=new Set(places.map(p=>p.id)),refs=new Set(sources.map(s=>s.id));
 if(ids.size!==places.length||refs.size!==sources.length)fail('Duplicate record/source ID');
 if(registry.length!==places.length||new Set(registry.map(r=>r.id)).size!==registry.length||new Set(registry.map(r=>r.collection+'|'+r.key)).size!==registry.length)fail('ID registry mismatch or duplicate');
 for(const s of sources)if(s.url!==null&&new URL(s.url).protocol!=='https:')fail('Unsafe source URL');
 const states=new Set(['unknown','imported','historical_confirmation','editorial','maintainer_report','merchant_confirmed','independently_verified','published_source','disputed']);
 const validDate=d=>d===null||(typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d);
 function inspect(v,trail){
  if(!v||typeof v!=='object')return;
  if('evidenceState' in v){
   if(!states.has(v.evidenceState)||!Array.isArray(v.sourceRefs)||!validDate(v.observedOn)||!validDate(v.reviewAfter)||!validDate(v.checkedOn??null)||!validDate(v.sourcePublishedOn??null))fail('Invalid assertion '+trail);
   if(v.evidenceState==='unknown'&&(v.value!==null||v.sourceRefs.length||v.observedOn!==null||v.reviewAfter!==null))fail('Unknown assertion contains invented facts '+trail);
   if(v.value===null&&!['unknown','disputed'].includes(v.evidenceState))fail('Null assertion must be unknown or disputed '+trail);
   if(v.value!==null&&!v.sourceRefs.length)fail('Known assertion lacks source '+trail);
   if(['historical_confirmation','merchant_confirmed','independently_verified','maintainer_report'].includes(v.evidenceState)&&!v.observedOn)fail('Dated evidence missing observation date '+trail);
   const dateAnchor=v.observedOn||v.sourcePublishedOn;
   if(v.reviewAfter&&(!dateAnchor||v.reviewAfter<dateAnchor))fail('Review date precedes evidence date '+trail);
   if(v.evidenceState==='published_source'&&!v.checkedOn)fail('Published source needs retrieval date '+trail);
   if(v.sourceRefs.some(id=>!refs.has(id)))fail('Unknown source reference '+trail);
  }
  for(const [k,x] of Object.entries(v))inspect(x,trail+'.'+k);
 }
 for(const p of places){
  const r=registry.find(r=>r.id===p.id);
  if(!r||r.collection!==p.legacy.collection||r.key!==p.legacy.key)fail('Stable ID was reassigned '+p.id);
  inspect(p,p.id);
  if(p.schemaVersion==='1.2.0'&&p.entityType==='food_vendor'){
   if(!p.regularClosures)fail('Fixed closure assertion required '+p.id);
   const closures=p.regularClosures,closed=p.openingHours.value?.weekly.filter(d=>d.closed).map(d=>d.dayOfWeek)||[];
   const official=closures.sourceRefs.some(id=>{const s=sources.find(s=>s.id===id);return s?.officialAnnouncement===true&&['merchant_website','merchant_announcement'].includes(s.publisherType);});
   if((closures.value!==null||closed.length)&&!official)fail('Fixed closures need an official merchant announcement '+p.id);
   if(closed.some(d=>!closures.value?.includes(d)))fail('Weekly closure differs from official closure assertion '+p.id);
  }
  if(p.openingHours.value){const h=p.openingHours.value,days=h.weekly.map(d=>d.dayOfWeek),unknown=h.unknownDays||[];if(new Set(days).size!==days.length||unknown.some(d=>days.includes(d))||[...days,...unknown].sort().join(',')!=='1,2,3,4,5,6,7')fail('Hours must distinguish known and unknown days '+p.id);for(const d of h.weekly)if((d.closed&&d.intervals.length)||(!d.closed&&!d.intervals.length))fail('Inconsistent closed/open intervals '+p.id);}
  if(p.location.mapPoint.isGeographic!==false||p.location.mapPoint.coordinateSpace!=='shilin-illustration-1536x1608')fail('Map pixels must not be geographic '+p.id);
  const geo=p.location.geo.value;
  if(geo&&(!Number.isFinite(geo.latitude)||!Number.isFinite(geo.longitude)||Math.abs(geo.latitude)>90||Math.abs(geo.longitude)>180))fail('Invalid geographic coordinates '+p.id);
  const urls={google:new URL(p.navigation.google),apple:new URL(p.navigation.apple)};
  if(urls.google.protocol!=='https:'||urls.google.hostname!=='www.google.com'||urls.apple.protocol!=='https:'||urls.apple.hostname!=='maps.apple.com')fail('Unexpected navigation host '+p.id);
  const destination=p.navigation.targetLabel+' '+p.location.address.value;
  for(const u of Object.values(urls))if(u.searchParams.get('destination')!==destination)fail('Navigation destination differs from record '+p.id);
  const history=changes.filter(e=>e.placeId===p.id);
  if(!history.length||history[0].type!=='initial_import'||history[0].previousSha256!==null)fail('Missing initial history '+p.id);
  for(let i=1;i<history.length;i++)if(history[i].previousSha256!==history[i-1].resultSha256||!history[i].changedFields?.length)fail('Broken change history '+p.id);
  if(history.at(-1).resultSha256!==hashRecord(p))fail('Record edited without change event '+p.id);
 }
 if(new Set(changes.map(e=>e.eventId)).size!==changes.length||changes.some(e=>!ids.has(e.placeId)||!validDate(e.recordedOn)||e.sourceRefs.some(r=>!refs.has(r))))fail('Invalid change event');
 if(new Set(editions.map(e=>e.id)).size!==editions.length)fail('Duplicate edition');
 for(const e of editions){
  if(e.rankingBasis!=='editorial'||e.rankingIsPopularityMeasurement!==false)fail('Rank is not a popularity measurement');
  if(e.items.length!==10||new Set(e.items.map(i=>i.placeId)).size!==10||e.items.map(i=>i.rank).sort((a,b)=>a-b).join(',')!=='1,2,3,4,5,6,7,8,9,10')fail('Invalid Top10 '+e.id);
  for(const i of e.items)if(!ids.has(i.placeId))fail('Unknown ranked place '+i.placeId);
  inspect(e,e.id);
 }
 return {records:places.length,editions:editions.length,sources:sources.length,changes:changes.length};
}
