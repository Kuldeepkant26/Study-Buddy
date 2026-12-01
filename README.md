# Study Buddy

A study app for Class 11: notes, flashcards, practice, numericals, chapter tests, timed mock tests, a mistakes notebook with spaced repetition and an exam planner. Accounts with username + PIN, progress saved in MongoDB and synced across devices.

**Stack:** React + TypeScript + Vite (PWA, works offline) · Node.js API as Vercel serverless functions · MongoDB Atlas.

**Subjects:** Economics (Statistics + Indian Economic Development, 19 chapters, 36 numericals) and Business Studies (8 chapters). RBSE Class 11.

---

## Run locally

Needs **Node.js 22+**.

```bash
git pull
npm install
cp .env.example .env        # then fill in the values below
npm run create-admin -- --username lakshita --name Lakshita   # asks for a PIN
npm run dev                 # http://localhost:5173  (app + API together)
```

`.env` values:

| Variable | What to put |
|---|---|
| `MONGODB_URI` | Atlas → your cluster → **Connect** → **Drivers** → copy the `mongodb+srv://…` string (put your DB user's password in it) |
| `MONGODB_DB` | `study-buddy` (optional; this is the default) |
| `AUTH_SECRET` | 32+ random characters. Generate: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |

Atlas checklist: a **database user** (Database Access) and your IP allowed under **Network Access**. For Vercel you'll need **Allow access from anywhere (0.0.0.0/0)**, because Vercel's IPs change.

`create-admin` creates the first admin account (or resets its PIN if the username exists). After that, the admin creates every other account inside the app: **Settings → Manage users**.

**Try the app without a database:** put `DATA_STORE=memory` and `DEV_ADMIN=lakshita:1234` in `.env` (plus `AUTH_SECRET`) and run `npm run dev`. Data is lost when the server stops. This mode is disabled in production.

Other commands:

```bash
npm test          # API tests + engine tests + content checks
npm run build     # type-check + production build of the app
```

## Deploy (Vercel)

1. vercel.com → **Add New → Project** → import `Study-Buddy` (preset **Vite** is detected).
2. **Environment Variables**: add `MONGODB_URI`, `MONGODB_DB`, `AUTH_SECRET` (same values as `.env`).
3. **Deploy**. The app is served from `dist/`; files in `api/` become serverless functions at `/api/*`.

The admin account from `create-admin` already lives in Atlas, so it works on the live site straight away.

## Accounts and sync

- **Login:** username + 4–6 digit PIN. PINs are hashed with scrypt; never stored in plain text.
- **Roles:** `admin` can create users, reset PINs and delete users (Settings → Manage users). `student` can only study and change their own PIN.
- **Brute-force protection:** 5 wrong PINs lock the account for 15 minutes.
- **Sessions:** signed token, valid 30 days. The role is checked from the database on every request, so deleting a user or removing admin works immediately.
- **Sync:** progress is saved on the phone first (works offline), then uploaded to MongoDB a moment later. On another device, logging in downloads it. If two devices changed progress, the most recent change wins.
- **Logout** uploads anything pending, then clears this device. If the phone is offline it warns before losing unsaved progress.

### API

| Endpoint | Who | What |
|---|---|---|
| `POST /api/login` | anyone | `{ username, pin }` → `{ token, user }` |
| `GET /api/me` · `PATCH /api/me` | logged in | current user · change own PIN `{ currentPin, newPin }` |
| `GET /api/progress` · `PUT /api/progress` | logged in | load · save `{ data, updatedAt }` (409 with the newer copy if the server's is newer) |
| `GET/POST/PATCH/DELETE /api/users` | admin | list · create `{ name, username, pin, role }` · reset PIN / rename / role `{ id, … }` · delete `?id=` |

MongoDB collections: `users` (unique index on `username`) and `progress` (one document per user, `_id` = user id).

## Add a subject

All content is plain data; no component changes needed.

1. Copy `src/content/business-studies/` to `src/content/<subject-id>/`.
2. Edit `index.ts` (name, icon, mock test mix) and write one file per chapter in `chapters/`.
3. Register it in `src/content/index.ts` → `SUBJECTS`.
4. Run `npm test`: it checks every answer index, blank, numerical, chapter id and duplicate question.

Chapter shape (see `src/content/types.ts`):

```ts
{
  id: 1, title: "…", short: "…", icon: "compass",   // an IconName (src/content/types.ts); new names also go in ContentIcon.tsx
  notes: ["<b>Key term</b>: explanation"],          // <b>, <i>, <br> allowed
  cards: [["Front", "Back"]],
  mcq:  [{ q: "…", o: ["A", "B", "C", "D"], a: 1, e: "why" }],     // a = index of right option
  fill: [{ q: "… ___ …", a: "answer", alt: ["also ok"], show: "HYV", e: "why" }],
  tf:   [{ q: "…", a: false, e: "why" }],
  num:  [{ q: "…", data: [["X", "1"], ["f", "2"]], a: 25.5, unit: "₹", steps: ["…"] }],
}
```

- Two-book subjects: give chapters `tag` + `no` (e.g. `tag: "Stats", no: 3`) and list `parts` in the subject.
- `t: 1` marks a teacher's important topic ("Teacher's topic" badge). Use it only for topics a teacher actually gave.
- `formulas` on the subject feeds the formula sheet page.
- Question ids are a hash of the question text, so editing a question's text resets its progress.

## Project structure

```
api/                  Vercel serverless functions (thin wrappers)
server/               API logic: handlers, auth (scrypt + signed tokens), MongoDB + in-memory stores, tests
scripts/              create-admin
src/
  content/            subjects as data + content tests
  lib/                questions, grading, spaced repetition, progress, planner, quiz builder, API client, sync, themes
  store/              zustand stores: progress (persisted) and session
  hooks/              shared React hooks (logout)
  components/
    ui/               design-system primitives: Button, Card, Badge, Progress, Field, Segmented, Switch, Alert, Dialog…
    layout/           app shell (top navbar, phone tab bar, user menu), Logo, Page + PageHeader, ThemeSync
    study/            QuestionCard, Flashcards, SubjectCard, NextStepCard, DataTable, ContentIcon
    settings/         settings sections (account, PIN, sync status)
  pages/              Login, Dashboard (Home), Subjects, Subject, Chapter, Quiz, Teacher Qs, Full forms, Formulas, Mistakes, Planner, Settings, Admin
  styles/index.css    Tailwind CSS v4 + design tokens (light/dark modes, accent colours)
```

**Styling:** Tailwind CSS v4, icons from [Lucide](https://lucide.dev), Inter font (bundled, works offline). Every colour comes from the tokens in `src/styles/index.css` (`bg-background`, `text-muted-foreground`, `bg-primary/10`, …), so light/dark mode and the six accent colours work everywhere automatically. To add an accent, add a block there and an entry in `ACCENTS` in `src/lib/themes.ts`. Subject and chapter `icon` fields are Lucide icon names, mapped in `src/components/study/ContentIcon.tsx`.

## Roadmap

- Long-answer trainer (write → model answer + self-check), PYQ bank tagged by year, Accountancy with journal-entry practice
- Later: AI doubt box, AI marking of handwritten answers
