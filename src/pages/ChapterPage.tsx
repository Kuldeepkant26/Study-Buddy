import { useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { getSubject } from "@/content";
import { chLabel, type Card } from "@/content/types";
import { useStore } from "@/store/useStore";
import { mastery } from "@/lib/progress";
import { shuffle } from "@/lib/util";
import { Bar, Html, Page, TopBar } from "@/components/ui";
import NotFound from "./NotFound";

const TABS = [
  { k: "notes", label: "Notes" },
  { k: "cards", label: "Flashcards" },
  { k: "practice", label: "Practice" },
] as const;
type Tab = (typeof TABS)[number]["k"];

export default function ChapterPage() {
  const { sid, cid } = useParams();
  const [params, setParams] = useSearchParams();
  const subject = getSubject(sid);
  const chapter = subject?.chapters.find((c) => c.id === Number(cid));
  const { stats, review, best } = useStore();
  if (!subject || !chapter) return <NotFound />;

  const tab = (params.get("tab") as Tab) || "notes";
  const setTab = (t: Tab) => setParams({ tab: t }, { replace: true });
  const m = mastery(subject, chapter.id, stats, review);
  const base = `/s/${subject.id}`;
  const quiz = (q: string) => `${base}/quiz?${q}&ch=${chapter.id}`;
  const b = (k: string) => best[`${subject.id}:${k}`];
  const tqCount = subject.teacherQs?.filter((t) => t.ch === chapter.id).length ?? 0;
  const prev = subject.chapters.find((c) => c.id === chapter.id - 1);
  const next = subject.chapters.find((c) => c.id === chapter.id + 1);

  return (
    <Page>
      <TopBar back={base} backLabel={`← ${subject.name}`} />
      <header className="stack" style={{ gap: 8 }}>
        <span className="eyebrow">
          {subject.parts?.find((p) => p.tag === chapter.tag)?.name ?? "Chapter"} · {chLabel(chapter)}
        </span>
        <h1>
          {chapter.icon} {chapter.title}
        </h1>
        <Bar value={m.pct} label="Chapter mastery" />
        <span className="meta">
          <span>{m.pct}% mastered</span>
          <span>·</span>
          <span>
            {m.answered}/{m.total} tried
          </span>
          {b(`test:${chapter.id}`) !== undefined && (
            <>
              <span>·</span>
              <span>test best {b(`test:${chapter.id}`)}%</span>
            </>
          )}
        </span>
      </header>

      <div className="tabs" role="tablist">
        {TABS.map((t) => (
          <button key={t.k} role="tab" aria-selected={tab === t.k} onClick={() => setTab(t.k)}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === "notes" && (
        <section className="stack">
          <ul className="notes">
            {chapter.notes.map((n, i) => (
              <Html key={i} as="li" html={n} />
            ))}
          </ul>
          <div className="row">
            <button className="btn" onClick={() => setTab("cards")}>
              Flashcards →
            </button>
            {subject.formulas?.some((f) => f.ch === chapter.id) && (
              <Link className="btn ghost" to={`${base}/formulas?ch=${chapter.id}`}>
                📐 Formulas
              </Link>
            )}
            {tqCount > 0 && (
              <Link className="btn ghost" to={`${base}/teacher?ch=${chapter.id}`}>
                ⭐ Teacher's questions ({tqCount})
              </Link>
            )}
          </div>
        </section>
      )}

      {tab === "cards" && <Flashcards key={chapter.id} cards={chapter.cards} onDone={() => setTab("practice")} />}

      {tab === "practice" && (
        <section className="stack">
          <div className="pickgrid">
            <Link className="pick" to={quiz("mode=test")} style={{ gridColumn: "1 / -1", background: "var(--hl-y)" }}>
              <b>📝 Chapter test</b>
              <span>10 mixed questions{chapter.num && chapter.num.length >= 3 ? " incl. 3 numericals" : ""}, answers at the end{b(`test:${chapter.id}`) !== undefined ? ` · best ${b(`test:${chapter.id}`)}%` : ""}</span>
            </Link>
            <PracticePick to={quiz("mode=practice&type=mcq")} title="MCQs" n={chapter.mcq.length} best={b(`practice:${chapter.id}:mcq`)} />
            <PracticePick to={quiz("mode=practice&type=fill")} title="Fill-ups" n={chapter.fill.length} best={b(`practice:${chapter.id}:fill`)} />
            <PracticePick to={quiz("mode=practice&type=tf")} title="True / False" n={chapter.tf.length} best={b(`practice:${chapter.id}:tf`)} />
            {chapter.num?.length ? (
              <PracticePick to={quiz("mode=practice&type=num")} title="🧮 Numericals" n={chapter.num.length} best={b(`practice:${chapter.id}:num`)} />
            ) : null}
          </div>
          <p className="small">Practice shows the answer after every question. The chapter test shows answers at the end, like the real exam.</p>
        </section>
      )}

      <div className="row" style={{ justifyContent: "space-between" }}>
        {prev ? (
          <Link className="back" to={`${base}/c/${prev.id}`}>
            ← {chLabel(prev)}
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link className="back" to={`${base}/c/${next.id}`}>
            {chLabel(next)} →
          </Link>
        )}
      </div>
    </Page>
  );
}

function PracticePick({ to, title, n, best }: { to: string; title: string; n: number; best?: number }) {
  return (
    <Link className="pick" to={to}>
      <b>{title}</b>
      <span>
        {n} questions{best !== undefined ? ` · best ${best}%` : ""}
      </span>
    </Link>
  );
}

function Flashcards({ cards, onDone }: { cards: Card[]; onDone: () => void }) {
  const [deck, setDeck] = useState(cards);
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const go = (n: number) => {
    setFlipped(false);
    setI((n + deck.length) % deck.length);
  };
  const [front, back] = deck[i];
  return (
    <section className="flashwrap">
      <button className={`flash ${flipped ? "flipped" : ""}`} onClick={() => setFlipped(!flipped)} aria-label={flipped ? `Answer: ${back}` : `Card: ${front}. Tap to flip.`}>
        <span className="inner">
          <span className="side front">
            <small>Tap to flip</small>
            {front}
          </span>
          <span className="side backside">
            <small>{front}</small>
            {back}
          </span>
        </span>
      </button>
      <div className="flashnav">
        <button className="btn ghost small" onClick={() => go(i - 1)}>
          ←
        </button>
        <span className="small">
          {i + 1} / {deck.length}
        </span>
        <button className="btn ghost small" onClick={() => go(i + 1)}>
          →
        </button>
      </div>
      <div className="row">
        <button
          className="linkbtn"
          onClick={() => {
            setDeck(shuffle(deck));
            setI(0);
            setFlipped(false);
          }}
        >
          Shuffle cards
        </button>
        {i === deck.length - 1 && (
          <button className="btn small" onClick={onDone}>
            Done, let's practise →
          </button>
        )}
      </div>
    </section>
  );
}
