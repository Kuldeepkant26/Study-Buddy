import { Link } from "react-router-dom";
import { SUBJECTS } from "@/content";
import { chLabel } from "@/content/types";
import { useStore } from "@/store/useStore";
import { dueIds } from "@/lib/progress";
import { getQuestion } from "@/lib/questions";
import { isDue } from "@/lib/srs";
import { formatDay } from "@/lib/util";
import { Html, Page, TopBar } from "@/components/ui";

export default function ReviewPage() {
  const { review, mastered } = useStore();
  const now = Date.now();

  return (
    <Page>
      <TopBar back="/" backLabel="← Home" />
      <header className="stack" style={{ gap: 6 }}>
        <h1>📝 Mistakes notebook</h1>
        <p className="sub">
          Every question you get wrong lands here. Get it right today, then again after 1 day, 3 days and 7 days, and it's yours for good.
        </p>
        {mastered > 0 && <p className="small">🏆 {mastered} mistakes fixed for good so far.</p>}
      </header>

      {SUBJECTS.map((s) => {
        const due = dueIds(review, now, s.id);
        const later = Object.entries(review)
          .filter(([id, r]) => id.startsWith(s.id + ":") && !isDue(r, now))
          .sort((a, b) => a[1].due - b[1].due);
        if (!due.length && !later.length) {
          return (
            <section key={s.id} className="stack">
              <h2 className="sec">
                {s.icon} {s.name}
              </h2>
              <div className="empty">
                <span style={{ fontSize: "2rem" }}>✨</span>
                <p>No mistakes saved. Take a chapter test and any slip-ups will show up here.</p>
              </div>
            </section>
          );
        }
        return (
          <section key={s.id} className="stack">
            <h2 className="sec">
              {s.icon} {s.name}
            </h2>
            <div className="next">
              <h3>{due.length ? `${due.length} due now` : "Nothing due right now"}</h3>
              <p className="sub">{later.length} waiting for a later day.</p>
              {due.length > 0 && (
                <Link className="btn" to={`/s/${s.id}/quiz?mode=review`}>
                  Fix them now →
                </Link>
              )}
            </div>
            {due.length > 0 && (
              <ul className="mlist">
                {due.slice(0, 12).map((id) => {
                  const q = getQuestion(id);
                  if (!q) return null;
                  const ch = s.chapters.find((c) => c.id === q.ch);
                  return (
                    <li key={id}>
                      <Html html={q.q} />
                      <small>{ch ? `${chLabel(ch)} · ${ch.short}` : "Full forms"}</small>
                    </li>
                  );
                })}
              </ul>
            )}
            {later.length > 0 && (
              <p className="small">Next ones come back on {formatDay(later[0][1].due)}.</p>
            )}
          </section>
        );
      })}
    </Page>
  );
}
