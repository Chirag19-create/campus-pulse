# CampusPulse — College Classmate Hub

A fast, shareable, static-first campus hub built for college classmates (ages 18–24) with a **built-in browser Studio CMS** so you can post daily campus updates, upload study notes & PYQs, showcase classmates, and share a live link without touching code.

## Features
- **Campus Pulse Feed:** Daily campus news, pinned urgent alerts, category filters, emoji reactions, and a live class poll.
- **Study Vault:** Notes, previous year papers (PYQs), assignments, and cheat sheets organized by subject & semester—supports both direct file uploads (`PDF`, `DOC`, `SLIDES`, `ZIP`) and external links.
- **The Batch Showcase:** Student cards highlighting skills, featured projects, "Currently Into", and social links (GitHub, Instagram, LinkedIn, Portfolio).
- **Memories & Class Shoutouts:** Campus photo wall + kudos/inside-jokes board.
- **Events & Deadlines:** Live countdown timers + 1-click "Add to Google Calendar".
- **Built-in Browser Studio (`#studio`):** Add/edit/delete everything right in the browser with no coding required.

---

## Run Locally (with Auto-Save & File Uploads)

```powershell
cd C:\Users\Lenovo\Desktop\my-website
npm.cmd install
npm.cmd run dev
```

Open the URL printed in your terminal, click **Studio** in the top-right:
- Any edits or uploaded PDFs/images can be saved straight into `public/data/site-data.json` and `public/uploads/` with **Save to Project Files**.

---

## Share Online for Free (Vercel, Netlify, or GitHub Pages)

1. Create a GitHub repository and push this folder:
   ```powershell
   git init
   git add .
   git commit -m "Initial campus hub"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
2. **Deploy free** using any of:
   - **Vercel:** Import the GitHub repo on [vercel.com](https://vercel.com) → Deploy (uses `vercel.json`).
   - **Netlify:** Import the GitHub repo on [netlify.com](https://netlify.com) → Deploy (uses `netlify.toml`).
   - **GitHub Pages:** Go to repo **Settings → Pages → Source: GitHub Actions** (uses `.github/workflows/deploy.yml`).
3. **Update Daily from Anywhere (Browser CMS → Live Site):**
   - Create a GitHub Fine-Grained Personal Access Token with **Contents: Read & Write** for this repo only.
   - Open your live website → **Studio → Site & Publish** → enter your GitHub username, repo name, branch (`main`), and token (saved only in your own browser).
   - From then on, adding a campus update, uploading notes, or adding a classmate and clicking **Publish Live to GitHub** automatically updates the live website for all your classmates!
