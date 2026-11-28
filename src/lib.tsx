import {createContext,useContext,useState,useEffect} from 'react'
import {seed,P as PD} from './data'
import content from './content.json'
const V=content.version
export const ls={get<T>(k:string,d:T):T{try{const v=localStorage.getItem(k);return v?JSON.parse(v) as T:d}catch{return d}},set(k:string,v:unknown){try{localStorage.setItem(k,JSON.stringify(v))}catch{/* ignore */}}}
export type UI={toast:(m:string)=>void;achieve:(t:string,d:string)=>void;theme:string;setTheme:(t:string)=>void}
export const UICtx=createContext<UI>({toast(){},achieve(){},theme:'default',setTheme(){}})
export const useUI=()=>useContext(UICtx)
export type Tweet={id:string;text:string;t:number|string;likes:number;liked:boolean;ro?:boolean}
export type Cm={id:string;name:string;text:string;t:number}
export type Social={likes:number;liked:boolean;count:number;latest:Cm[]}
export const ago=(t:number|string)=>{if(typeof t==='string')return t;const s=Math.max(0,(Date.now()-t)/1000);if(s<60)return 'Just now';if(s<3600)return Math.floor(s/60)+'m';if(s<86400)return Math.floor(s/3600)+'h';if(s<604800)return Math.floor(s/86400)+'d';return new Date(t).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})}
/** Hourglass cursor while anything is loading. Each key is one reason to be busy. */
const busyKeys=new Set<string>()
export const setBusy=(k:string,on:boolean)=>{on?busyKeys.add(k):busyKeys.delete(k);document.body.classList.toggle('busy',busyKeys.size>0)}
export const api=async(url:string,init?:RequestInit)=>{const k='api'+Math.random();setBusy(k,true);try{const r=await fetch(url,{credentials:'same-origin',headers:{'Content-Type':'application/json'},...init});return {ok:r.ok,status:r.status,data:await r.json().catch(()=>null)}}catch{return {ok:false,status:0,data:null}}finally{setBusy(k,false)}}
const errMsg=(r:{status:number;data:any})=>r.data?.error||(r.status===0||r.status===404?'Could not reach the server. Please try again in a moment.':r.status===429?'Too many requests. Please wait a moment.':'Something went wrong. Please try again.')
let cp:Promise<any>|null=null
export const fetchContent=():Promise<any>=>cp??=fetch('/api/content').then(r=>r.ok?r.json():null).catch(()=>null)
const seedFeed:Tweet[]=seed.map((text,i)=>({id:'seed'+i,text,t:'',likes:0,liked:false,ro:true}))
/** The Messages feed. Posted only by the admin; visitors can read and like. Falls back to the starter statuses until the first tweet is posted. */
export function useTweets(){
 const [tweets,setT]=useState<Tweet[]|null>(null),[offline,setOff]=useState(false),{toast}=useUI()
 useEffect(()=>{let live=true;api('/api/tweets').then(r=>{if(!live)return;if(r.ok&&r.data?.ok)setT(r.data.tweets);else setOff(true)});return()=>{live=false}},[])
 const like=async(id:string)=>{const cur=tweets?.find(x=>x.id===id);if(!cur||cur.ro)return;const on=!cur.liked
  const set=(l:boolean,n:number)=>setT(v=>v&&v.map(x=>x.id===id?{...x,liked:l,likes:n}:x));set(on,Math.max(0,cur.likes+(on?1:-1)))
  const r=await api('/api/tweets',{method:'POST',body:JSON.stringify({action:'like',id,on})})
  if(r.ok&&r.data?.ok)set(r.data.liked,r.data.likes);else{set(cur.liked,cur.likes);toast(errMsg(r))}}
 const loading=tweets===null&&!offline
 return {feed:tweets&&tweets.length?tweets:seedFeed,loading,offline,like,live:!!tweets&&tweets.length>0}
}
const NAME='li_visitor_name'
/** Likes + comments for the photo posts (stored in Redis, deduplicated and rate-limited server side). */
export function usePhotoSocial(ids:string[]){
 const [m,setM]=useState<Record<string,Social>>({}),[offline,setOff]=useState(false),{toast}=useUI(),key=ids.join(',')
 useEffect(()=>{if(!ids.length)return;let live=true;api('/api/photos?ids='+encodeURIComponent(key)).then(r=>{if(!live)return;if(r.ok&&r.data?.ok){setM(r.data.posts);setCaps(r.data.caps||{})}else setOff(true)});return()=>{live=false}},[key])
 const [caps,setCaps]=useState<Record<string,string>>({})
 const get=(id:string):Social=>m[id]||{likes:0,liked:false,count:0,latest:[]}
 const patch=(id:string,f:(s:Social)=>Social)=>setM(v=>({...v,[id]:f(v[id]||{likes:0,liked:false,count:0,latest:[]})}))
 const like=async(id:string,on:boolean)=>{const cur=get(id);if(cur.liked===on)return
  patch(id,s=>({...s,liked:on,likes:Math.max(0,s.likes+(on?1:-1))}))
  const r=await api('/api/photos',{method:'POST',body:JSON.stringify({action:'like',id,on})})
  if(r.ok&&r.data?.ok)patch(id,s=>({...s,liked:r.data.liked,likes:r.data.likes}));else{patch(id,()=>cur);toast(errMsg(r))}}
 const comment=async(id:string,name:string,text:string):Promise<boolean>=>{
  const r=await api('/api/photos',{method:'POST',body:JSON.stringify({action:'comment',id,name,text})})
  if(r.ok&&r.data?.ok){ls.set(NAME,name);patch(id,s=>({...s,count:r.data.count,latest:[...s.latest,r.data.comment].slice(-2)}));return true}
  toast(errMsg(r));return false}
 const all=async(id:string):Promise<Cm[]|null>=>{const r=await api('/api/photos?id='+encodeURIComponent(id));return r.ok&&r.data?.ok?r.data.comments:null}
 return {get,like,comment,all,offline,caps,setCaps,savedName:ls.get(NAME,'')}
}
export type Blog={id:number;title:string;body:string;t:string}
export function useBlogs(){
 const K='li_blogs_v'+V,[blogs,setBlogs]=useState<Blog[]>(()=>ls.get(K,content.blogs as Blog[]))
 useEffect(()=>ls.set(K,blogs),[blogs])
 useEffect(()=>{fetchContent().then(c=>{if(c&&c.blogs)setBlogs(c.blogs)})},[])
 return {blogs,add:(title:string,body:string)=>setBlogs(b=>[{id:Date.now(),title,body,t:new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})},...b]),remove:(id:number)=>setBlogs(b=>b.filter(x=>x.id!==id))}
}
export const track=(p:string)=>{if(p==='/admin')return;fetch('/api/track',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({path:p}),keepalive:true}).catch(()=>{})}
export type Profile={bio:string;status:string}
/** Bio and relationship line, editable from /admin -> Profile. Falls back to the CV text in data.ts. */
export function useProfile(){
 const [p,setP]=useState<Profile>({bio:PD.bio,status:PD.status})
 useEffect(()=>{fetchContent().then(c=>{if(c?.profile)setP({bio:c.profile.bio||PD.bio,status:c.profile.status||PD.status})})},[])
 return [p,setP] as const}
