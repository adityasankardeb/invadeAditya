import {authed,redis} from './_lib.js'
const obj=(a:any)=>{const o:Record<string,number>={};if(Array.isArray(a))for(let i=0;i<a.length;i+=2)o[a[i]]=Number(a[i+1]);return o}
export default async function handler(req:any,res:any){
 if(!authed(req))return res.status(401).json({ok:false})
 const [total,pages,days,log]=await Promise.all([redis(['GET','v:total']),redis(['HGETALL','v:pages']),redis(['HGETALL','v:days']),redis(['LRANGE','v:log',0,9])])
 res.setHeader('Cache-Control','no-store')
 res.status(200).json({total:Number(total||0),pages:obj(pages),days:obj(days),log:(log||[]).map((x:string)=>JSON.parse(x))})}
