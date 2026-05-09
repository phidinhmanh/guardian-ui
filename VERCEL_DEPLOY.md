# Deploy Guardian UI to Vercel

## 1. Import GitHub repo
Open Vercel dashboard → Add New Project → Import `phidinhmanh/guardian-ui`.

## 2. Configure environment variable
In Project Settings → Environment Variables, add:

```bash
NEXT_PUBLIC_API_URL=https://your-backend-url.up.railway.app
```

Use same value for Production, Preview, and Development unless testing separate backends.

## 3. Deploy and verify
Vercel should auto-detect Next.js. Keep defaults:

```bash
Build Command: npm run build
Output Directory: .next
Install Command: npm install
```

After deploy, open app and verify frontend calls backend URL from `NEXT_PUBLIC_API_URL`.