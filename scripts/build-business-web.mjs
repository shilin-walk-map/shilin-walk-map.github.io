import fs from 'node:fs/promises';
import vm from 'node:vm';
const root=new URL('../',import.meta.url),read=async f=>fs.readFile(new URL(f,root),'utf8');
const [places,sources,policy,editions]=await Promise.all(['places','sources','policy','editions'].map(async n=>JSON.parse(await read('catalog/'+n+'.json'))));
const date=policy.releaseDate,version='discovery-'+date.replaceAll('-',''),foods=places.filter(p=>p.entityType==='food_vendor');
const used=new Set(foods.flatMap(p=>['openingHours','regularClosures','prices','paymentMethods'].flatMap(k=>p[k].sourceRefs)));
const payload={checkedOn:date,places:Object.fromEntries(foods.map(p=>[p.legacy.key,{id:p.id,researchCheckedOn:p.researchCheckedOn,...Object.fromEntries(['openingHours','regularClosures','prices','paymentMethods'].map(k=>[k,p[k]]))}])),sources:Object.fromEntries(sources.filter(s=>used.has(s.id)).map(s=>[s.id,s]))};
const serial=v=>JSON.stringify(v).replaceAll('<','\\u003c');
await fs.writeFile(new URL('business-data.js',root),'window.SHILIN_BUSINESS_DATA='+serial(payload)+';\n');
const context={window:{SHILIN_BUSINESS_DATA:payload},Intl,Date};vm.createContext(context);vm.runInContext(await read('business-info.js'),context);
let app=await read('app.js');
if(!app.includes("window.SHILIN_BUSINESS")){
 const from="$('#shop-dialog').showModal()}";if(!app.includes(from))throw Error('Shop modal insertion point missing');app=app.replace(from,"window.SHILIN_BUSINESS?.render(id,market.id);$('#shop-dialog').showModal()}");
 const poi="$('#place-source').href=p.source;$('#shop-dialog').showModal();";if(!app.includes(poi))throw Error('Landmark modal insertion point missing');app=app.replace(poi,"$('#place-source').href=p.source;window.SHILIN_BUSINESS?.render(null,market.id);$('#shop-dialog').showModal();");
 await fs.writeFile(new URL('app.js',root),app);
}
function metadata(html){return html.replace(/(<script[^>]+type="application\/ld\+json"[^>]*>)([\s\S]*?)(<\/script>)/g,(_,a,json,b)=>{const graph=JSON.parse(json);function visit(node){if(!node||typeof node!=='object')return;if(['CollectionPage','WebPage','Article'].includes(node['@type']))node.dateModified=date;for(const v of Object.values(node))if(v&&typeof v==='object'){if(Array.isArray(v))v.forEach(visit);else visit(v);}}visit(graph);return a+serial(graph)+b;});}
function head(html){html=html.replace(/href="\/styles\.css(?:\?[^\"]*)?"/g,'href="/styles.css?v='+version+'"').replace(/<link rel="stylesheet" href="\/business-info\.css[^\"]*">/g,'').replace(/<link rel="alternate" type="application\/json"[^>]*>/g,'');return metadata(html).replace('</head>','<link rel="stylesheet" href="/business-info.css?v='+version+'"><link rel="alternate" type="application/json" href="/data/v1/places.json" title="Source-based shop reference data"></head>');}
const routes={jp:'ja',hk:'zh-hant-hk',kr:'ko',us:'en-us',cn:'zh-hans',ph:'en-ph',sg:'en-sg',vn:'vi',th:'th',my:'en-my',global:'en',zh:'zh-hant'};
for(const path of ['index.html',...Object.values(routes).map(r=>r+'/index.html')]){
 let html=head(await read(path));html=html.replace(/<script src="\/business-(?:data|info)\.js[^\"]*" defer(?:="")?><\/script>/g,'');
 html=html.replace(/<script src="\/app\.js[^\"]*" defer(?:="")?><\/script>/,()=>'<script src="/business-data.js?v='+version+'" defer></script><script src="/business-info.js?v='+version+'" defer></script><script src="/app.js?v='+version+'" defer></script>');
 if(!html.includes('id="business-info"'))html=html.replace(/(<button id="show-on-map"[\s\S]*?<\/button>)/,m=>m+'<div id="business-info" hidden></div>');
 if(!html.includes('/business-data.js')||!html.includes('id="business-info"'))throw Error('Incomplete modal integration '+path);
 await fs.writeFile(new URL(path,root),html);
}
for(const [market,route] of Object.entries(routes)){
 const path=route+'/guide/index.html';let html=head(await read(path)),count=0;
 html=html.replace(/<article class="guide-food" id="food-(\d+)">([\s\S]*?)<\/article>/g,(_,rank,body)=>{const entry=editions.find(e=>e.id===market).items.find(i=>i.rank===+rank),p=foods.find(p=>p.id===entry.placeId);count++;body=body.replace(/<section class="business-facts"[\s\S]*?<\/section>/g,'');return '<article class="guide-food" id="food-'+rank+'">'+body.replace('<nav class="guide-food-links">',context.window.SHILIN_BUSINESS.html(p.legacy.key,market,4)+'<nav class="guide-food-links">')+'</article>';});
 if(count!==10)throw Error('Expected ten guide records '+market+': '+count);
 html=html.replace(/<p class="guide-date">[\s\S]*?<\/p>/,m=>m.replace(/<time datetime="[^"]+">[^<]+<\/time>/,'<time datetime="'+date+'">'+date+'</time>'));
 await fs.writeFile(new URL(path,root),html);
}
console.log(JSON.stringify({mainPages:13,guides:12,renderedGuideRecords:120,sharedBusinesses:foods.length,sourceLinks:used.size,checkedOn:date}));
