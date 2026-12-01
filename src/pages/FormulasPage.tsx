import { useParams, useSearchParams } from "react-router-dom";
import { getSubject } from "@/content";
import { chLabel } from "@/content/types";
import { Html, Page, TopBar } from "@/components/ui";
import NotFound from "./NotFound";

export default function FormulasPage() {
  const { sid } = useParams();
  const [params, setParams] = useSearchParams();
  const subject = getSubject(sid);
  if (!subject?.formulas) return <NotFound />;
  const only = params.get("ch") ? Number(params.get("ch")) : undefined;
  const chapters = subject.chapters.filter((c) => subject.formulas!.some((f) => f.ch === c.id) && (!only || c.id === only));

  return (
    <Page>
      <TopBar back={only ? `/s/${subject.id}/c/${only}` : `/s/${subject.id}`} />
      <header className="stack" style={{ gap: 6 }}>
        <span className="eyebrow">{subject.name}</span>
        <h1>📐 Formula sheet</h1>
        <p className="sub">Read this before solving numericals. In the exam, always write the formula first: it earns marks even if the answer goes wrong.</p>
      </header>
      {only && (
        <button className="linkbtn" onClick={() => setParams({})}>
          Show all chapters
        </button>
      )}
      {chapters.map((c) => (
        <section key={c.id} className="tqgroup">
          <h3>
            {chLabel(c)} · {c.short}
          </h3>
          {subject.formulas!
            .filter((f) => f.ch === c.id)
            .map((f) => (
              <div key={f.name} className="fcard">
                <b>{f.name}</b>
                <div className="formula">{f.formula}</div>
                {f.note && <Html as="p" className="small" html={f.note} />}
              </div>
            ))}
        </section>
      ))}
    </Page>
  );
}
