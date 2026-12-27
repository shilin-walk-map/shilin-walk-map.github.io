const points = new Set(["cixian","cpc","family-danan","family-jihe","fude","jiantan","kfc","market","seven-chenghe","seven-dazhuan","seven-wenlin","seven-xinfuqing","seven-zhenzhuan","starbucks","tiger","tpac","wc-cixian-marked","好朋友涼麵","家鄉碳烤雞排","寒天Q棒","忠誠號蚵仔煎","海友十全排骨","王子起司馬鈴薯","王記青蛙下蛋","福州世祖胡椒餅士林店","等等燒","花藏雪","豪大大雞排","辛發亭","鍾家原上海生煎包","阿輝麵線","陳記臘腸大香腸"]);
const editions = new Set(["cn","global","hk","jp","kr","my","ph","sg","th","us","vn","zh"]);
const reasons = new Set(['CLOSED_OR_MISSING','MOVED_OR_WRONG_LOCATION','HOURS_ACCESS_OTHER']);
const origin = 'https://shilin-walk-map.github.io';
const maxBytes = 3072, maxNote = 500, hour = 3600000, day = 24 * hour;
const sql = `INSERT OR IGNORE INTO feedback (id, created_at, bucket, point_id, edition, reason, note, fingerprint)
SELECT ?, ?, ?, ?, ?, ?, ?, ? WHERE (SELECT COUNT(*) FROM feedback WHERE bucket = ?) < 40`;
const reply = (status, payload, cors = false) => new Response(payload === null ? null : JSON.stringify(payload), {status, headers:{
  'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',
  'Vary':'Origin', ...(cors ? {'Access-Control-Allow-Origin':origin} : {}),
  ...(status===204 ? {'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Access-Control-Max-Age':'600'} : {}),
}});
async function readBounded(request) {
  if (Number(request.headers.get('Content-Length')) > maxBytes || !request.body) return null;
  const reader = request.body.getReader();
  const buf = new Uint8Array(maxBytes); let n = 0;
  while (true) {
    const {value,done}=await reader.read(); if(done)break;
    if(n + value.length > maxBytes) { await reader.cancel(); return null; }
    buf.set(value,n); n+=value.length;
  }
  return new TextDecoder('utf-8',{fatal:true}).decode(buf.subarray(0,n));
}
export default {
  async fetch(request, env) {
    const url = new URL(request.url), ok = request.headers.get('Origin') === origin;
    if(url.pathname !== '/submit' || url.search) return reply(404,{ok:false});
    if (!ok) return reply(403,{ok:false});
    if (request.method === 'OPTIONS') return request.headers.get('Access-Control-Request-Method') === 'POST' ? reply(204,null,true) : reply(405,{ok:false},true);
    if (request.method !== 'POST') return reply(405,{ok:false},true);
    if (!/^application\/json(?:\s*;|$)/i.test((request.headers.get('Content-Type') || '').trim())) return reply(415,{ok:false},true);
    let payload;
    try {const raw=await readBounded(request); if(raw===null)return reply(413,{ok:false},true); payload=JSON.parse(raw);}
    catch {return reply(400,{ok:false},true);}
    if (!payload || Array.isArray(payload) || typeof payload !== 'object' ||
        Object.keys(payload).sort().join(',') !== 'edition,note,pointId,reason,website') return reply(400,{ok:false},true);
    const {pointId,edition,reason,website,note} = payload;
    if(!points.has(pointId)||!editions.has(edition)||!reasons.has(reason)||website!==''||typeof note!=='string'||note.length>maxNote) return reply(400,{ok:false},true);
    const clean = note.normalize('NFC').trim();
    // This is a basic precaution, not a promise to detect all personal information.
    if(clean.length>maxNote || /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(clean) ||
        /[\w.+-]+@[\w.-]+\.[a-z]{2,}/i.test(clean) || /(?:\+?886[ ().-]*|0)[0-9][0-9 ().-]{7,15}[0-9]/.test(clean))
      return reply(400,{ok:false},true);
    if (!env.FEEDBACK_DB) return reply(503,{ok:false},true);
    const now=Date.now(), bucket=Math.floor(now/hour), id=crypto.randomUUID();
    const token = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify([Math.floor(now/day),pointId,reason,clean])));
    const fingerprint = [...new Uint8Array(token)].map(n=>n.toString(16).padStart(2,'0')).join('');
    try {
      const result=await env.FEEDBACK_DB.prepare(sql).bind(id,now,bucket,pointId,edition,reason,clean,fingerprint,bucket).run();
      if(result.success!==true)return reply(503,{ok:false},true);
      if(!result.meta?.changes){
        const duplicate=await env.FEEDBACK_DB.prepare('SELECT 1 AS found FROM feedback WHERE fingerprint=?').bind(fingerprint).first();
        return duplicate?.found===1?reply(200,{ok:true},true):reply(429,{ok:false},true);
      }
      return reply(201,{ok:true},true);
    } catch {return reply(503,{ok:false},true);}
  },
  async scheduled(_event, env) {
    await env.FEEDBACK_DB.prepare('DELETE FROM feedback WHERE created_at < ?').bind(Date.now()-90*day).run();
  }
};
