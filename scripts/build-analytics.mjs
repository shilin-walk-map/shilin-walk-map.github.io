import fs from 'node:fs/promises';
const root=new URL('../',import.meta.url),version='20261218';
const read=p=>fs.readFile(new URL(p,root),'utf8');
const places=JSON.parse(await read('catalog/places.json'));
const destinations=new Map();
const decode=s=>s.replaceAll('&amp;','&').replaceAll('&#39;',"'").replaceAll('&quot;','"');
function key(input){try{const u=new URL(decode(input));return u.hostname+'|'+(u.searchParams.get('destination')||u.searchParams.get('daddr')||'');}catch{return '';}}
for(const p of places)for(const provider of ['google','apple'])if(p.navigation?.[provider])destinations.set(key(p.navigation[provider]),p);
async function files(dir=''){let result=[];for(const e of await fs.readdir(new URL(dir,root),{withFileTypes:true})){if(e.name.startsWith('.')||['node_modules','assets','downloads','catalog'].includes(e.name))continue;const p=dir+e.name;if(e.isDirectory())result.push(...await files(p+'/'));else if(e.name==='index.html')result.push(p);}return result;}
const paths=await files();let navLinks=0;
for(const path of paths){
 let html=await read(path);
 html=html.replace(/<script\b[^>]*src=["'][^"']*\/analytics(?:-config)?\.js[^"']*["'][^>]*><\/script>/g,'').replace(/<link\b[^>]*href=["'][^"']*\/analytics\.css[^"']*["'][^>]*>/g,'');
 const tags='<link rel="stylesheet" href="/analytics.css?v='+version+'"><script src="/analytics-config.js?v='+version+'" defer></script><script src="/analytics.js?v='+version+'" defer></script>';
 // Must execute before the map app redirects a root visitor to a remembered edition.
 const before=html.search(/<script\b[^>]*src=["'][^"']*\/app\.js/);
 if(before>=0)html=html.slice(0,before)+tags+html.slice(before);else html=html.replace('</head>',tags+'</head>');
 html=html.replace(/(\/(?:app|business-info)\.js)\?v=[^"']+/g,'$1?v=analytics-'+version);
 html=html.replace(/<a\b[^>]*>/g,tag=>{const href=tag.match(/\bhref=["']([^"']+)["']/)?.[1];if(!href)return tag;const p=destinations.get(key(href));if(!p||!(/maps\/dir/.test(href)||/maps\.apple\.com/.test(href)))return tag;navLinks++;return tag.replace(/\sdata-track-(?:place|kind)=["'][^"']*["']/g,'').replace(/>$/,' data-track-place="'+p.id+'" data-track-kind="'+(p.entityType==='food_vendor'?'food':p.entityType)+'">');});
 await fs.writeFile(new URL(path,root),html);
}
console.log(JSON.stringify({analyticsHtmlPages:paths.length,trackedNavigationLinks:navLinks,measurementIdConfigured:/"measurementId":\s*"G-/.test(await read('analytics-config.js')),optInOnly:true}));
