# Eyefind + Lifeinvader

Local site only: `npm install && npm run dev` (likes/comments/tweets show a friendly "offline" note).
Full stack incl. admin, likes, comments, tweets: `npx vercel dev`. Deploy on **Vercel** (GitHub Pages cannot run /api).
Add the four env vars from `.env.example` in Vercel -> Settings -> Environment Variables (Upstash Redis + admin password/secret).

## Posts (Instagram-style)
Drop images into `src/photos/` (e.g. `02-golden-hour.jpg` -> caption "Golden hour"). Each becomes a post. Don't rename a photo after it has likes: the filename is its id.
Visitors can like (double-click the photo too) and comment. Server rules: HTML/control chars stripped, 280-char limit, name 24 chars, max 1 link, one like per visitor (salted IP hash), 30 likes/min and 5 comments/10 min per IP, duplicate comments blocked, same-origin only.
Moderate in **/admin -> Comments**.

## Messages (Twitter-style)
Read-only for visitors (they can like). You tweet from **/admin -> Tweets** (needs the signed HttpOnly session cookie). Until your first tweet, visitors see the starter statuses.

## Checks
`npm run build` (frontend typecheck + bundle) and `npm run check:api` (typecheck serverless functions).

## Admin guide (also in /admin -> Help)
Open `/admin`, enter ADMIN_PASSWORD. Tabs: **Overview** (stats), **Tweets** (post/delete Messages), **Posts** (edit photo captions, live instantly), **Comments** (moderate), **Blogs** and **Profile** (edit, then "Publish changes").

## Deploy on Netlify (no Vercel needed)
1. Push this folder to a GitHub repo -> Netlify: Add new site -> Import from Git (build settings are read from `netlify.toml`).
2. Site settings -> Environment variables: add ADMIN_PASSWORD, ADMIN_SECRET (long random string), UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN. Then Deploys -> Trigger deploy.
3. Local full-stack test: `npm i -g netlify-cli && netlify dev`.
The `/api/*` routes are served by `netlify/functions/*` (thin wrappers around `api/*`), so Vercel still works too.

## Security summary
- Admin login: constant-time password check, 5 tries / 15 min per IP plus a global cap, signed HttpOnly + Secure + SameSite=Strict `__Host-` cookie (6 h). The server refuses to start sessions unless ADMIN_PASSWORD >= 10 and ADMIN_SECRET >= 32 characters.
- Every write endpoint checks the request comes from your own site, rate-limits per visitor, caps sizes, and strips HTML/control characters. Only the owner can tweet, edit captions/blogs/profile or delete comments, and this is enforced on the server.
- Strict headers (CSP, HSTS, no framing, no sniffing) are set in `netlify.toml` / `vercel.json`. Dependencies have 0 known vulnerabilities (`npm audit`).
- Secrets live only in environment variables, never in the code.
