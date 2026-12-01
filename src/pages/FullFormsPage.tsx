import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getSubject } from "@/content";
import { useStore } from "@/store/useStore";
import { Page, TopBar } from "@/components/ui";
import NotFound from "./NotFound";

export default function FullFormsPage() {
  const { sid } = useParams();
  const subject = getSubject(sid);
  const best = useStore((s) => s.best[`${sid}:ff`]);
  const [hide, setHide] = useState(false);
  const [shown, setShown] = useState<Set<string>>(new Set());
  if (!subject?.fullForms) return <NotFound />;

  const toggle = (k: string) => {
    const n = new Set(shown);
    if (n.has(k)) n.delete(k);
    else n.add(k);
    setShown(n);
  };

  return (
    <Page>
      <TopBar back={`/s/${subject.id}`} />
      <header className="stack" style={{ gap: 6 }}>
        <span className="eyebrow">{subject.name}</span>
        <h1>🔤 Full forms</h1>
        <p className="sub">Easy marks in the exam. Hide the meanings and test yourself, then take the quick quiz.</p>
      </header>
      <div className="row">
        <Link className="btn" to={`/s/${subject.id}/quiz?mode=ff`}>
          Quick quiz (15) →
        </Link>
        <label className="checkline">
          <input
            type="checkbox"
            checked={hide}
            onChange={(e) => {
              setHide(e.target.checked);
              setShown(new Set());
            }}
          />
          Hide meanings
        </label>
      </div>
      {best !== undefined && <p className="small">Quiz best: {best}%</p>}
      <div className={`fflist ${hide ? "hideff" : ""}`}>
        {subject.fullForms.map(([k, v]) => (
          <button key={k} className={`ffrow ${shown.has(k) ? "show" : ""}`} onClick={() => hide && toggle(k)} aria-label={hide && !shown.has(k) ? `${k}: tap to reveal` : `${k}: ${v}`}>
            <b>{k}</b>
            <span className="ffv">{v}</span>
          </button>
        ))}
      </div>
    </Page>
  );
}
