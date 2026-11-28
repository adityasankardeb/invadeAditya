import {authed,sameOrigin,COOKIE} from './_lib.js'
export default function handler(req:any,res:any){
 res.setHeader('Cache-Control','no-store')
 if(req.method==='DELETE'){if(!sameOrigin(req))return res.status(403).json({ok:false});res.setHeader('Set-Cookie',`${COOKIE}=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0`);return res.status(200).json({ok:false})}
 res.status(200).json({ok:authed(req)})}
