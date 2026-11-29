# Mukesh K Designs Tools — Git & Deployment Guide

Ye project ab **Git** ke saath setup ho chuka hai (jaise `Blogs` aur `TypePair`).

## Daily Push Workflow (Easy Way)
Jab bhi aap code edit karein:

```powershell
git add .
git commit -m "Describe your change"
git push
```

## One-Time GitHub Repo Connect (Agar `tools` repo abhi GitHub par nahi bana hai)
1. GitHub (`mukeshkdesigns`) par naya **Private/Public** repository banayein: `tools` (without README/gitignore).
2. Local mein remote already set hai (`https://github.com/mukeshkdesigns/tools.git`), bas pehli baar push karein:
   ```powershell
   git push -u origin main
   ```

## Auto-Deploy to Hostinger (2 Options — Jo Aapko Easy Lage)

### Option A: Hostinger Git Auto-Deploy (Bilkul `TypePair` jaisa)
1. Hostinger hPanel → **Git** section mein jaayein.
2. Repository: `https://github.com/mukeshkdesigns/tools.git`, Branch: `main`, Directory: `public_html/tools`.
3. Auto-Deployment Webhook ON karein. Har `git push` par site live update ho jayegi.

### Option B: GitHub Actions SFTP Auto-Deploy (Bilkul `Blogs` jaisa)
`.github/workflows/deploy.yml` already added hai. GitHub Repo → **Settings → Secrets and variables → Actions** mein ye 5 secrets add karein:
- `SFTP_HOST`: `93.127.208.193`
- `SFTP_PORT`: `65002`
- `SFTP_USERNAME`: `u219095301`
- `SFTP_PASSWORD`: *(apna `.vscode/sftp.json` wala SFTP password)*
- `SFTP_REMOTE_PATH`: `/home/u219095301/domains/mukeshkdesigns.com/public_html/tools`

*(Note: `.vscode/sftp.json` aur `godmode/config.php` ko `.gitignore` mein rakha gaya hai taaki passwords GitHub par kabhi push na hon.)*

