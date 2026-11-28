import {useEffect,useMemo,useState} from 'react'
import {useNavigate,useSearchParams,Link} from 'react-router-dom'
import {motion,AnimatePresence} from 'framer-motion'
import {pages,P} from './data'
import {useTweets,useBlogs,usePhotoSocial,ago} from './lib'
import {photos} from './photos'
import eyefindLogo from './assets/eyefind-logo.png'
import lifeLogo from './assets/lifeinvader-logo.png'
const search=(q:string)=>{const w=q.toLowerCase().split(/\s+/).filter(Boolean);return pages.filter(p=>w.some(x=>(p.t+' '+p.d+' '+p.k).toLowerCase().includes(x)))}
const ext=(u:string)=>!u.startsWith('/')
const rounded={fontFamily:"'VAG Rounded','Arial Rounded MT Bold','Varela Round',Arial,sans-serif"}
const L=({to,children,className}:{to:string;children:React.ReactNode;className?:string})=>ext(to)?<a className={className} href={to} target={to.startsWith('http')?'_blank':undefined} rel="noopener noreferrer">{children}</a>:<Link className={className} to={to}>{children}</Link>
function Head({init=''}:{init?:string}){
 const [q,setQ]=useState(init),nav=useNavigate()
 const run=(s:string)=>s.trim()&&nav('/search?q='+encodeURIComponent(s.trim()))
 const random=()=>{const l=pages.filter(p=>!ext(p.u));const p=l[Math.floor(Math.random()*l.length)];nav(p.u)}
 const day=new Date().toLocaleDateString('en-US',{weekday:'long'})
 return(<header className="border-t-4 border-[#F4C430] bg-[#2A75B3] border-b border-b-[#1F5A93]"><div className="max-w-[960px] mx-auto px-4 py-3 flex flex-wrap items-center gap-4">
  <Link to="/" aria-label="eyefind.info home"><img src={eyefindLogo} alt="eyefind.info" className="h-14 w-auto" draggable={false}/></Link>
  <form className="flex-1 flex items-center gap-2 min-w-0 basis-full sm:basis-auto" onSubmit={e=>{e.preventDefault();run(q)}}>
   <div className="flex-1 flex items-center bg-white rounded px-3 h-8"><span className="text-neutral-500">🔍</span>
    <input aria-label="Search Eyefind" value={q} onChange={e=>setQ(e.target.value)} placeholder="Search Eyefind" className="flex-1 min-w-0 px-2 py-1 outline-none bg-transparent text-black"/></div>
   <button type="button" onClick={random} className="h-8 px-4 font-bold text-xs text-white bg-[#1F5A93] hover:bg-[#164d7c]">RANDOM</button></form>
  <div className="text-white text-xs leading-tight border-l border-white/40 pl-3 flex items-center gap-2"><span className="text-2xl text-[#F4C430]">☀</span><div><b>{day}</b><div>Kolkata</div></div></div></div></header>)}
const cats=[['📱','Media and Entertainment','photography'],['🍔','Food and Drink','Kolkata'],['💲','Money and Services','internship'],['✈','Travel and Transport','Agartala'],['🛍','Fashion and Health','design']]
const ads=[{t:'ADITYA SANKAR DEB',s:'Aspiring Software Developer',to:'/profile',c:'bg-black text-yellow-400'},{t:'HIRE ME',s:'Internships & collaborations',to:'/contact',c:'bg-[#c8102e] text-white'},{t:'B.TECH CSE · IEM KOLKATA',s:'Class of 2030',to:'/education',c:'bg-purple-900 text-white'},{t:'PYTHON · C · C#',s:'Meet my programming languages',to:'/friends',c:'bg-[#2A75B3] text-white'}]
const sites=[['Lifeinvader','/profile','bg-[#c8102e] text-white'],['Messages','/messages','bg-pink-300 text-[#c8102e]'],['Posts','/posts','bg-neutral-800 text-white'],['Friends','/friends','bg-yellow-300 text-black'],['Stalking','/stalking','bg-teal-600 text-white'],['Education','/education','bg-purple-800 text-white'],['Contact','/contact','bg-orange-500 text-white'],['GitHub',P.github,'bg-neutral-900 text-white'],['LinkedIn',P.linkedin,'bg-[#0a66c2] text-white'],['Instagram',P.instagram,'bg-gradient-to-br from-yellow-400 via-pink-500 to-purple-600 text-white']]
const Card=({title,children}:{title:string;children:React.ReactNode})=><section className="bg-white border border-[#D0D7DE]"><h2 className="bg-[#2A75B3] text-white text-xs font-bold uppercase px-3 py-1.5">{title}</h2><div className="p-3">{children}</div></section>
export function Eyefind(){
 const [i,setI]=useState(0),{feed}=useTweets(),{blogs}=useBlogs(),soc=usePhotoSocial(photos.slice(0,6).map(p=>p.id))
 useEffect(()=>{const id=setInterval(()=>setI(x=>(x+1)%ads.length),4000);return()=>clearInterval(id)},[])
 const wom=useMemo(()=>{const l=pages.filter(p=>!ext(p.u));return l[Math.floor(Math.random()*l.length)]},[])
 const ad=ads[i]
 return(<div className="min-h-full bg-[#E8EEF2] text-black"><Head/>
  <nav className="bg-white border-b border-[#D0D7DE]"><div className="max-w-[960px] mx-auto grid grid-cols-2 sm:grid-cols-5">{cats.map(([ic,l,q])=><Link key={l} to={'/search?q='+q} className="flex items-center justify-start gap-2 px-3 py-3 text-xs font-bold leading-tight text-neutral-800 border-r border-[#D0D7DE] last:border-r-0 hover:bg-[#E8EEF2]"><span className="w-8 h-8 shrink-0 bg-[#2A75B3] text-white grid place-items-center">{ic}</span>{l}</Link>)}</div></nav>
  <div className="max-w-[960px] mx-auto p-4 grid gap-4 md:grid-cols-[65fr_35fr]">
   <div className="space-y-4">
    <Card title="News Story of the Day"><div className="text-[10px] uppercase text-neutral-500">Lifeinvader News</div><h3 className="text-lg font-bold text-[#1b5e96]">Local student masters Python, still negotiating with C</h3>
     <p className="text-sm my-2">{P.name}, a first-year B.Tech CSE student in {P.location}, was seen designing posters in Canva, rendering in Blender and building worlds in Unity. Sources say he is open to internships.</p><Link to="/profile" className="text-sm font-bold text-[#2A75B3] hover:underline">Read Full Article »</Link></Card>
    <Card title="Website of the Minute"><Link to={wom.u} className="flex gap-3"><div className="w-[96px] sm:w-[140px] h-[90px] shrink-0 bg-white border border-[#D0D7DE] grid place-items-center"><img src={lifeLogo} alt="Lifeinvader" className="w-[84px] sm:w-[128px]"/></div><div className="min-w-0"><div className="text-[#2A75B3] font-bold text-sm">{wom.t}</div><div className="text-green-700 text-xs break-all">lifeinvader.com/{P.handle}{wom.u}</div><p className="text-xs">{wom.d}</p></div></Link></Card>
    <Card title="Hot Pics — Latest Posts"><div className="grid grid-cols-3 gap-2">{photos.slice(0,6).map(p=><Link key={p.id} to="/posts" className="block relative group"><img src={p.url} alt={p.caption||'Post'} className="w-full aspect-square object-cover border border-[#D0D7DE]" loading="lazy"/>{!soc.offline&&<span className="absolute bottom-0 left-0 right-0 bg-black/60 text-white text-[11px] px-1.5 py-0.5">♥ {soc.get(p.id).likes} · 💬 {soc.get(p.id).count}</span>}</Link>)}{photos.length===0&&<p className="text-sm col-span-3">No posts yet.</p>}</div><Link to="/posts" className="inline-block mt-2 text-sm font-bold text-[#2A75B3] hover:underline">See all posts »</Link></Card>
    <Card title="Latest Blogs">{blogs.length===0?<p className="text-sm">No blog posts have been published yet.</p>:<ul className="space-y-3">{blogs.slice(0,3).map(b=><li key={b.id} className="border-b last:border-0 pb-2"><div className="text-[10px] uppercase text-neutral-500">{b.t}</div><Link to="/blog" className="text-[#1b5e96] font-bold hover:underline">{b.title}</Link><p className="text-xs mt-0.5">{b.body.length>140?b.body.slice(0,140)+'…':b.body}</p></li>)}</ul>}<Link to="/blog" className="inline-block mt-2 text-sm font-bold text-[#2A75B3] hover:underline">Read all blogs »</Link></Card></div>
   <div className="space-y-4">
    <Card title="Sponsored Advert"><AnimatePresence mode="wait"><motion.div key={i} initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}><L to={ad.to} className={`block ${ad.c} w-full max-w-[300px] h-[120px] mx-auto text-center flex flex-col justify-center`}><b className="text-xl tracking-wide">{ad.t}</b><span className="text-xs">{ad.s}</span></L></motion.div></AnimatePresence></Card>
    <Card title="Recent Bleets"><ul className="space-y-2">{feed.slice(0,3).map((p,n)=><li key={p.id} className="text-sm border-b last:border-0 pb-2"><b className="text-[#2A75B3]">@{P.handle}</b> <span className="text-[10px] text-neutral-500">{ago(p.t)}</span> {p.text} <span className="text-[#2A75B3]">#CSE #{n%2?'Coding':'Python'}</span></li>)}</ul></Card></div></div>
  <div className="max-w-[960px] mx-auto px-4 pb-8"><Card title="Eyefind Featured Websites"><div className="grid grid-cols-2 sm:grid-cols-5 gap-2">{sites.map(([n,to,c])=><motion.div whileHover={{scale:1.04}} key={n}><L to={to} className={`${c} h-[75px] flex items-center justify-center font-bold text-sm`}>{n}</L></motion.div>)}</div></Card>
   <p className="text-center text-[11px] text-neutral-500 mt-4">© Eyefind — everything about {P.name}</p></div></div>)}
export function Results(){
 const [sp]=useSearchParams(),q=sp.get('q')||'',r=search(q)
 return(<div className="min-h-full bg-[#E8EEF2] text-black"><Head init={q}/><div className="p-6 max-w-3xl mx-auto bg-white mt-4 border border-neutral-300">
  <p className="text-sm text-neutral-500 mb-4">{r.length} result{r.length!==1&&'s'} for “{q}”</p>
  {r.length===0&&<p>No results. Try “python”, “unity”, “kolkata”, “github” or “projects”.</p>}
  {r.map(p=><motion.div initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} key={p.u} className="mb-5"><L to={p.u} className="text-lg text-[#2A75B3] hover:underline">{p.t}{ext(p.u)?' ↗':''}</L>
   <div className="text-green-700 text-xs">{ext(p.u)?p.u:'lifeinvader.com/adityasankardeb'+p.u}</div><div className="text-sm">{p.d}</div></motion.div>)}</div></div>)}
