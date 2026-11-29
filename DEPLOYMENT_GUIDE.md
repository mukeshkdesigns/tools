# Mukesh K Designs Tools — Git & Deployment Guide

Ye project ab **Git** aur **GitHub Actions FTP Auto-Deploy** (bilkul `Blogs` repo jaisa) ke saath setup hai.

## Daily Push Workflow
Jab bhi aap code edit karein:

```powershell
git add .
git commit -m "Describe your change"
git push
```

## One-Time Setup: Hostinger FTP + GitHub Secrets

### 1. Hostinger FTP Account Banayein
Hostinger hPanel → **Files → FTP Accounts** mein jaayein:
- **Directory:** `/public_html/tools`
- **Username:** `tools` *(isse `u618419579.tools` ban jayega, bilkul `u618419579.blogs` jaisa)*
- **Password:** strong password set karein aur **Create** dabayein.

### 2. GitHub Repo mein 3 Secrets Add Karein
`https://github.com/mukeshkdesigns/tools/settings/secrets/actions` par jaake **New repository secret** se ye 3 secrets add karein:
- `FTP_SERVER` → `ftp.mukeshkdesigns.com`
- `FTP_USERNAME` → `u618419579.tools`
- `FTP_PASSWORD` → *(jo password aapne upar step 1 mein banaya)*

*(Note: `.vscode/sftp.json` aur `godmode/config.php` ko `.gitignore` aur FTP exclude list mein rakha gaya hai taaki passwords GitHub par push na hon aur server ka `godmode/config.php` safe rahe.)*
