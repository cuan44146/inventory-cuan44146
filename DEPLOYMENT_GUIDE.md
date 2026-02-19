# Deployment Guide - Vercel

## Prerequisites
- Node.js 18+ installed
- Git repository setup
- Vercel account

## Local Build Test

Sebelum deploy ke Vercel, test build lokal:

```bash
npm run build
npm run preview
```

## Deployment Steps

### Option 1: Via Vercel CLI

```bash
# Install Vercel CLI
npm install -g vercel

# Login to Vercel
vercel login

# Deploy
vercel
```

### Option 2: Via GitHub Integration

1. Push project ke GitHub
2. Login to [vercel.com](https://vercel.com)
3. Click "Add New..." → "Project"
4. Import GitHub repository
5. Configure project settings (sudah pre-configured via vercel.json)
6. Click "Deploy"

## Environment Variables

Set di Vercel Dashboard > Project Settings > Environment Variables:

```
VITE_BASE_PATH=/
NODE_ENV=production
```

## Performance Optimization

Aplikasi sudah dioptimasi dengan:
- ✅ Code splitting (vendor, ui, xlsx chunks)
- ✅ Terser minification dengan console drop
- ✅ Source map disabled untuk production
- ✅ ES2020 target untuk modern browsers

## Post-Deployment

1. Verify production build: `npm run build`
2. Test at your Vercel URL
3. Monitor analytics di Vercel Dashboard
4. Set custom domain (optional) di Project Settings

## Troubleshooting

### Build fails
- Check `npm run build` lokal
- Verify semua dependencies ter-install
- Check Environment Variables di Vercel

### Performance issues
- Use Vercel Analytics untuk monitor
- Check network tab di DevTools
- Review build output size: `npm run build -- --analyze`

### LocalStorage tidak persist
- Aplikasi sudah menggunakan localStorage
- Check browser DevTools > Application > Storage

## Rollback

Vercel otomatis keep previous deployments:
1. Go to Deployments tab
2. Click deployment yang ingin di-rollback
3. Click "Promote to Production"
