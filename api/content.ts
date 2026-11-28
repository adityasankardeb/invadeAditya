import {authed,redis,clean,allow,sameOrigin,ipOf} from './_lib.js'
export default async function handler(req:any,res:any){
 if(req.method==='GET'){const v=await redis(['GET','content']);res.setHeader('Cache-Control','public, max-age=10, s-maxage=20');try{return res.status(200).json(v?JSON.parse(v):null)}catch{return res.status(200).json(null)}}
 if(req.method==='PUT'){
  res.setHeader('Cache-Control','no-store')
  if(!sameOrigin(req))return res.status(403).json({ok:false})
  if(!authed(req))return res.status(401).json({ok:false})
  if(!(await allow('rl:ct:'+ipOf(req),30,3600)))return res.status(429).json({ok:false,error:'Too many saves. Try later.'})
  const b=req.body;if(!b||!Array.isArray(b.blogs)||b.blogs.length>100||JSON.stringify(b).length>300000)return res.status(400).json({ok:false,error:'Invalid content'})
  const blogs=b.blogs.map((x:any)=>({id:Number.isFinite(Number(x?.id))?Number(x.id):Date.now(),title:clean(x?.title,120),body:clean(x?.body,20000,true),t:clean(x?.t,40)})).filter((x:any)=>x.title&&x.body)
  const done=await redis(['SET','content',JSON.stringify({version:Date.now(),posts:null,blogs,profile:{bio:clean(b.profile?.bio,1200,true),status:clean(b.profile?.status,120)}})]);return res.status(done?200:500).json({ok:!!done})}
 res.status(405).end()}
