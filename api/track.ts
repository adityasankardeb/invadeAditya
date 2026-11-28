import {redis,allow,visitor,sameOrigin,body} from './_lib.js'
const PAGES=new Set(['/','/search','/profile','/messages','/posts','/photos','/blog','/friends','/stalking','/education','/contact'])
export default async function handler(req:any,res:any){
 const p=String(body(req).path||'')
 if(req.method!=='POST'||!sameOrigin(req)||!PAGES.has(p))return res.status(204).end()
 if(!(await allow('rl:tk:'+visitor(req),60,60)))return res.status(204).end()
 const d=new Date().toISOString().slice(0,10)
 await Promise.all([redis(['INCR','v:total']),redis(['HINCRBY','v:pages',p,1]),redis(['HINCRBY','v:days',d,1]),redis(['LPUSH','v:log',JSON.stringify({t:Date.now(),p})]),redis(['LTRIM','v:log',0,49])])
 res.status(204).end()}
