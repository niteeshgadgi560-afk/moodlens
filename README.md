# MoodLens – AI Journal & Mood Analyzer

A full-stack Next.js app that analyzes your daily journal entries using Claude AI,
tracks your mood over 30 days with charts, and gives personalized insights.

---

## What You Need (all free)

| Tool | What for | Link |
|---|---|---|
| Node.js 18+ | Run the app locally | https://nodejs.org |
| Anthropic API | AI mood analysis | https://console.anthropic.com |
| Supabase | Database + user login | https://supabase.com |
| GitHub | Store your code | https://github.com |
| Vercel | Deploy to the internet (free) | https://vercel.com |

---

## STEP 1 — Get Your API Keys

### Anthropic API Key
1. Go to https://console.anthropic.com
2. Click **API Keys** in the left sidebar
3. Click **Create Key** → copy the key (starts with `sk-ant-...`)
4. Keep it safe — you won't see it again

### Supabase Project
1. Go to https://supabase.com → click **Start your project**
2. Sign up with GitHub (easiest)
3. Click **New project** → give it a name like `moodlens`
4. Choose a region close to you → set a database password → click **Create project**
5. Wait ~2 minutes for it to spin up
6. Go to **Settings → API** (left sidebar)
7. Copy two values:
   - **Project URL** (looks like `https://xxxxx.supabase.co`)
   - **anon / public** key (long string under "Project API keys")

---

## STEP 2 — Set Up the Database

1. In your Supabase dashboard, click **SQL Editor** in the left sidebar
2. Click **New query**
3. Open the file `supabase_setup.sql` from this project
4. Copy ALL the contents and paste into the SQL editor
5. Click **Run** (green button)
6. You should see "Success. No rows returned" — that's correct!

This creates two tables (`journal_entries` and `insights`) with security rules
so each user can only see their own data.

---

## STEP 3 — Run the App Locally

### 3a. Open a terminal and go to this folder
```bash
cd moodlens
```

### 3b. Install dependencies
```bash
npm install
```

### 3c. Add your API keys
Open the file `.env.local` and replace the placeholder values:
```
ANTHROPIC_API_KEY=sk-ant-your-actual-key-here
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

### 3d. Start the development server
```bash
npm run dev
```

### 3e. Open in browser
Go to: http://localhost:3000

You should see the MoodLens login screen!

---

## STEP 4 — Test It

1. Click **Create account** → enter any email + password → sign up
2. Write something in the journal (at least 20 characters)
3. Click **Analyze My Mood** — the AI will analyze it in ~3 seconds
4. Check the **History** tab to see past entries
5. After 3+ entries, go to **30-Day Insights** → click **Generate Personalized Insights**

---

## STEP 5 — Deploy to Vercel (put it on the internet)

### 5a. Push to GitHub
```bash
# Inside the moodlens folder:
git init
git add .
git commit -m "Initial MoodLens commit"
```
Then:
1. Go to https://github.com → click the **+** → **New repository**
2. Name it `moodlens` → click **Create repository**
3. Follow the commands GitHub shows you to push (the "push existing" option)

### 5b. Deploy on Vercel
1. Go to https://vercel.com → sign up with GitHub
2. Click **Add New Project**
3. Find your `moodlens` repo → click **Import**
4. Under **Environment Variables**, add all three keys:
   - `ANTHROPIC_API_KEY` = your Anthropic key
   - `NEXT_PUBLIC_SUPABASE_URL` = your Supabase URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = your Supabase anon key
5. Click **Deploy**
6. Wait ~2 minutes → Vercel gives you a live URL like `https://moodlens-abc123.vercel.app`

That's it — your app is live on the internet! 🎉

---

## Project File Structure

```
moodlens/
├── app/
│   ├── layout.tsx          ← Fonts, metadata, root HTML
│   ├── page.tsx            ← Main page with tabs + auth
│   ├── globals.css         ← Global styles + Tailwind
│   └── api/
│       ├── analyze/
│       │   └── route.ts    ← POST /api/analyze  (calls Claude AI)
│       └── insights/
│           └── route.ts    ← POST /api/insights (calls Claude AI)
├── components/
│   ├── JournalForm.tsx     ← Today's journal entry + AI result
│   ├── HistoryList.tsx     ← All past entries
│   ├── MoodDashboard.tsx   ← Chart + 30-day insights
│   ├── MoodPill.tsx        ← Reusable happy/sad/neutral badge
│   └── LoadingDots.tsx     ← Animated loading indicator
├── lib/
│   ├── supabase.ts         ← Supabase client + TypeScript types
│   └── utils.ts            ← Date helpers, mood colors, etc.
├── supabase_setup.sql      ← Run this in Supabase SQL Editor
├── .env.local              ← Your secret API keys (never commit this!)
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── next.config.js
```

---

## Common Issues & Fixes

**"Cannot find module" errors after npm install**
→ Run `npm install` again. If it still fails: delete `node_modules/` and run `npm install`

**"Invalid API key" error when analyzing**
→ Check that `ANTHROPIC_API_KEY` in `.env.local` is correct and has no extra spaces

**"relation does not exist" Supabase error**
→ You didn't run the SQL setup. Go to Supabase → SQL Editor → paste and run `supabase_setup.sql`

**Login not working**
→ In Supabase dashboard go to **Authentication → Settings** and make sure "Enable Email Signup" is ON

**Chart not showing**
→ You need at least 1 journal entry. The chart shows empty slots for days with no entry.

---

## How It Works (for your college project explanation)

1. **User writes a journal entry** → stored temporarily in React state
2. **Frontend calls `/api/analyze`** → this is a Next.js API route (runs on the server)
3. **Server calls Claude AI** (Anthropic API) with a prompt asking for mood analysis
4. **Claude returns JSON** with mood, score 1-10, emotion tags, summary
5. **Result is saved to Supabase** (PostgreSQL database) with the user's ID
6. **History & charts** are loaded from Supabase and displayed with Chart.js
7. **30-day insights** send ALL entries to Claude, which finds patterns and gives personalized suggestions
