// Every image you drop into src/photos/ becomes a post automatically (sorted by filename).
// Name files like "01-golden-hour.jpg" -> caption "Golden hour". The id is derived from the filename,
// so likes/comments stay attached to a photo as long as you do not rename it.
const mods=import.meta.glob('./photos/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}',{eager:true,query:'?url',import:'default'}) as Record<string,string>
const base=(p:string)=>(p.split('/').pop()||'').replace(/\.[^.]+$/,'')
const seen=new Set<string>()
export type Photo={id:string;url:string;caption:string}
export const photos:Photo[]=Object.entries(mods).sort(([a],[b])=>a.localeCompare(b)).map(([p,url],i)=>{
 const b=base(p);let id=b.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,50)||'photo-'+(i+1)
 while(seen.has(id))id+='-x';seen.add(id)
 const words=b.replace(/^[\d\s._-]+/,'').replace(/[-_]+/g,' ').trim()
 return {id,url,caption:words?words.charAt(0).toUpperCase()+words.slice(1):''}})
