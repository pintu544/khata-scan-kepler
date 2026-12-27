// Azure Vision Read proxy. Key server-only (env). No image stored/logged.
const hits=new Map();
export default async function handler(req,res){
  if(req.method!=='POST')return res.status(405).json({error:'method'});
  const ip=String(req.headers['x-forwarded-for']||'x').split(',')[0];
  const now=Date.now(),arr=(hits.get(ip)||[]).filter(t=>now-t<3600e3);
  if(arr.length>=20)return res.status(429).json({error:'rate_limit'});
  arr.push(now);hits.set(ip,arr);
  const key=process.env.AZURE_VISION_API_KEY,ep=(process.env.AZURE_VISION_ENDPOINT||'').replace(/\/$/,'');
  if(!key||!ep)return res.status(503).json({error:'not_configured'});
  const chunks=[];let size=0;
  for await(const c of req){size+=c.length;if(size>3.5*1024*1024)return res.status(413).json({error:'too_big'});chunks.push(c)}
  const buf=Buffer.concat(chunks);
  const magic=(buf[0]===0xff&&buf[1]===0xd8)||(buf[0]===0x89&&buf[1]===0x50)||(buf.toString('ascii',0,4)==='RIFF');
  if(!magic)return res.status(415).json({error:'bad_type'});
  try{
    const r=await fetch(ep+'/vision/v3.2/read/analyze',{method:'POST',headers:{'Ocp-Apim-Subscription-Key':key,'Content-Type':'application/octet-stream'},body:buf});
    if(r.status===429)return res.status(429).json({error:'quota'});
    if(!r.ok)return res.status(502).json({error:'ocr_failed'});
    const op=r.headers.get('operation-location');if(!op)return res.status(502).json({error:'ocr_failed'});
    const deadline=Date.now()+25000;
    while(Date.now()<deadline){
      await new Promise(s=>setTimeout(s,1500));
      const p=await fetch(op,{headers:{'Ocp-Apim-Subscription-Key':key}}).catch(()=>null);
      if(!p)continue;
      const j=await p.json().catch(()=>null);if(!j)continue;
      if(j.status==='succeeded'){
        const lines=[];
        for(const page of j.analyzeResult?.readResults||[])for(const l of page.lines||[])
          lines.push({text:String(l.text||'').slice(0,200),conf:Math.min(...(l.words||[{confidence:0.5}]).map(w=>w.confidence??0.5))});
        return res.status(200).json({lines:lines.slice(0,120)});
      }
      if(j.status==='failed')return res.status(502).json({error:'ocr_failed'});
    }
    return res.status(504).json({error:'timeout'});
  }catch(e){return res.status(502).json({error:'ocr_failed'})}
}
