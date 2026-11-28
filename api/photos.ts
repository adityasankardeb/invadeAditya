import {authed,pipe,redis,allow,visitor,sameOrigin,clean,links,newId,hash,body} from './_lib.js'
const capsOf=(a:any)=>{const o:Record<string,string>={};if(Array.isArray(a))for(let i=0;i<a.length;i+=2)o[a[i]]=a[i+1];return o}
// Public: GET counts/comments, POST like or comment.  Admin: GET ?recent=1, DELETE comment.
const ID=/^[a-z0-9][a-z0-9_-]{0,59}$/
const MAX_PHOTOS=200,MAX_COMMENTS=200
type C={id:string;name:string;text:string;t:number}
const parse=(a:any):C[]=>(Array.isArray(a)?a:[]).map(x=>{try{const o=JSON.parse(x);return {id:o.id,name:o.name,text:o.text,t:o.t,pid:o.pid}}catch{return null}}).filter(Boolean) as C[]
async function known(id:string){ // only allow a bounded set of post ids so nobody can flood Redis with junk keys
 const r=await pipe([['SISMEMBER','ph:ids',id],['SCARD','ph:ids']]);if(!r)return false
 if(r[0]===1)return true;if((r[1]??0)>=MAX_PHOTOS)return false
 await redis(['SADD','ph:ids',id]);return true}
export default async function handler(req:any,res:any){
 res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff')
 const me=visitor(req)
 if(req.method==='GET'){
  if(req.query?.recent){ // admin moderation list
   if(!authed(req))return res.status(401).json({ok:false})
   const r=await pipe([['LRANGE','pc:recent',0,99]]);return res.status(200).json({ok:true,comments:parse(r?.[0])})}
  if(!(await allow('rl:pg:'+me,90,60)))return res.status(429).json({ok:false,error:'Slow down a little.'})
  const one=String(req.query?.id||'');
  if(one){ if(!ID.test(one))return res.status(400).json({ok:false})
   const r=await pipe([['LRANGE','pc:'+one,0,MAX_COMMENTS-1]]);if(!r)return res.status(503).json({ok:false})
   return res.status(200).json({ok:true,comments:parse(r[0]).map(({id,name,text,t})=>({id,name,text,t}))})}
  const ids=String(req.query?.ids||'').split(',').filter(Boolean).slice(0,60)
  if(!ids.length||!ids.every(i=>ID.test(i)))return res.status(400).json({ok:false})
  const cmds:(string|number)[][]=[];for(const i of ids)cmds.push(['SCARD','pl:'+i],['SISMEMBER','pl:'+i,me],['LLEN','pc:'+i],['LRANGE','pc:'+i,0,1]);cmds.push(['HGETALL','ph:caps'])
  const r=await pipe(cmds);if(!r)return res.status(503).json({ok:false,error:'Backend not configured'})
  const out:Record<string,any>={};ids.forEach((id,n)=>{const o=n*4;out[id]={likes:Number(r[o]||0),liked:r[o+1]===1,count:Number(r[o+2]||0),latest:parse(r[o+3]).map(({id,name,text,t})=>({id,name,text,t})).reverse()}})
  return res.status(200).json({ok:true,posts:out,caps:capsOf(r[ids.length*4])})}
 if(!sameOrigin(req))return res.status(403).json({ok:false})
 if(req.method==='DELETE'){
  if(!authed(req))return res.status(401).json({ok:false})
  const b=body(req),pid=String(b.pid||''),cid=String(b.cid||'');if(!ID.test(pid)||!/^[a-z0-9]{4,30}$/.test(cid))return res.status(400).json({ok:false})
  const r=await pipe([['LRANGE','pc:'+pid,0,-1],['LRANGE','pc:recent',0,-1]]);if(!r)return res.status(503).json({ok:false})
  const find=(a:any)=>(Array.isArray(a)?a:[]).find((x:string)=>{try{return JSON.parse(x).id===cid}catch{return false}})
  const a=find(r[0]),c=find(r[1]);const cmds:(string|number)[][]=[];if(a)cmds.push(['LREM','pc:'+pid,0,a]);if(c)cmds.push(['LREM','pc:recent',0,c])
  if(cmds.length)await pipe(cmds);return res.status(200).json({ok:true})}
 if(req.method!=='POST')return res.status(405).end()
 const b=body(req),id=String(b.id||'');if(!ID.test(id))return res.status(400).json({ok:false,error:'Bad post'})
 if(b.action==='caption'){ // admin only: edit a post's caption
  if(!authed(req))return res.status(401).json({ok:false,error:'Not logged in'})
  const text=clean(b.text,300,true);const r=await pipe([text?['HSET','ph:caps',id,text]:['HDEL','ph:caps',id]]);if(!r)return res.status(503).json({ok:false})
  return res.status(200).json({ok:true,text})}
 if(b.action==='like'){
  if(!(await allow('rl:pl:'+me,30,60)))return res.status(429).json({ok:false,error:'Too many likes. Wait a minute.'})
  if(!(await known(id)))return res.status(400).json({ok:false,error:'Unknown post'})
  const r=await pipe([[b.on?'SADD':'SREM','pl:'+id,me],['SCARD','pl:'+id]]);if(!r)return res.status(503).json({ok:false})
  return res.status(200).json({ok:true,liked:!!b.on,likes:Number(r[1]||0)})}
 if(b.action==='comment'){
  const name=clean(b.name,24)||'Anonymous',text=clean(b.text,280,true)
  if(text.length<1)return res.status(400).json({ok:false,error:'Write something first.'})
  if(links(text)>1||links(name)>0)return res.status(400).json({ok:false,error:'Links are not allowed in comments.'})
  if(!(await allow('rl:pc:'+me,5,600)))return res.status(429).json({ok:false,error:'You are commenting too fast. Try again in a few minutes.'})
  if(!(await known(id)))return res.status(400).json({ok:false,error:'Unknown post'})
  const dup=await redis(['SET','cd:'+hash(me+id+text.toLowerCase()),1,'EX',3600,'NX']);if(dup!=='OK')return res.status(409).json({ok:false,error:'You already posted that comment.'})
  const c={id:newId(),pid:id,name,text,t:Date.now()},raw=JSON.stringify(c)
  const r=await pipe([['LPUSH','pc:'+id,raw],['LTRIM','pc:'+id,0,MAX_COMMENTS-1],['LPUSH','pc:recent',raw],['LTRIM','pc:recent',0,99],['LLEN','pc:'+id]]);if(!r)return res.status(503).json({ok:false})
  return res.status(200).json({ok:true,comment:{id:c.id,name,text,t:c.t},count:Number(r[4]||0)})}
 res.status(400).json({ok:false})}
