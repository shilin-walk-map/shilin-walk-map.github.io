/** Static JSON client: usable by a browser or Node. No server-side query API. */
const normalize=s=>String(s??'').normalize('NFKC').toLocaleLowerCase();
export function freshness(assertion,asOf=new Date().toISOString().slice(0,10)){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(asOf))throw Error('asOf must be YYYY-MM-DD');
 if(assertion.value===null||assertion.evidenceState==='unknown')return 'unknown';
 if(assertion.evidenceState==='disputed')return 'disputed';
 if(!assertion.observedOn){if(assertion.sourcePublishedOn){if(assertion.sourcePublishedOn>asOf)return 'not_yet_observed';return assertion.reviewAfter&&asOf>=assertion.reviewAfter?'review_due_source_date':'publication_date_only';}return 'undated';}
 if(assertion.observedOn>asOf)return 'not_yet_observed';
 if(!assertion.reviewAfter)return 'review_not_scheduled';
 return asOf>=assertion.reviewAfter?'review_due':'within_review_window';
}
export function queryPlaces(places,editions,{q='',edition=null,kind=null}={}){
 const selected=edition===null?null:editions.find(e=>e.id===edition);
 if(edition!==null&&!selected)throw Error('Unknown edition: '+edition);
 const rows=selected?.items||[];
 const terms=normalize(q).trim().split(/\s+/).filter(Boolean);
 return places.filter(p=>!kind||p.entityType===kind).filter(p=>!selected||rows.some(r=>r.placeId===p.id)).filter(p=>{
  const labels=editions.flatMap(e=>e.items.filter(i=>i.placeId===p.id).flatMap(i=>[i.displayName.value,i.subtitle.value]));
  const text=normalize([p.id,p.location.address.value,...Object.values(p.names).map(n=>n.value),...labels].join(' '));
  return terms.every(t=>text.includes(t));
 }).sort((a,b)=>selected?rows.find(r=>r.placeId===a.id).rank-rows.find(r=>r.placeId===b.id).rank:a.id.localeCompare(b.id));
}
export async function loadCatalog(baseURL=new URL('./v1/',import.meta.url),fetcher=globalThis.fetch){
 const get=async name=>{const r=await fetcher(new URL(name,baseURL));if(!r.ok)throw Error(`Catalog fetch failed: ${name} (${r.status})`);return r.json();};
 const [manifest,places,editions,sources]=await Promise.all(['manifest.json','places.json','editions.json','sources.json'].map(get));
 return {manifest,places,editions,sources,getPlace:id=>places.find(p=>p.id===id)??null,query:options=>queryPlaces(places,editions,options)};
}
