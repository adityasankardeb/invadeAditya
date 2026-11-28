// Lets the same /api handlers (written for Vercel's req/res) run as Netlify Functions.
type Ev={httpMethod:string;headers:Record<string,string|undefined>;queryStringParameters?:Record<string,string>|null;body?:string|null;isBase64Encoded?:boolean}
export const adapt=(h:(req:any,res:any)=>any)=>async(ev:Ev)=>{
 const headers:Record<string,string>={};for(const [k,v] of Object.entries(ev.headers||{}))if(v!=null)headers[k.toLowerCase()]=v
 let raw=ev.body||'';if(ev.isBase64Encoded)raw=Buffer.from(raw,'base64').toString('utf8')
 let body:any=raw;if((headers['content-type']||'').includes('json')){try{body=raw?JSON.parse(raw):{}}catch{body={}}}
 const out:{status:number;headers:Record<string,string>;body:string}={status:200,headers:{'Content-Type':'application/json'},body:''}
 const res:any={setHeader:(k:string,v:string)=>{out.headers[k]=String(v)},status:(c:number)=>{out.status=c;return res},json:(o:any)=>{out.body=JSON.stringify(o);return res},end:(s?:string)=>{if(s)out.body=s;return res}}
 await h({method:ev.httpMethod,headers,query:ev.queryStringParameters||{},body},res)
 if(out.status===204||out.status===405)out.headers={...out.headers}
 return {statusCode:out.status,headers:out.headers,body:out.body}}
