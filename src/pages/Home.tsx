import { Link } from "react-router-dom";
import { SUBJECTS, getSubject } from "@/content";
import { useStore } from "@/store/useStore";
import { dueIds, mastery, streak, suggest, upcomingExams } from "@/lib/progress";
import { dayKey, daysBetween, parseDay } from "@/lib/util";
import { Bar, Page, TopBar } from "@/components/ui";

const MOODS = [
  { k: "great", face: "😄", label: "Great", reply: "Yay, that's the best mood to study in! Let's use it well." },
  { k: "okay", face: "🙂", label: "Okay", reply: "Okay is a good start. A little practice and you'll feel more sure." },
  { k: "tired", face: "😴", label: "Tired", reply: "Small steps today. Drink some water, then try one short practice set. Even 10 questions is progress." },
  { k: "stressed", face: "😟", label: "Stressed", reply: "That's normal before exams. We'll go slowly, one chapter at a time. Start with your mistakes or one easy chapter." },
];

export default function Home() {
  const { prefs, mood, setMood, stats, review, exams, activity } = useStore();
  const now = Date.now();
  const todayMood = mood && mood.day === dayKey(now) ? MOODS.find((m) => m.k === mood.k) : undefined;
  const due = dueIds(review, now).length;
  const nextExam = upcomingExams(exams, now)[0];
  const focus = getSubject(nextExam?.subjectId) ?? SUBJECTS[0];
  const tip = focus ? suggest(focus, { stats, review, exams }, now) : null;
  const days = nextExam ? daysBetween(now, parseDay(nextExam.date)) : 0;
  const s = streak(activity, now);

  return (
    <Page>
      <TopBar />
      <header className="stack" style={{ gap: 6 }}>
        <h1 className="hello">
          Hey {prefs.name} <span className="wave">👋</span>
        </h1>
        {!todayMood ? <p className="lead sub">How are you feeling today?</p> : <p className="reply">{todayMood.reply}</p>}
      </header>

      {!todayMood && (
        <div className="moods">
          {MOODS.map((m) => (
            <button key={m.k} className="mood" onClick={() => setMood(m.k)}>
              <span className="face">{m.face}</span>
              {m.label}
            </button>
          ))}
        </div>
      )}

      <div className="strip">
        {prefs.showStreak && (
          <div className="chip">
            <b>{s} 🔥</b>
            <span>day streak</span>
          </div>
        )}
        <div className="chip">
          <b>{activity[dayKey(now)] ?? 0}</b>
          <span>answered today</span>
        </div>
        <Link className="chip" to="/review" style={{ color: "inherit", textDecoration: "none" }}>
          <b>{due}</b>
          <span>mistakes to fix</span>
        </Link>
      </div>

      {tip && (
        <section className="next">
          <span className="eyebrow">What to study now</span>
          <h3>{tip.title}</h3>
          <p className="sub">{tip.sub}</p>
          <Link className="btn" to={tip.to}>
            {tip.cta} →
          </Link>
        </section>
      )}

      {nextExam ? (
        <Link to="/exams" className="tool" style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <span className="stack" style={{ gap: 2 }}>
            <b>
              {days === 0 ? "Today" : days === 1 ? "Tomorrow" : `${days} days`}: {nextExam.label}
            </b>
            <span>{days > 0 ? "Open your day-by-day revision plan" : "All the best! You've got this."}</span>
          </span>
          <span aria-hidden="true">📅</span>
        </Link>
      ) : (
        <Link to="/exams" className="tool invite">
          <b>📅 Add your exam dates</b>
          <span>I'll make a day-by-day revision plan for you.</span>
        </Link>
      )}

      <h2 className="sec">Subjects</h2>
      <div className="tools">
        {SUBJECTS.map((sub) => {
          const m = mastery(sub, undefined, stats, review);
          return (
            <Link key={sub.id} to={`/s/${sub.id}`} className="tool">
              <span className="subject-icon">{sub.icon}</span>
              <b>{sub.name}</b>
              <span>
                {sub.chapters.length} chapters · {m.pct}% mastered
              </span>
              <Bar value={m.pct} label={`${sub.name} mastery`} />
            </Link>
          );
        })}
        <div className="tool soon">
          <span className="subject-icon">➕</span>
          <b>More subjects</b>
          <span>Coming soon</span>
        </div>
      </div>

      <div className="tools">
        <Link to="/review" className="tool">
          <b>📝 Mistakes notebook</b>
          <span>{due ? `${due} due now` : "Nothing due right now"}</span>
        </Link>
        <Link to="/exams" className="tool">
          <b>📅 Exam planner</b>
          <span>{exams.length ? `${upcomingExams(exams, now).length} upcoming` : "Add your date sheet"}</span>
        </Link>
      </div>
    </Page>
  );
}
