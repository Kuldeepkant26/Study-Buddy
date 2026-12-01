# Study Buddy

A personal study app for Class 11: notes, flashcards, practice, chapter tests, timed mock tests, a mistakes notebook with spaced repetition, and an exam planner. Built with React + TypeScript + Vite, installable as a PWA, works offline.

First subject: **Business Studies (RBSE Class 11)**, all 8 chapters, ported from the original BST Notebook.

## Features (v1)

- **Subjects → chapters**: notes, flip flashcards, practice (MCQ / fill-ups / true-false with instant answers), 10-question chapter test (answers at the end, like the exam)
- **Mock test**: 10 MCQ + 6 fill-ups + 5 true/false across all chapters, 20-minute timer (auto-submits), chapter-wise breakdown
- **Mistakes notebook**: every wrong answer comes back today, then after 1, 3 and 7 days; right at every step = mastered
- **Mastery tracking**: % per chapter and subject, stars, best scores
- **"What to study now"**: mistakes first, then today's exam-plan chapters, then the weakest chapter
- **Exam planner**: add exams from the date sheet → day-by-day plan, weakest chapters first, last day = final revision
- **Teacher's important questions** with model answers and difference tables
- **Full forms** list with hide/reveal + quick quiz
- **Themes**: Notebook, Pastel, Night, Minimal + Handwriting / Neat print font
- **Mood check-in**, day streak (can be turned off), backup download/restore, offline PWA

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # engine + content checks
npm run build      # type-check + production build to dist/
```

## Deploy (Vercel)

1. Import the repo on vercel.com → framework preset **Vite** (auto-detected).
2. Build command `npm run build`, output `dist`. `vercel.json` already rewrites all routes to `index.html`.

On a phone, open the site → browser menu → **Add to Home screen**.

## Add a subject

All content is plain data. No component changes needed.

1. Copy `src/content/business-studies/` to `src/content/<subject-id>/`.
2. Edit `index.ts` (name, icon, class, board, mock test mix) and write one file per chapter in `chapters/`.
3. Register it in `src/content/index.ts` → `SUBJECTS`.
4. Run `npm test`. It checks every answer index, blank, chapter id and duplicate question.

Chapter shape (see `src/content/types.ts`):

```ts
{
  id: 1, title: "…", short: "…", icon: "📒",
  notes: ["<b>Key term</b>: explanation"],          // <b>, <i>, <br> allowed
  cards: [["Front", "Back"]],
  mcq:  [{ q: "…", o: ["A", "B", "C", "D"], a: 1, e: "why", t: 1 }],   // a = index of right option
  fill: [{ q: "… ___ …", a: "answer", alt: ["also ok"], e: "why" }],   // lowercase answers
  tf:   [{ q: "…", a: false, e: "why" }],
}
```

`t: 1` marks a teacher's important topic (shows a ⭐ badge). Question ids are a hash of the question text, so editing a question's text resets its progress; fixing a typo in options or explanations does not.

## How progress is stored

v1 saves everything on the device (`localStorage`, key `study-buddy`) via a small adapter in `src/store/storage.ts`. Settings → Backup downloads/restores a JSON file.

**Adding cloud sync later**: implement the same `getItem/setItem/removeItem` interface against Supabase (one `progress` row per user, debounced writes), add sign-in, and pass it to the store in `src/store/useStore.ts`. Nothing else changes.

## Project structure

```
src/
  content/            subjects as data + content tests
  lib/                questions, grading, spaced repetition, progress, planner, quiz builder
  store/              zustand store (persisted) + storage adapter
  components/         QuestionCard, shared UI
  pages/              Home, Subject, Chapter, Quiz, Teacher Qs, Full forms, Review, Exams, Settings
  styles/             themes.css (CSS variables per theme), global.css
```

## Roadmap

- **v2**: long-answer trainer (write → model answer + self-check rubric), PYQ bank tagged by year, last-hour revision sheets, focus timer
- **Later**: login + cloud sync, AI doubt box, AI marking of handwritten answers from a photo, content admin page
