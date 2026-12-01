import { useParams, useSearchParams } from "react-router-dom";
import { getSubject } from "@/content";
import { Html, Page, TopBar } from "@/components/ui";
import NotFound from "./NotFound";

export default function TeacherQsPage() {
  const { sid } = useParams();
  const [params, setParams] = useSearchParams();
  const subject = getSubject(sid);
  if (!subject?.teacherQs) return <NotFound />;
  const only = params.get("ch") ? Number(params.get("ch")) : undefined;
  const chapters = subject.chapters.filter((c) => subject.teacherQs!.some((t) => t.ch === c.id) && (!only || c.id === only));

  return (
    <Page>
      <TopBar back={only ? `/s/${subject.id}/c/${only}` : `/s/${subject.id}`} />
      <header className="stack" style={{ gap: 6 }}>
        <span className="eyebrow">{subject.name}</span>
        <h1>⭐ Teacher's questions</h1>
        <p className="sub">Try writing the answer on paper first, then open it to check. That's how you get faster at long answers.</p>
      </header>
      {only && (
        <button className="linkbtn" onClick={() => setParams({})}>
          Show all chapters
        </button>
      )}
      {chapters.map((c) => (
        <section key={c.id} className="tqgroup">
          <h3>
            {c.id}. {c.title}
          </h3>
          {subject.teacherQs!
            .filter((t) => t.ch === c.id)
            .map((t) => (
              <details key={t.q} className="tq">
                <summary>{t.q}</summary>
                <div className="tqa">
                  {t.a && <Html as="p" html={t.a} />}
                  {t.table && (
                    <div className="tablewrap">
                      <table>
                        <thead>
                          <tr>
                            {t.table[0].map((h) => (
                              <th key={h}>{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {t.table.slice(1).map((r) => (
                            <tr key={r[0]}>
                              {r.map((cell, i) => (
                                <td key={i}>{cell}</td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                  {t.note && <p className="tqnote">Note: {t.note}</p>}
                </div>
              </details>
            ))}
        </section>
      ))}
    </Page>
  );
}
