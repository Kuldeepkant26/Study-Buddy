import { useState } from "react";
import { Link } from "react-router-dom";
import { SUBJECTS, getSubject } from "@/content";
import { chLabel } from "@/content/types";
import { useStore } from "@/store/useStore";
import { planExam, upcomingExams } from "@/lib/progress";
import { dayKey, daysBetween, formatDay, parseDay } from "@/lib/util";
import { Page, TopBar } from "@/components/ui";

export default function ExamsPage() {
  const { exams, addExam, removeExam, stats, review } = useStore();
  const now = Date.now();
  const upcoming = upcomingExams(exams, now);
  const past = exams.filter((e) => !upcoming.includes(e));
  const [label, setLabel] = useState("");
  const [date, setDate] = useState("");
  const [subjectId, setSubjectId] = useState(SUBJECTS[0]?.id ?? "");

  return (
    <Page>
      <TopBar back="/" backLabel="← Home" />
      <header className="stack" style={{ gap: 6 }}>
        <h1>📅 Exam planner</h1>
        <p className="sub">Add each exam from your date sheet. The plan puts your weakest chapters first and keeps the last day for final revision.</p>
      </header>

      <form
        className="card stack"
        onSubmit={(e) => {
          e.preventDefault();
          if (!label.trim() || !date) return;
          addExam({ label: label.trim(), date, subjectId: subjectId || undefined });
          setLabel("");
          setDate("");
        }}
      >
        <h3>Add an exam</h3>
        <div className="field">
          <label htmlFor="ex-label">Name</label>
          <input id="ex-label" className="input" value={label} onChange={(e) => setLabel(e.target.value)} placeholder="e.g. BST unit test" />
        </div>
        <div className="row" style={{ alignItems: "flex-end" }}>
          <div className="field" style={{ flex: "1 1 160px" }}>
            <label htmlFor="ex-date">Date</label>
            <input id="ex-date" className="input" type="date" min={dayKey(now)} value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div className="field" style={{ flex: "1 1 160px" }}>
            <label htmlFor="ex-sub">Subject</label>
            <select id="ex-sub" className="input" value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
              {SUBJECTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
              <option value="">Other subject</option>
            </select>
          </div>
        </div>
        <button className="btn" type="submit" disabled={!label.trim() || !date} style={{ alignSelf: "flex-start" }}>
          Add exam
        </button>
      </form>

      {upcoming.length === 0 && <div className="empty">No upcoming exams yet. Add one above.</div>}

      {upcoming.map((exam) => {
        const subject = getSubject(exam.subjectId);
        const days = daysBetween(now, parseDay(exam.date));
        const plan = subject ? planExam(subject, exam, { stats, review }, now) : [];
        return (
          <section key={exam.id} className="stack">
            <div className="examcard">
              <div className="stack" style={{ gap: 2 }}>
                <h2 className="sec" style={{ margin: 0 }}>
                  {exam.label}
                </h2>
                <span className="small">
                  {formatDay(parseDay(exam.date))} · {days === 0 ? "today" : days === 1 ? "tomorrow" : `${days} days left`}
                  {subject ? ` · ${subject.name}` : ""}
                </span>
              </div>
              <button className="linkbtn" onClick={() => removeExam(exam.id)} aria-label={`Remove ${exam.label}`}>
                Remove
              </button>
            </div>
            {days === 0 ? (
              <p>All the best today! Stay calm, read each question twice. 💪</p>
            ) : plan.length ? (
              <ol className="plan">
                {plan.map((d, k) => (
                  <li key={d.day} className={k === 0 ? "today" : ""}>
                    <span className="d">{k === 0 ? "TODAY" : formatDay(d.day)}</span>
                    <span>
                      {d.tasks.map((t, j) =>
                        t.kind === "final" ? (
                          <span key={j}>
                            Final revision:{" "}
                            <Link to={`/s/${subject!.id}/quiz?mode=review`}>mistakes</Link>,{" "}
                            <Link to={`/s/${subject!.id}/quiz?mode=mock&timer=1`}>mock test</Link>
                            {subject!.fullForms?.length ? (
                              <>
                                , <Link to={`/s/${subject!.id}/full-forms`}>full forms</Link>
                              </>
                            ) : null}
                          </span>
                        ) : (
                          <span key={j}>
                            {t.kind === "revise" ? "Revise " : ""}
                            {t.chapters.map((c, n) => (
                              <span key={c.id}>
                                {n > 0 && " + "}
                                <Link to={`/s/${subject!.id}/c/${c.id}`}>
                                  {chLabel(c)} {c.short}
                                </Link>
                              </span>
                            ))}
                          </span>
                        ),
                      )}
                    </span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="small">Revise your notes for this one. (Plans appear for subjects added in the app.)</p>
            )}
          </section>
        );
      })}

      {past.length > 0 && (
        <details>
          <summary className="small">Past exams ({past.length})</summary>
          <ul className="mlist" style={{ marginTop: 8 }}>
            {past.map((e) => (
              <li key={e.id} className="row" style={{ justifyContent: "space-between" }}>
                <span>
                  {e.label} <small>{formatDay(parseDay(e.date))}</small>
                </span>
                <button className="linkbtn" onClick={() => removeExam(e.id)}>
                  Remove
                </button>
              </li>
            ))}
          </ul>
        </details>
      )}
    </Page>
  );
}
