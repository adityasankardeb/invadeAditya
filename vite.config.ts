import {defineConfig} from 'vite'; import react from '@vitejs/plugin-react'
// Netlify provides URL (your live address) at build time; it fills in canonical/share-image links and the sitemap.
const site=(process.env.URL||process.env.SITE_URL||'').replace(/\/$/,'')
const pages=['/','/profile','/messages','/posts','/blog','/friends','/stalking','/education','/contact']
export default defineConfig({base:'/',plugins:[react(),{name:'seo',
 transformIndexHtml:(h:string)=>h.replaceAll('%SITE_URL%',site),
 generateBundle(){
  this.emitFile({type:'asset',fileName:'robots.txt',source:'User-agent: *\nAllow: /\n'+(site?`Sitemap: ${site}/sitemap.xml\n`:'')})
  if(site)this.emitFile({type:'asset',fileName:'sitemap.xml',source:`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(p=>`<url><loc>${site}${p==='/'?'/':p}</loc><changefreq>weekly</changefreq><priority>${p==='/'?'1.0':'0.7'}</priority></url>`).join('\n')}\n</urlset>\n`})}}]})
