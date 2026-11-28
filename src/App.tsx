import {useEffect,useMemo,useRef,useState} from 'react'
import {Routes,Route,Navigate,useLocation} from 'react-router-dom'
import Admin from './Admin'
import {motion,AnimatePresence} from 'framer-motion'
import Chrome from './Chrome'
import {Eyefind,Results} from './Eyefind'
import {Layout,Profile,Messages,Posts,Friends,Stalking,Education,Contact,BlogPage} from './Lifeinvader'
import {UICtx,ls,track} from './lib'
import {P,pages,titles} from './data'
const K=['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a']
export default function App(){
 const [theme,setThemeS]=useState(()=>ls.get('li_theme','default')),[msg,setMsg]=useState(''),[ach,setAch]=useState<[string,string]|null>(null)
 const setTheme=(t:string)=>{setThemeS(t);ls.set('li_theme',t)}
 useEffect(()=>{document.documentElement.dataset.theme=theme},[theme])
 const toast=(m:string)=>{setMsg(m);setTimeout(()=>setMsg(''),2800)}
 const achieve=(t:string,d:string)=>{setAch([t,d]);setTimeout(()=>setAch(null),4000)}
 const loc=useLocation();useEffect(()=>{track(loc.pathname)},[loc.pathname])
 useEffect(()=>{const p=loc.pathname,pg=pages.find(x=>x.u===p),set=(sel:string,mk:string,attr:string,v:string)=>{let e=document.head.querySelector(sel);if(!e){e=document.createElement(mk);e.setAttribute(attr==='content'?'name':'rel',attr==='content'?'robots':'canonical');document.head.appendChild(e)};e.setAttribute(attr,v)}
  if(p==='/admin'){document.title='Admin';set('meta[name=robots]','meta','content','noindex, nofollow');return}
  document.title=p==='/'?'Aditya Sankar Deb — Aspiring Software Developer, Kolkata | Eyefind':(titles[p]||'Eyefind')+' | Aditya Sankar Deb'
  const dm=document.head.querySelector('meta[name=description]');if(dm&&pg)dm.setAttribute('content',pg.d)
  set('meta[name=robots]','meta','content','index, follow, max-image-preview:large');set('link[rel=canonical]','link','href',location.origin+p)},[loc.pathname])
 const ui=useMemo(()=>({toast,achieve,theme,setTheme}),[theme])
 const kon=useRef(0),buf=useRef(''),themeRef=useRef(theme);themeRef.current=theme
 useEffect(()=>{const h=(e:KeyboardEvent)=>{
  const k=e.key.length===1?e.key.toLowerCase():e.key
  kon.current=k===K[kon.current]?kon.current+1:(k===K[0]?1:0)
  if(kon.current===K.length){kon.current=0;const on=themeRef.current==='secret';setTheme(on?'default':'secret');if(!on)achieve('Achievement Unlocked','Secret Agent — Konami Code · 30G');else toast('Secret mode off')}
  if(e.key.length===1){buf.current=(buf.current+e.key.toLowerCase()).slice(-6)
   if(buf.current==='hireme'){buf.current='';navigator.clipboard?.writeText(P.email).then(()=>toast('Email copied to clipboard: '+P.email),()=>toast('Email: '+P.email))??toast('Email: '+P.email)}}}
  window.addEventListener('keydown',h);return()=>window.removeEventListener('keydown',h)},[])
 return(<UICtx.Provider value={ui}><div className="h-full flex flex-col"><Chrome/>
  <div className="flex-1 overflow-auto"><Routes><Route path="/" element={<Eyefind/>}/><Route path="/search" element={<Results/>}/>
   <Route path="/admin" element={<Admin/>}/><Route element={<Layout/>}><Route path="/profile" element={<Profile/>}/><Route path="/messages" element={<Messages/>}/><Route path="/blog" element={<BlogPage/>}/><Route path="/posts" element={<Posts/>}/><Route path="/photos" element={<Navigate to="/posts" replace/>}/>
    <Route path="/friends" element={<Friends/>}/><Route path="/stalking" element={<Stalking/>}/><Route path="/education" element={<Education/>}/><Route path="/contact" element={<Contact/>}/></Route>
   <Route path="*" element={<Navigate to="/"/>}/></Routes></div>
  <AnimatePresence>{msg&&<motion.div initial={{y:40,opacity:0}} animate={{y:0,opacity:1}} exit={{opacity:0}} className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-black text-white px-5 py-3 border-2 border-white z-[60]">{msg}</motion.div>}
   {ach&&<motion.div initial={{x:-340}} animate={{x:0}} exit={{x:-340}} className="fixed top-24 left-0 z-[60] flex items-center gap-3 bg-black/90 text-white pl-3 pr-6 py-3 border-y-2 border-r-2 border-yellow-400"><div className="w-10 h-10 bg-yellow-400 text-black font-black grid place-items-center">G</div><div><div className="text-xs text-yellow-300 uppercase">{ach[0]}</div><div className="font-bold">{ach[1]}</div></div></motion.div>}</AnimatePresence></div></UICtx.Provider>)}
