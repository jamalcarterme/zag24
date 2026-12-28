# UNIFY MLP frontend
`npm install`, `cp .env.example .env.local`, `npm run dev`.
Vercel env: BACKEND_URL and NEXT_PUBLIC_GOOGLE_CLIENT_ID, then redeploy.
Google Cloud: add your site URL to the OAuth client's Authorized JavaScript origins.
Backend contract: API.md.
Optional env: NEXT_PUBLIC_SITE_URL (set to https://www.unifymlp.com.ng once that domain is live).

Google: set GOOGLE_SITE_VERIFICATION (Search Console "HTML tag" code) and NEXT_PUBLIC_SITE_URL to the live domain, redeploy, then submit /sitemap.xml in Search Console.
