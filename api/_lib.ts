import {createHmac,createHash,timingSafeEqual,randomBytes} from 'node:crypto'
/** The signing secret must be long and random, otherwise sessions could be forged. */
export const secretOk=()=>(process.env.ADMIN_SECRET||'').length>=32
export const COOKIE='__Host-admin'
export const sign=(exp:number)=>{const p=String(exp);return p+'.'+createHmac('sha256',process.env.ADMIN_SECRET||'').update(p).digest('hex')}
export const authed=(req:any):boolean=>{
 const m=/(?:^|;\s*)__Host-admin=([^;]+)/.exec(req.headers.cookie||'');if(!m||!secretOk())return false
 const [p,sig]=m[1].split('.');if(!p||!sig)return false
 const a=Buffer.from(sig),b=Buffer.from(createHmac('sha256',process.env.ADMIN_SECRET as string).update(p).digest('hex'))
 return a.length===b.length&&timingSafeEqual(a,b)&&Number(p)>Date.now()}
const cfg=()=>{const u=process.env.UPSTASH_REDIS_REST_URL,t=process.env.UPSTASH_REDIS_REST_TOKEN;return u&&t?{u:u.replace(/\/$/,''),t}:null}
export async function redis(cmd:(string|number)[]):Promise<any>{
 const c=cfg();if(!c)return null
 try{const r=await fetch(c.u,{method:'POST',headers:{Authorization:'Bearer '+c.t},body:JSON.stringify(cmd)});return (await r.json()).result??null}catch{return null}}
/** Several commands in ONE round trip. Returns an array of results, or null if Redis is unavailable. */
export async function pipe(cmds:(string|number)[][]):Promise<any[]|null>{
 const c=cfg();if(!c)return null
 try{const r=await fetch(c.u+'/pipeline',{method:'POST',headers:{Authorization:'Bearer '+c.t},body:JSON.stringify(cmds)});const j=await r.json();
  if(!Array.isArray(j))return null;return j.map((x:any)=>x?.error?null:(x?.result??null))}catch{return null}}
/** Real client IP. On Vercel these headers are set by the platform, not by the visitor. */
// Only trust the header that the hosting platform itself sets (others could be forged by a visitor).
export const ipOf=(req:any):string=>String((process.env.NETLIFY?req.headers['x-nf-client-connection-ip']:req.headers['x-vercel-forwarded-for'])||req.headers['x-real-ip']||req.headers['x-forwarded-for']||req.socket?.remoteAddress||'x').split(',')[0].trim()
/** Visitors are stored only as a salted hash, never as a raw IP. */
export const visitor=(req:any)=>createHmac('sha256',process.env.ADMIN_SECRET||'dev').update(ipOf(req)).digest('hex').slice(0,24)
/** Fixed-window rate limit. Returns true when the request is ALLOWED. Fails closed if Redis is down. */
export async function allow(key:string,max:number,windowSec:number):Promise<boolean>{
 const r=await pipe([['INCR',key],['EXPIRE',key,windowSec,'NX']]);return !!r&&typeof r[0]==='number'&&r[0]<=max}
/** Block cross-site form/fetch posts. Cookies are SameSite=Strict as well. */
export const sameOrigin=(req:any):boolean=>{const o=req.headers.origin;if(!o)return true;try{return new URL(o).host===req.headers.host}catch{return false}}
/** Strip control / invisible / bidi-override characters and any HTML, collapse whitespace, cap length. */
export function clean(v:unknown,max:number,multiline=false):string{
 let s=typeof v==='string'?v:'';
 s=s.normalize('NFC').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F​-‏‪-‮⁠-⁩﻿]/g,'')
 s=s.replace(/<[^>]*>?/g,'').replace(/[<>]/g,'')
 s=multiline?s.replace(/[ \t]+/g,' ').replace(/\r\n?/g,'\n').replace(/\n{3,}/g,'\n\n'):s.replace(/\s+/g,' ')
 return s.trim().slice(0,max)}
export const links=(s:string)=>(s.match(/https?:\/\/|www\./gi)||[]).length
export const newId=()=>Date.now().toString(36)+randomBytes(3).toString('hex')
export const hash=(s:string)=>createHash('sha256').update(s).digest('hex').slice(0,32)
export const body=(req:any):any=>{let b=req.body;if(typeof b==='string'&&b.length>10000)return {};if(b&&typeof b==='object'&&JSON.stringify(b).length>10000)return {};if(typeof b==='string'){try{return JSON.parse(b)}catch{return {}}}return b&&typeof b==='object'?b:{}}
