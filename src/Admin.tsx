import {useEffect,useState} from 'react'
import {useBlogs,useProfile,usePhotoSocial,useUI,ls,api,ago,type Tweet,type Cm} from './lib'
import {photos} from './photos'
import {P as PD} from './data'
import {pages} from './data'
const inp='w-full bg-neutral-800 border border-neutral-600 p-2 text-sm text-white'
const btn='px-3 py-1.5 text-sm font-bold bg-[#2A75B3] text-white hover:bg-[#1b5e96] disabled:opacity-50'
type Stats={total:number;pages:Record<string,number>;days:Record<string,number>;log:{t:number;p:string}[]}
export default function Admin(){
 const [ok,setOk]=useState<boolean|null>(null),[pw,setPw]=useState(''),[err,setErr]=useState(''),[busy,setBusy]=useState(false),[tab,setTab]=useState('Overview')
 const B=useBlogs(),[prof,setProf]=useProfile(),{toast}=useUI()
 useEffect(()=>{api('/api/session').then(r=>setOk(!!r.data?.ok))},[])
 const login=async(e:React.FormEvent)=>{e.preventDefault();setBusy(true);setErr('')
  const r=await api('/api/login',{method:'POST',body:JSON.stringify({password:pw})});setBusy(false);setPw('')
  if(r.data?.ok)setOk(true);else setErr(r.status===0||r.status===404?'Login service not found. Deploy on Netlify or Vercel with the api folder, or run: netlify dev.':r.data?.error||'Login failed')}
 const publish=async()=>{const r=await api('/api/content',{method:'PUT',body:JSON.stringify({blogs:B.blogs,profile:prof})});if(r.ok){ls.set('li_srv_ver',-1);toast('Published to your live site')}else toast(r.status===401?'Session expired — log in again':'Publish failed')}
 if(ok===null)return<div className="min-h-full bg-neutral-900 text-white p-6">Checking session…</div>
 if(!ok)return(<div className="min-h-full bg-neutral-900 grid place-items-center p-4"><form onSubmit={login} className="w-full max-w-sm bg-neutral-800 border border-neutral-600 p-6 space-y-3 text-white">
  <h1 className="text-xl font-black text-[#F4C430]">Admin login</h1>
  <input type="password" autoFocus autoComplete="current-password" aria-label="Password" className={inp} placeholder="Password" value={pw} onChange={e=>setPw(e.target.value)}/>
  {err&&<p className="text-red-400 text-sm">{err}</p>}<button className={btn} disabled={busy||!pw}>{busy?'Checking…':'Enter'}</button></form></div>)
 return(<div className="min-h-full bg-neutral-900 text-white p-4"><div className="max-w-4xl mx-auto">
  <div className="flex flex-wrap gap-2 items-center mb-4"><h1 className="text-xl font-black text-[#F4C430] mr-4">Admin</h1>
   {['Overview','Tweets','Posts','Comments','Blogs','Profile','Help'].map(t=><button key={t} onClick={()=>setTab(t)} className={`px-3 py-1.5 text-sm font-bold ${tab===t?'bg-[#F4C430] text-black':'bg-neutral-700'}`}>{t}</button>)}
   {(tab==='Blogs'||tab==='Profile')&&<button className={btn+' ml-auto'} onClick={publish}>Publish changes</button>}
   <button className={'text-sm underline'+(tab==='Blogs'||tab==='Profile'?'':' ml-auto')} onClick={async()=>{await api('/api/session',{method:'DELETE'});setOk(false)}}>Log out</button></div>
  {tab==='Overview'&&<Overview/>}
  {tab==='Tweets'&&<TweetsTab/>}{tab==='Posts'&&<PostsTab/>}{tab==='Comments'&&<CommentsTab/>}{tab==='Profile'&&<ProfileTab prof={prof} setProf={setProf}/>}{tab==='Help'&&<Help/>}{tab==='Blogs'&&<BlogsTab {...B}/>}
  <p className="text-xs text-neutral-400 mt-6">Tweets, captions and comment deletions are live immediately. Blogs and Profile text go live after you press “Publish changes”.</p></div></div>)}
function Overview(){
 const [s,setS]=useState<Stats|null>(null),[bad,setBad]=useState(false)
 useEffect(()=>{api('/api/stats').then(r=>r.ok?setS(r.data):setBad(true))},[])
 if(bad)return<p>Could not load stats. Check that the Redis environment variables are set.</p>;if(!s)return<p>Loading…</p>
 const today=new Date().toISOString().slice(0,10),name=(p:string)=>pages.find(x=>x.u===p)?.t||(p==='/'?'Eyefind home':p)
 const days=[...Array(7)].map((_,i)=>{const d=new Date(Date.now()-(6-i)*864e5).toISOString().slice(0,10);return [d.slice(5),s.days[d]||0] as [string,number]}),max=Math.max(1,...days.map(d=>d[1]))
 return(<div className="space-y-4"><p className="text-xs text-neutral-400">Counts every visitor on every device (page views, not unique people).</p>
  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">{[['Total page views',s.total],['Profile views',s.pages['/profile']||0],['Views today',s.days[today]||0],['Pages visited',Object.keys(s.pages).length]].map(([k,v])=><div key={k} className="bg-neutral-800 p-3"><div className="text-2xl font-black text-[#F4C430]">{v}</div><div className="text-xs">{k}</div></div>)}</div>
  <div className="bg-neutral-800 p-3"><h3 className="font-bold text-sm mb-2">Last 7 days</h3><div className="flex items-end gap-2 h-28">{days.map(([d,n])=><div key={d} className="flex-1 text-center text-[10px]"><div className="bg-[#2A75B3]" style={{height:n/max*80+'px'}}/>{n}<div>{d}</div></div>)}</div></div>
  <div className="bg-neutral-800 p-3"><h3 className="font-bold text-sm mb-2">Views by page</h3>{Object.entries(s.pages).sort((a,b)=>b[1]-a[1]).map(([p,n])=><div key={p} className="flex justify-between text-sm py-0.5"><span>{name(p)}</span><b>{n}</b></div>)}</div>
  <div className="bg-neutral-800 p-3"><h3 className="font-bold text-sm mb-2">Recent visits</h3>{s.log.map(l=><div key={l.t} className="text-xs text-neutral-300">{new Date(l.t).toLocaleString()} — {name(l.p)}</div>)}</div></div>)}
function TweetsTab(){const [list,setList]=useState<Tweet[]>([]),[t,setT]=useState(''),[busy,setBusy]=useState(false),[err,setErr]=useState(''),{toast}=useUI()
 const load=()=>api('/api/tweets').then(r=>{if(r.ok&&r.data?.ok)setList(r.data.tweets);else setErr('Could not load tweets. Check the Redis environment variables.')})
 useEffect(()=>{load()},[])
 const post=async(e:React.FormEvent)=>{e.preventDefault();if(!t.trim()||busy)return;setBusy(true);const r=await api('/api/tweets',{method:'POST',body:JSON.stringify({action:'create',text:t})});setBusy(false)
  if(r.ok){setT('');setErr('');toast('Tweet posted');load()}else toast(r.status===401?'Session expired — log in again':r.data?.error||'Could not post')}
 const del=async(id:string)=>{if(!confirm('Delete this tweet?'))return;const r=await api('/api/tweets',{method:'DELETE',body:JSON.stringify({id})});if(r.ok)setList(l=>l.filter(x=>x.id!==id));else toast('Delete failed')}
 return(<div className="space-y-3"><form className="space-y-2" onSubmit={post}><textarea aria-label="New tweet" className={inp} rows={3} maxLength={280} value={t} onChange={e=>setT(e.target.value)} placeholder="What's happening?"/>
  <div className="flex items-center gap-3"><button className={btn} disabled={busy||!t.trim()}>{busy?'Posting…':'Tweet'}</button><span className="text-xs text-neutral-400">{t.length}/280</span></div></form>
  {err&&<p className="text-red-400 text-sm">{err}</p>}
  {list.map(x=><div key={x.id} className="bg-neutral-800 p-3 flex gap-3 items-start"><div className="flex-1 text-sm whitespace-pre-wrap break-words">{x.text}<div className="text-xs text-neutral-400 mt-1">{ago(x.t)} · {x.likes} likes</div></div><button className="text-red-400 text-sm font-bold" onClick={()=>del(x.id)}>Delete</button></div>)}
  {!err&&list.length===0&&<p className="text-sm text-neutral-400">No tweets yet. Until you post one, visitors see the starter statuses.</p>}</div>)}
function CommentsTab(){const [list,setList]=useState<(Cm&{pid:string})[]|null>(null),[err,setErr]=useState(''),{toast}=useUI()
 useEffect(()=>{api('/api/photos?recent=1').then(r=>r.ok&&r.data?.ok?setList(r.data.comments):setErr(r.status===401?'Session expired — log in again':'Could not load comments.'))},[])
 const del=async(c:Cm&{pid:string})=>{if(!confirm('Delete this comment?'))return;const r=await api('/api/photos',{method:'DELETE',body:JSON.stringify({pid:c.pid,cid:c.id})});if(r.ok)setList(l=>l&&l.filter(x=>x.id!==c.id));else toast('Delete failed')}
 if(err)return<p className="text-red-400 text-sm">{err}</p>;if(!list)return<p>Loading…</p>
 return(<div className="space-y-2"><p className="text-xs text-neutral-400">Latest 100 comments across all posts. Deleting removes it from the public post immediately.</p>
  {list.map(c=><div key={c.id} className="bg-neutral-800 p-3 flex gap-3 items-start"><div className="flex-1 text-sm break-words"><b>{c.name}</b> {c.text}<div className="text-xs text-neutral-400">on “{c.pid}” · {new Date(c.t).toLocaleString()}</div></div><button className="text-red-400 text-sm font-bold" onClick={()=>del(c)}>Delete</button></div>)}
  {list.length===0&&<p className="text-sm text-neutral-400">No comments yet.</p>}</div>)}
function PostsTab(){const soc=usePhotoSocial(photos.map(p=>p.id)),{toast}=useUI(),[d,setD]=useState<Record<string,string>>({})
 const val=(id:string,def:string)=>d[id]??soc.caps[id]??def
 const save=async(id:string,def:string)=>{const text=val(id,def);const r=await api('/api/photos',{method:'POST',body:JSON.stringify({action:'caption',id,text})})
  if(r.ok&&r.data?.ok){soc.setCaps(c=>{const n={...c};if(r.data.text)n[id]=r.data.text;else delete n[id];return n});setD(x=>{const n={...x};delete n[id];return n});toast('Caption saved')}else toast(r.status===401?'Session expired — log in again':'Could not save caption')}
 return(<div className="space-y-3"><p className="text-xs text-neutral-400">Edit the caption under each photo. Leave it empty to remove the caption. To add or remove photos, put images in <code>src/photos/</code> and redeploy.</p>
  {photos.map(p=><div key={p.id} className="bg-neutral-800 p-3 flex flex-col sm:flex-row gap-3"><img src={p.url} alt="" className="w-full sm:w-28 h-40 sm:h-28 object-cover shrink-0"/>
   <div className="flex-1 space-y-2 min-w-0"><div className="text-xs text-neutral-400 truncate">{p.id}</div><textarea aria-label={'Caption for '+p.id} className={inp} rows={3} maxLength={300} value={val(p.id,p.caption)} onChange={e=>setD({...d,[p.id]:e.target.value})} placeholder="Write a caption…"/>
    <button className={btn} onClick={()=>save(p.id,p.caption)}>Save caption</button></div></div>)}</div>)}
function ProfileTab({prof,setProf}:{prof:{bio:string;status:string};setProf:(p:{bio:string;status:string})=>void}){
 return(<div className="space-y-3"><p className="text-xs text-neutral-400">Edit the text on your Profile page. Press “Publish changes” (top right) to make it live.</p>
  <label className="block text-sm font-bold">Relationship status line<input className={inp+' mt-1 font-normal'} maxLength={120} value={prof.status} onChange={e=>setProf({...prof,status:e.target.value})}/></label>
  <label className="block text-sm font-bold">About / bio<textarea className={inp+' mt-1 font-normal'} rows={8} maxLength={1200} value={prof.bio} onChange={e=>setProf({...prof,bio:e.target.value})}/></label>
  <button className="text-sm underline" onClick={()=>setProf({bio:PD.bio,status:PD.status})}>Reset to original CV text</button></div>)}
function Help(){const h='font-bold text-[#F4C430] mt-4 mb-1'
 return(<div className="text-sm space-y-1 leading-relaxed max-w-2xl"><h2 className="text-lg font-black text-[#F4C430]">How to use this admin panel</h2>
  <h3 className={h}>Getting in</h3><p>Open your site and add <code>/admin</code> to the address (for example <code>yoursite.netlify.app/admin</code>), or type “admin” in the fake address bar. Enter the ADMIN_PASSWORD you set in Netlify. After 5 wrong tries you are locked out for 15 minutes. You stay signed in for 6 hours; press “Log out” when done on a shared device.</p>
  <h3 className={h}>Tweets (Messages page)</h3><p>Type up to 280 characters and press Tweet. It appears instantly on Messages, the Profile page and Eyefind. Delete removes it for everyone, along with its likes.</p>
  <h3 className={h}>Posts (photo captions)</h3><p>Change any caption and press “Save caption” — live immediately. New photos: copy images into <code>src/photos/</code> (name them like <code>03-sunset-walk.jpg</code>) and redeploy. Do not rename a photo that already has likes.</p>
  <h3 className={h}>Comments</h3><p>Shows the latest 100 visitor comments. Delete removes spam or rude comments immediately.</p>
  <h3 className={h}>Blogs and Profile</h3><p>Write blogs and edit your bio / status line, then press <b>Publish changes</b> to make them live. Nothing in these two tabs is public until you publish.</p>
  <h3 className={h}>Overview</h3><p>Page views for the whole site, today’s views, the last 7 days and the latest visits.</p>
  <h3 className={h}>Good to know</h3><p>Likes and comments are stored in Upstash Redis. To change your password, edit ADMIN_PASSWORD in Vercel and redeploy; changing ADMIN_SECRET signs everyone out.</p></div>)}
function BlogsTab({blogs,add,remove}:ReturnType<typeof useBlogs>){const [t,setT]=useState(''),[b,setB]=useState('')
 return(<div className="space-y-3"><form className="space-y-2" onSubmit={e=>{e.preventDefault();if(t.trim()&&b.trim()){add(t.trim(),b.trim());setT('');setB('')}}}>
  <input aria-label="Blog title" className={inp} placeholder="Title" value={t} onChange={e=>setT(e.target.value)}/><textarea aria-label="Blog body" className={inp} rows={10} placeholder="Write your blog…" value={b} onChange={e=>setB(e.target.value)}/><button className={btn}>Add blog</button></form>
  {blogs.map(x=><div key={x.id} className="bg-neutral-800 p-3 flex gap-3"><div className="flex-1"><b>{x.title}</b><div className="text-xs text-neutral-400">{x.t}</div></div><button className="text-red-400 text-sm font-bold" onClick={()=>confirm('Delete this blog?')&&remove(x.id)}>Delete</button></div>)}</div>)}
