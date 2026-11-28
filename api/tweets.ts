import {authed,pipe,allow,visitor,sameOrigin,clean,newId,body} from './_lib.js'
// Public: read the feed, like. Admin only (signed HttpOnly cookie): create / delete.
const MAX=500
type T={id:string;text:string;t:number}
export default async function handler(req:any,res:any){
 res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff')
 const me=visitor(req)
 if(req.method==='GET'){
  if(!(await allow('rl:tg:'+me,60,60)))return res.status(429).json({ok:false,error:'Slow down a little.'})
  const r=await pipe([['LRANGE','tw',0,49]]);if(!r)return res.status(503).json({ok:false,error:'Backend not configured'})
  const items:T[]=(r[0]||[]).map((x:string)=>{try{return JSON.parse(x)}catch{return null}}).filter(Boolean)
  const cmds:(string|number)[][]=[];for(const t of items)cmds.push(['SCARD','tl:'+t.id],['SISMEMBER','tl:'+t.id,me])
  const l=cmds.length?await pipe(cmds):[];if(!l)return res.status(503).json({ok:false})
  return res.status(200).json({ok:true,tweets:items.map((t,i)=>({id:t.id,text:t.text,t:t.t,likes:Number(l[i*2]||0),liked:l[i*2+1]===1}))})}
 if(!sameOrigin(req))return res.status(403).json({ok:false})
 const b=body(req)
 if(req.method==='POST'&&b.action==='like'){
  const id=String(b.id||'');if(!/^[a-z0-9]{4,30}$/.test(id))return res.status(400).json({ok:false})
  if(!(await allow('rl:tl:'+me,30,60)))return res.status(429).json({ok:false,error:'Too many likes. Wait a minute.'})
  const ex=await pipe([['LRANGE','tw',0,MAX-1]]);const live=(ex?.[0]||[]).some((x:string)=>{try{return JSON.parse(x).id===id}catch{return false}})
  if(!live)return res.status(404).json({ok:false,error:'Tweet not found'})
  const r=await pipe([[b.on?'SADD':'SREM','tl:'+id,me],['SCARD','tl:'+id]]);if(!r)return res.status(503).json({ok:false})
  return res.status(200).json({ok:true,liked:!!b.on,likes:Number(r[1]||0)})}
 // everything below is admin-only
 if(!authed(req))return res.status(401).json({ok:false,error:'Not logged in'})
 if(req.method==='POST'&&b.action==='create'){
  const text=clean(b.text,280,true);if(!text)return res.status(400).json({ok:false,error:'Empty tweet'})
  const t:T={id:newId(),text,t:Date.now()}
  const r=await pipe([['LPUSH','tw',JSON.stringify(t)],['LTRIM','tw',0,MAX-1]]);if(!r)return res.status(503).json({ok:false})
  return res.status(200).json({ok:true,tweet:{...t,likes:0,liked:false}})}
 if(req.method==='DELETE'){
  const id=String(b.id||'');if(!/^[a-z0-9]{4,30}$/.test(id))return res.status(400).json({ok:false})
  const r=await pipe([['LRANGE','tw',0,-1]]);const raw=(r?.[0]||[]).find((x:string)=>{try{return JSON.parse(x).id===id}catch{return false}})
  if(raw)await pipe([['LREM','tw',0,raw],['DEL','tl:'+id]]);return res.status(200).json({ok:true})}
 res.status(405).end()}
