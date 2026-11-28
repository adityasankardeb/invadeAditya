import {createHash,timingSafeEqual} from 'node:crypto'
import {sign,redis,ipOf,allow,sameOrigin,secretOk,COOKIE,body} from './_lib.js'
const h=(s:string)=>createHash('sha256').update(s).digest()
export default async function handler(req:any,res:any){
 res.setHeader('Cache-Control','no-store')
 if(req.method!=='POST')return res.status(405).end()
 if(!sameOrigin(req))return res.status(403).json({ok:false})
 const pass=process.env.ADMIN_PASSWORD
 if(!pass||pass.length<10||!secretOk())return res.status(500).json({ok:false,error:'Server is not configured. Set ADMIN_PASSWORD (10+ characters) and ADMIN_SECRET (32+ characters).'})
 const ip=ipOf(req),k='rl:'+ip
 // 5 tries per 15 minutes per IP, and 40 per hour across everyone (stops distributed guessing)
 if(!(await allow(k,5,900))||!(await allow('rl:login:all',40,3600)))return res.status(429).json({ok:false,error:'Too many attempts. Try again later.'})
 const ok=timingSafeEqual(h(String(body(req).password||'')),h(pass))
 if(!ok){await new Promise(r=>setTimeout(r,700));return res.status(401).json({ok:false,error:'Wrong password'})}
 await redis(['DEL',k])
 res.setHeader('Set-Cookie',`${COOKIE}=${sign(Date.now()+6*3600e3)}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=21600`)
 res.status(200).json({ok:true})}
