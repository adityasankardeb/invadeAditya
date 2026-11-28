import {useState,useEffect,useRef} from 'react'
import {NavLink,Link,Outlet,useNavigate} from 'react-router-dom'
import {motion,AnimatePresence} from 'framer-motion'
import {P,friends,tools} from './data'
import {useProfile,useTweets,usePhotoSocial,useBlogs,useUI,ls,ago,type Tweet,type Cm,type Social} from './lib'
import {photos,type Photo} from './photos'
import profile from './assets/profile.jpg'
import lifeLogo from './assets/lifeinvader-logo.png'
const nav=[['profile','Profile'],['messages','Messages'],['blog','Blog'],['posts','Posts'],['friends','Friends'],['stalking','Stalking'],['education','Education'],['contact','Contact']]
const box='bg-[var(--card)] border border-[#D3D6DB] text-ink'
export function Layout(){
 const nv=useNavigate(),{theme,setTheme,toast}=useUI(),clicks=useRef<number[]>([])
 const logo=()=>{const n=Date.now();clicks.current=[...clicks.current.filter(t=>n-t<2000),n]
  if(clicks.current.length>=5){clicks.current=[];const next=theme==='alt'?'default':'alt';setTheme(next);toast(next==='alt'?'Alternate colour scheme on':'Original colour scheme restored')}}
 const ads=[['GitHub','Browse the code','https://github.com/adityasankardeb'],['LinkedIn','Hire a future engineer',P.linkedin],['Instagram','Posts & travel',P.instagram],['Email','Say hello','mailto:'+P.email],['Contact Page','Skip the queue','/contact']]
 return(<div className="min-h-full bg-pink">
  <header className="sticky top-0 z-40 bg-red text-white border-b border-[#9E1116] h-[42px]"><div className="max-w-[980px] mx-auto px-2 sm:px-3 h-full flex items-center gap-2 sm:gap-3">
   <button onClick={logo} aria-label="Lifeinvader logo" className="shrink-0"><img src={lifeLogo} alt="Lifeinvader" className="h-[34px] w-auto" draggable={false}/></button>
   <form onSubmit={e=>{e.preventDefault();const q=(new FormData(e.currentTarget).get("q")||"").toString().trim();q&&nv("/search?q="+encodeURIComponent(q))}}><input name="q" aria-label="Search" placeholder="Search" className="h-6 w-28 sm:w-44 px-2 text-xs text-black rounded-sm outline-none"/></form>
   <span className="hidden md:inline text-xs italic">Let us invade your life.</span>
   <nav className="ml-auto flex gap-3 sm:gap-4 text-xs font-bold"><NavLink to="/">Home</NavLink><NavLink to="/profile" className="hidden sm:block">Profile</NavLink><NavLink to="/" className="hidden sm:block">Sign Out</NavLink></nav></div></header>
  <div className="max-w-[980px] mx-auto p-2 sm:p-3 grid gap-3 grid-cols-1 lg:grid-cols-[180px_minmax(0,540px)_236px]">
   <aside className="min-w-0"><div className="flex lg:block items-center gap-3 mb-2 lg:mb-0"><img src={profile} alt={P.name} className="w-14 h-14 lg:w-full lg:h-auto lg:aspect-square object-cover border border-[#D3D6DB] bg-white p-0.5 lg:p-1 lg:mb-2 shrink-0"/><b className="lg:hidden text-red">{P.name}</b></div>
   <nav className="flex lg:block gap-1 lg:space-y-1 overflow-x-auto lg:overflow-visible pb-1 lg:pb-0 -mx-2 px-2 sm:mx-0 sm:px-0" aria-label="Sections">{nav.map(([p,l])=><NavLink key={p} to={'/'+p} className={({isActive})=>`block whitespace-nowrap shrink-0 px-3 py-2 text-sm border border-[#D3D6DB] ${isActive?'bg-[#FDF2F2] font-bold text-red border-b-[3px] border-b-red lg:border-b lg:border-b-[#D3D6DB] lg:border-l-[3px] lg:border-l-red':'bg-white text-neutral-700 hover:bg-[#FDF2F2]'}`}>{l}</NavLink>)}</nav></aside>
   <main className="min-w-0"><Outlet/></main>
   <aside className={`${box} p-2 h-fit`}><h3 className="text-neutral-500 font-bold text-[11px] uppercase mb-2">Sponsored</h3>
    {ads.map(([a,b,h])=><a key={a} href={h} {...(h.startsWith('http')?{target:'_blank',rel:'noopener noreferrer'}:{})} className="block py-2 border-t border-[#D3D6DB] first:border-0 hover:bg-[#FDF2F2]"><b className="text-red">{a}</b><div className="text-xs">{b}</div></a>)}</aside>
  </div></div>)}
const Row=({k,children}:{k:string;children:React.ReactNode})=><div className="flex even:bg-band odd:bg-white/70 text-sm"><div className="w-24 sm:w-36 shrink-0 p-2 font-bold text-red">{k}</div><div className="p-2 min-w-0 break-words">{children}</div></div>
const Heart=({on,size=20}:{on:boolean;size?:number})=><svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" fill={on?'var(--red)':'none'} stroke={on?'var(--red)':'currentColor'} strokeWidth="2" strokeLinejoin="round"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 2.7 4.5 6.4 4.5c2.1 0 3.8 1.2 5.6 3.3 1.8-2.1 3.5-3.3 5.6-3.3 3.7 0 5.5 3.9 4 7.300C19.5 16.4 12 21 12 21z"/></svg>
const Avatar=({round,size=44}:{round?:boolean;size?:number})=><img src={profile} alt="" style={{width:size,height:size}} className={`object-cover border border-[#D3D6DB] shrink-0 ${round?'rounded-full':''}`}/>
/** Twitter-style row used by Messages, the profile "Recent Updates" and Eyefind. */
function TweetRow({t,like,live}:{t:Tweet;like:(id:string)=>void;live:boolean}){
 return<motion.article layout initial={{opacity:0,y:6}} animate={{opacity:1,y:0}} className="flex gap-3 px-3 py-3 border-b border-[#D3D6DB] last:border-0 hover:bg-band/40">
  <Avatar round/><div className="min-w-0 flex-1"><div className="text-sm leading-tight"><b className="text-red">{P.name}</b> <span className="text-neutral-500 text-xs">@{P.handle}{t.t?' · '+ago(t.t):''}</span></div>
   <p className="text-sm mt-1 whitespace-pre-wrap break-words">{t.text}</p>
   {live&&!t.ro&&<motion.button whileTap={{scale:1.25}} onClick={()=>like(t.id)} aria-pressed={t.liked} aria-label={t.liked?'Unlike':'Like'} className={`mt-2 inline-flex items-center gap-1.5 text-xs font-bold ${t.liked?'text-red':'text-neutral-500 hover:text-red'}`}><Heart on={t.liked} size={16}/>{t.likes}</motion.button>}</div></motion.article>}
function Feed({n}:{n?:number}){const {feed,like,live}=useTweets()
 return<div className={`${box}`}>{feed.slice(0,n).map(t=><TweetRow key={t.id} t={t} like={like} live={live}/>)}</div>}

export function Profile(){
 const [pf]=useProfile()
 return(<div className="space-y-3"><div className={`${box} p-3`}>
  <div className="flex-1"><div className="flex items-start justify-between gap-2"><div><h1 className="text-[20px] font-bold text-red">{P.name}</h1><p className="text-[11px] text-neutral-500 mb-2">Student • {P.location}</p></div><a href={P.linkedin} target="_blank" rel="noopener noreferrer" className="px-3 py-1 text-xs font-bold text-white border border-[#9E1116] bg-gradient-to-b from-[#E0242A] to-[#B81419]">+ Stalk</a></div>
   <div className="border border-red"><Row k="Location">{P.location}</Row><Row k="Relationship">{pf.status}</Row><Row k="Studying">B.Tech CSE (2026–2030), Institute of Engineering and Management, Kolkata</Row>
    <Row k="Languages">{P.skills.join(', ')}</Row><Row k="Tools">{P.tools.join(', ')}</Row><Row k="Strengths">{P.competencies.join(' · ')}</Row><Row k="Interests">{P.interests.join(', ')}</Row>
    <Row k="Email"><a className="underline" href={'mailto:'+P.email}>{P.email}</a></Row><Row k="Elsewhere"><a className="underline" href={P.github} target="_blank" rel="noopener noreferrer">GitHub</a> · <a className="underline" href={P.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a> · <a className="underline" href={P.instagram} target="_blank" rel="noopener noreferrer">Instagram</a></Row></div></div></div>
  <div className={`${box} p-3`}><h2 className="font-black text-red mb-1">About</h2><p className="text-sm whitespace-pre-wrap">{pf.bio}</p>
   <h2 className="font-black text-red mt-3 mb-1">Achievements & Activities</h2>{P.activities.map(([a,b])=><p key={a} className="text-sm"><b>{a}:</b> {b}</p>)}</div>
  <div className="flex gap-1.5">{photos.slice(0,5).map(p=><Link key={p.id} to="/posts" className="flex-1 max-w-[20%]"><img src={p.url} alt={p.caption} className="w-full aspect-square object-cover border border-[#D3D6DB]"/></Link>)}</div><h2 className="font-black text-red">Recent Updates</h2><Feed n={3}/></div>)}
export function Messages(){
 const {feed,loading,offline,like,live}=useTweets()
 return(<div className="space-y-3"><div className={`${box} p-3 flex items-center gap-3`}><Avatar round size={48}/><div><h1 className="text-lg font-black text-red leading-tight">Messages</h1><div className="text-xs text-neutral-500">@{P.handle} · {live?'Latest updates':'Status feed'}</div></div></div>
  {offline&&<p className="text-xs text-neutral-600 bg-band border border-[#D3D6DB] p-2">Live updates are temporarily unavailable.</p>}
  {loading?<div className={`${box} p-4 text-sm`}>Loading…</div>:<div className={box}>{feed.map(t=><TweetRow key={t.id} t={t} like={like} live={live}/>)}</div>}</div>)}
function Post({p,soc,social,focusName}:{p:Photo;soc:ReturnType<typeof usePhotoSocial>;social:Social;focusName:string}){
 const [open,setOpen]=useState(false),[all,setAll]=useState<Cm[]|null>(null),[name,setName]=useState(focusName),[text,setText]=useState(''),[busy,setBusy]=useState(false),[pop,setPop]=useState(0),inp=useRef<HTMLInputElement>(null)
 const {toast}=useUI(),off=soc.offline,cap=soc.caps[p.id]??p.caption
 const doLike=(on:boolean)=>off?toast('Likes are unavailable right now.'):soc.like(p.id,on)
 const dbl=()=>{if(!off){setPop(x=>x+1);setTimeout(()=>setPop(0),700)}doLike(true)}
 const toggle=async()=>{if(open){setOpen(false);return};setOpen(true);const c=await soc.all(p.id);if(c)setAll([...c].reverse())}
 const send=async(e:React.FormEvent)=>{e.preventDefault();if(!text.trim()||busy)return;if(off)return toast('Comments are unavailable right now.');setBusy(true)
  const ok=await soc.comment(p.id,name.trim(),text.trim());setBusy(false);if(ok){setText('');if(open){const c=await soc.all(p.id);if(c)setAll([...c].reverse())}}}
 const shown:Cm[]=open&&all?all:social.latest
 return<article className={`${box}`}>
  <div className="flex items-center gap-2 p-2.5"><Avatar round size={34}/><div className="leading-tight"><b className="text-sm text-red">{P.handle}</b><div className="text-[11px] text-neutral-500">{P.location}</div></div></div>
  <div className="relative select-none" onDoubleClick={dbl}><img src={p.url} alt={p.caption||'Post'} className="w-full max-h-[620px] object-cover bg-neutral-200" draggable={false} loading="lazy"/>
   <AnimatePresence>{pop>0&&<motion.div key={pop} initial={{scale:.4,opacity:.95}} animate={{scale:1.25,opacity:0}} transition={{duration:.7}} className="absolute inset-0 grid place-items-center pointer-events-none"><svg width="96" height="96" viewBox="0 0 24 24" fill="#fff" stroke="#fff"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 2.7 4.5 6.4 4.5c2.1 0 3.8 1.2 5.6 3.3 1.8-2.1 3.5-3.3 5.6-3.3 3.7 0 5.5 3.9 4 7.300C19.5 16.4 12 21 12 21z"/></svg></motion.div>}</AnimatePresence></div>
  <div className="px-3 pt-2.5 flex items-center gap-4"><motion.button whileTap={{scale:1.3}} onClick={()=>doLike(!social.liked)} aria-pressed={social.liked} aria-label={social.liked?'Unlike':'Like'} className={social.liked?'text-red':'text-ink hover:text-red'}><Heart on={social.liked} size={24}/></motion.button>
   <button onClick={()=>inp.current?.focus()} aria-label="Comment" className="text-ink hover:text-red"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"><path d="M21 12a8 8 0 0 1-11.8 7L3 21l2-5.5A8 8 0 1 1 21 12z"/></svg></button></div>
  <div className="px-3 pt-1 text-sm font-bold">{social.likes} {social.likes===1?'like':'likes'}</div>
  {cap&&<p className="px-3 pt-0.5 text-sm whitespace-pre-wrap break-words"><b>{P.handle}</b> {cap}</p>}
  {social.count>shown.length&&<button onClick={toggle} className="px-3 pt-1 text-xs text-neutral-500 hover:underline">View all {social.count} comments</button>}
  {open&&social.count>0&&<button onClick={toggle} className="px-3 pt-1 text-xs text-neutral-500 hover:underline block">Hide comments</button>}
  <div className="px-3 pt-1 space-y-0.5 max-h-72 overflow-auto">{shown.map(c=><p key={c.id} className="text-sm break-words"><b>{c.name}</b> {c.text} <span className="text-[11px] text-neutral-500">{ago(c.t)}</span></p>)}</div>
  <form onSubmit={send} className="mt-2 border-t border-[#D3D6DB] flex flex-wrap items-center gap-1 p-2">
   <input aria-label="Your name" value={name} onChange={e=>setName(e.target.value)} maxLength={24} placeholder="Name (optional)" className="w-28 border border-[#D3D6DB] px-2 py-1 text-xs bg-white text-black"/>
   <input ref={inp} aria-label="Add a comment" value={text} onChange={e=>setText(e.target.value)} maxLength={280} placeholder="Add a comment…" className="flex-1 min-w-[120px] border border-[#D3D6DB] px-2 py-1 text-sm bg-white text-black"/>
   <button disabled={!text.trim()||busy} className="text-sm font-bold text-red disabled:opacity-40 px-2">{busy?'…':'Post'}</button></form></article>}
export function Posts(){
 const soc=usePhotoSocial(photos.map(p=>p.id))
 return(<div className="space-y-3"><div className={`${box} p-3`}><h1 className="font-black text-red text-lg">Posts ({photos.length})</h1><p className="text-xs text-neutral-600">Double-click a photo to like it. More on <a className="underline text-red" href={P.instagram} target="_blank" rel="noopener noreferrer">Instagram @yk.adityaaa_</a></p></div>
  {soc.offline&&<p className="text-xs text-neutral-600 bg-band border border-[#D3D6DB] p-2">Likes and comments are temporarily unavailable.</p>}
  {photos.length===0&&<div className={`${box} p-4 text-sm`}>No posts yet. Check back soon.</div>}
  {photos.map(p=><Post key={p.id} p={p} soc={soc} social={soc.get(p.id)} focusName={soc.savedName}/>)}</div>)}
function Cards({items,key0,verb}:{items:{n:string;lvl:number;b:string}[];key0:string;verb:string}){
 const [c,setC]=useState<Record<string,number>>(()=>ls.get(key0,{}))
 const poke=(n:string)=>{const x={...c,[n]:(c[n]||0)+1};setC(x);ls.set(key0,x)}
 const reset=()=>{setC({});ls.set(key0,{})}
 return<div><div className="flex justify-end mb-2"><button onClick={reset} className="text-xs font-bold px-3 py-1 border-2 border-red text-red bg-band hover:bg-white">↺ Reset all {verb.toLowerCase()}s</button></div><div className="grid sm:grid-cols-2 gap-3">{items.map(it=><motion.div whileHover={{y:-4}} key={it.n} className={`${box} p-3`}>
  <h3 className="text-xl font-black text-red">{it.n}</h3><p className="text-sm my-2">{it.b}</p>
  <div className="h-2 bg-band border border-red"><motion.div className="h-full bg-red" initial={{width:0}} animate={{width:it.lvl+'%'}}/></div><div className="text-xs mb-2">Proficiency {it.lvl}%</div>
  <button onClick={()=>poke(it.n)} className="text-xs font-bold px-3 py-1 bg-red text-white">{verb} · {c[it.n]||0}</button></motion.div>)}</div></div>}
export const Friends=()=><Cards items={friends} key0="li_friends" verb="Poke"/>
export const Stalking=()=><Cards items={tools} key0="li_stalk" verb="Stalk"/>
export function Education(){return<div className="space-y-3">{P.edu.map((e,i)=><motion.div initial={{opacity:0,x:-20}} animate={{opacity:1,x:0}} transition={{delay:i*.1}} key={e.deg} className={`${box} p-4`}>
 <div className="text-xs font-bold text-red">{e.when}</div><h3 className="text-lg font-black">{e.deg}</h3><div className="text-sm italic">{e.where}</div><div className="text-sm">{e.note}</div></motion.div>)}</div>}
export function Contact(){
 const [f,setF]=useState({name:'',from:'',subject:'',msg:''}),{toast}=useUI()
 const u=(k:string)=>(e:{target:{value:string}})=>setF({...f,[k]:e.target.value})
 const inp='w-full border border-red p-2 text-sm bg-white text-black'
 return(<form className={`${box} p-4 space-y-2`} onSubmit={e=>{e.preventDefault();const body=`${f.msg}\n\n— ${f.name} (${f.from})`;window.location.href=`mailto:${P.email}?subject=${encodeURIComponent(f.subject||'Hello from Lifeinvader')}&body=${encodeURIComponent(body)}`;toast('Opening your email app…')}}>
  <h2 className="font-black text-red">Contact {P.name}</h2><p className="text-xs">Sends to {P.email} via your email app.</p>
  <input required aria-label="Your name" className={inp} placeholder="Your name" value={f.name} onChange={u('name')}/>
  <input required type="email" aria-label="Your email" className={inp} placeholder="Your email" value={f.from} onChange={u('from')}/>
  <input aria-label="Subject" className={inp} placeholder="Subject" value={f.subject} onChange={u('subject')}/>
  <textarea required aria-label="Message" rows={5} className={inp} placeholder="Message" value={f.msg} onChange={u('msg')}/>
  <button className="bg-red text-white font-bold px-5 py-2">Send</button></form>)}

export function BlogPage(){const {blogs}=useBlogs()
 return<div className="space-y-3"><h2 className="font-black text-red text-xl">Blog</h2>{blogs.length===0&&<div className={`${box} p-4 text-sm`}>No blog posts have been published yet.</div>}
 {blogs.map(b=><article key={b.id} className={`${box} p-4`}><div className="text-xs font-bold text-red">{b.t}</div><h3 className="text-xl font-black">{b.title}</h3><p className="text-sm mt-2 whitespace-pre-wrap">{b.body}</p></article>)}</div>}
