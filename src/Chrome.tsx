import {useEffect,useState} from 'react'
import {useLocation,useNavigate} from 'react-router-dom'
import {motion,AnimatePresence} from 'framer-motion'
import {ls,setBusy as setBusyFlag} from './lib'
import {P,titles} from './data'
type H={p:string;t:string}
const disp=(path:string,search:string)=>path==='/'?'eyefind.info':path==='/search'?'eyefind.info/search'+search:'lifeinvader.com/'+P.handle+path
const btn='px-3 py-1 text-sm font-bold border border-neutral-500 bg-gradient-to-b from-neutral-100 to-neutral-300 hover:from-white active:translate-y-px disabled:opacity-40'
export default function Chrome(){
 const loc=useLocation(),nav=useNavigate()
 const [val,setVal]=useState(''),[busy,setBusy]=useState(false),[showH,setShowH]=useState(false)
 const [hist,setHist]=useState<H[]>(()=>ls.get('eyefind_history',[]))
 useEffect(()=>{setVal(disp(loc.pathname,loc.search));setBusy(true);setBusyFlag('nav',true);setShowH(false)
  const id=setTimeout(()=>{setBusy(false);setBusyFlag('nav',false)},700)
  setHist(h=>{const n=[{p:loc.pathname+loc.search,t:titles[loc.pathname]||'Eyefind'},...h.filter(x=>x.p!==loc.pathname+loc.search)].slice(0,25);ls.set('eyefind_history',n);return n})
  return ()=>clearTimeout(id)},[loc.pathname,loc.search])
 const go=(raw:string)=>{
  const q=raw.trim();if(!q)return
  const k=q.toLowerCase().replace(/^https?:\/\//,'').replace(/^www\./,'').replace(/\/+$/,'')
  if(k==='github'||k==='github.com/adityasankardeb')return void window.open(P.github,'_blank','noopener')
  if(k==='linkedin')return void window.open(P.linkedin,'_blank','noopener')
  if(k==='instagram')return void window.open(P.instagram,'_blank','noopener')
  if(k==='eyefind.info'||k==='eyefind')return nav('/')
  if(k==='lifeinvader.com'||k==='lifeinvader.com/'+P.handle)return nav('/profile')
  const m=k.replace(/^lifeinvader\.com\/(adityasankardeb)?/,'').replace(/^eyefind\.info/,'').replace(/^\//,'')
  const routes=['profile','messages','posts','friends','stalking','education','contact','blog','admin']
  if(m==='photos')return nav('/posts')
  if(routes.includes(m))return nav('/'+m)
  nav('/search?q='+encodeURIComponent(q))}
 return(<div className="bg-[#e4e4e4] border-b border-neutral-400 p-2 select-none relative font-gta">
  <div className="flex items-center gap-1.5">
   <button className={btn} onClick={()=>nav(-1)} title="Back">◀</button>
   <button className={btn+' hidden sm:block'} onClick={()=>nav(1)} title="Forward">▶</button>
   <button className={btn+' hidden sm:block'} onClick={()=>nav('/')} title="Home (Eyefind)">⌂</button>
   <form className="flex-1 min-w-0 flex items-center bg-white rounded-full border border-neutral-400 px-3" onSubmit={e=>{e.preventDefault();go(val)}}>
    <input aria-label="Address or search" className="flex-1 min-w-0 py-1 text-sm outline-none bg-transparent text-black" value={val} onChange={e=>setVal(e.target.value)} onFocus={e=>e.target.select()}/>
    {val&&<button type="button" className="px-1 text-neutral-600 font-bold" onClick={()=>setVal('')} aria-label="Clear">✕</button>}
    <button className="px-2 text-sm font-bold text-neutral-700" aria-label="Go">Go</button>
   </form>
   <div className="relative"><button className={btn} onClick={()=>setShowH(s=>!s)}>History<span className="hidden sm:inline"> ▾</span></button>
    <AnimatePresence>{showH&&<motion.ul initial={{opacity:0,y:-6}} animate={{opacity:1,y:0}} exit={{opacity:0}} className="absolute right-0 top-9 z-50 w-[calc(100vw-1rem)] sm:w-72 max-w-[18rem] max-h-80 overflow-auto bg-white border-2 border-neutral-600 text-sm text-black shadow-xl">
     {hist.length===0&&<li className="p-2">No history yet</li>}
     {hist.map(h=><li key={h.p}><button className="w-full text-left px-2 py-1.5 hover:bg-neutral-200" onClick={()=>nav(h.p)}><b>{h.t}</b><div className="text-xs text-neutral-500 truncate">{disp(h.p.split('?')[0],h.p.includes('?')?'?'+h.p.split('?')[1]:'')}</div></button></li>)}
     <li><button className="w-full text-left px-2 py-1.5 text-red-700 border-t" onClick={()=>{setHist([]);ls.set('eyefind_history',[])}}>Clear history</button></li></motion.ul>}</AnimatePresence></div>
  </div>
  <div className="h-1 mt-2 bg-neutral-500"><AnimatePresence>{busy&&<motion.div key={loc.key} className="h-full bg-sky-600" initial={{width:'0%'}} animate={{width:'100%'}} exit={{opacity:0}} transition={{duration:.6}}/>}</AnimatePresence></div>
 </div>)}
