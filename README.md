# Limbus Tracker — HorizonXI

FFXI Limbus linkshell tool: chip status, run/sales logging, coin distribution.

## Project structure

```
limbus-tracker/
├── index.html          ← HTML shell only, no logic
├── vercel.json         ← Vercel deployment config
├── css/
│   └── styles.css      ← All styling
├── data/
│   ├── constants.js    ← Game data: chips, bosses, drop tables
│   └── state.js        ← Supabase config, load/save, state object
└── js/
    ├── helpers.js      ← Shared utility functions
    ├── render.js       ← Section renderers (chips / runs / coins)
    └── modals.js       ← All modal builders and their action functions
```

**Where to make common changes:**
- Add/remove a chip type → `data/constants.js`
- Change soap cost → `data/constants.js` (`SOAP_COST`)
- Change Supabase credentials → `data/state.js`
- Change colours → `css/styles.css` (`:root` variables at the top)
- Add a new section → new function in `js/render.js` + a tab in `index.html`

## Setup

### 1. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) → New Project
2. Name it `limbus-tracker`, set a password, choose a region
3. Go to **SQL Editor**, paste and run `supabase-setup.sql`
4. Go to **Project Settings → API**
5. Copy your **Project URL** and **anon/public key**

### 2. Add credentials

Open `data/state.js` and replace:

```js
const SUPABASE_URL  = 'YOUR_SUPABASE_URL';
const SUPABASE_ANON = 'YOUR_SUPABASE_ANON_KEY';
```

### 3. Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/xavierre/limbus-tracker.git
git push -u origin main
```

### 4. Deploy on Vercel

1. Vercel → Add New Project → import `limbus-tracker`
2. Leave all build settings as-is (`vercel.json` handles it)
3. Deploy — every push to `main` redeploys automatically

## How data works

All state is stored as a single JSON blob in Supabase (`limbus_state` table, row `id = 'main'`).
Saves are debounced — 600ms after the last change. The save indicator in the header shows:
- gold pulse = saving
- green = saved
- red = error (check browser console)

Multiple admins can use the site at the same time — last write wins. Refresh to pull latest.

## Boss chip requirements

| Boss | Zone | Chips required |
|---|---|---|
| Proto-Omega | Central Apollyon | Magenta + Charcoal + Smoky + Smalt |
| Proto-Ultima | Central Temenos 4th floor | Orchid + Cerulean + Silver |

Cosmo-Cleanse (soap) = 50,000 gil per person per entry.
