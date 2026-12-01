import { Link, useParams } from "react-router-dom";
import { getSubject } from "@/content";
import { useStore } from "@/store/useStore";
import { dueIds, mastery, stars, suggest } from "@/lib/progress";
import { Bar, Page, Stars, TopBar } from "@/components/ui";
import NotFound from "./NotFound";

export default function SubjectPage() {
  const { sid } = useParams();
  const subject = getSubject(sid);
  const { stats, review, exams, best } = useStore();
  if (!subject) return <NotFound />;
  const now = Date.now();
  const m = mastery(subject, undefined, stats, review);
  const tip = suggest(subject, { stats, review, exams }, now);
  const due = dueIds(review, now, subject.id).length;
  const base = `/s/${subject.id}`;
  const mockBest = best[`${subject.id}:mock`];

  return (
    <Page>
      <TopBar back="/" backLabel="← Home" />
      <header className="stack" style={{ gap: 8 }}>
        <span className="eyebrow">
          Class {subject.classLevel} · {subject.board}
        </span>
        <h1>
          {subject.icon} {subject.name}
        </h1>
        <Bar value={m.pct} label="Subject mastery" />
        <span className="meta">
          <span>{m.pct}% mastered</span>
          <span>·</span>
          <span>
            {m.answered}/{m.total} questions tried
          </span>
        </span>
      </header>

      <section className="next">
        <span className="eyebrow">Next step</span>
        <h3>{tip.title}</h3>
        <p className="sub">{tip.sub}</p>
        <Link className="btn" to={tip.to}>
          {tip.cta} →
        </Link>
      </section>

      <div className="tools">
        <Link className="tool tool-main" to={`${base}/quiz?mode=mock&timer=1`}>
          <b>📝 Mock test</b>
          <span>
            {subject.mock
              ? `${subject.mock.mcq} MCQs + ${subject.mock.fill} fill-ups + ${subject.mock.tf} true/false${subject.mock.num ? ` + ${subject.mock.num} numericals` : ""} · ${subject.mock.minutes} min`
              : "Mixed questions"}
            {mockBest !== undefined ? ` · best ${mockBest}%` : ""}
          </span>
        </Link>
        <Link className="tool" to={`${base}/quiz?mode=review`}>
          <b>🩹 Fix mistakes</b>
          <span>{due ? `${due} due now` : "All clear"}</span>
        </Link>
        {subject.teacherQs?.length ? (
          <Link className="tool" to={`${base}/teacher`}>
            <b>⭐ Teacher's questions</b>
            <span>{subject.teacherQs.length} with model answers</span>
          </Link>
        ) : null}
        {subject.formulas?.length ? (
          <Link className="tool" to={`${base}/formulas`}>
            <b>📐 Formula sheet</b>
            <span>{subject.formulas.length} formulas with notes</span>
          </Link>
        ) : null}
        {subject.fullForms?.length ? (
          <Link className="tool" to={`${base}/full-forms`}>
            <b>🔤 Full forms</b>
            <span>{subject.fullForms.length} + rapid quiz</span>
          </Link>
        ) : null}
        <Link className="tool" to={`${base}/quiz?mode=mock`}>
          <b>🧘 Untimed mock</b>
          <span>Same test, no clock</span>
        </Link>
      </div>

      <h2 className="sec">Chapters</h2>
      {(subject.parts ?? [{ tag: "", name: "" }]).map((part) => (
        <div key={part.tag} className="stack" style={{ gap: 10 }}>
          {part.name && <span className="partname">{part.name}</span>}
          <ul className="chlist">
            {subject.chapters
              .filter((c) => !part.tag || c.tag === part.tag)
              .map((c) => {
                const cm = mastery(subject, c.id, stats, review);
                const tb = best[`${subject.id}:test:${c.id}`];
                return (
                  <li key={c.id}>
                    <Link className="chrow" to={`${base}/c/${c.id}`}>
                      <span className="num">{c.no ?? c.id}</span>
                      <span className="chmain">
                        <span className="chtitle">
                          {c.icon} {c.title}
                        </span>
                        <Bar value={cm.pct} label={`${c.title} mastery`} />
                        <span className="meta">
                          <span>{cm.pct}% mastered</span>
                          {c.num?.length ? (
                            <>
                              <span>·</span>
                              <span>🧮 {c.num.length}</span>
                            </>
                          ) : null}
                          {tb !== undefined && (
                            <>
                              <span>·</span>
                              <span>test best {tb}%</span>
                            </>
                          )}
                          <Stars n={stars(Math.max(cm.pct, tb ?? 0))} />
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
          </ul>
        </div>
      ))}

      {subject.links?.length ? (
        <div className="stack" style={{ gap: 4 }}>
          <span className="eyebrow">Past papers</span>
          {subject.links.map((l) => (
            <a key={l.url} href={l.url} target="_blank" rel="noreferrer">
              {l.label} ↗
            </a>
          ))}
        </div>
      ) : null}
    </Page>
  );
}
