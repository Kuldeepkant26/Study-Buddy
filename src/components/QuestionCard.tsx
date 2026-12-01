import { useEffect, useRef } from "react";
import type { Prepared } from "@/lib/questions";
import { TYPE_LABEL } from "@/lib/questions";
import { displayFill, formatNum } from "@/lib/grading";
import { Html } from "./ui";

export interface Response {
  given: number | string;
  ok: boolean;
  typo?: boolean;
}

const PRAISE = ["Correct!", "Yes, that's right!", "Well done!", "Perfect!", "Spot on!", "Nice one!"];
const LETTERS = "ABCDEF";

interface Props {
  item: Prepared;
  /** current answer (option index or typed text) */
  value: number | string | undefined;
  onChange: (v: number | string) => void;
  /** submit a typed answer (Enter / Check) */
  onSubmit?: () => void;
  /** graded result to show; undefined = not revealed */
  result?: Response;
  /** exam mode: no word bank, no instant checking */
  exam: boolean;
  chapterLabel?: string;
}

export function correctText(item: Prepared): string {
  if (item.kind === "choice") return item.options[item.correct];
  if (item.kind === "num") return `${formatNum(item.q.a)}${item.q.unit ? ` ${item.q.unit}` : ""}`;
  return displayFill(item.q);
}

export function Steps({ steps }: { steps: string[] }) {
  return (
    <ol className="steps">
      {steps.map((s, i) => (
        <Html key={i} as="li" html={s} />
      ))}
    </ol>
  );
}

function DataTable({ data }: { data: string[][] }) {
  return (
    <div className="tablewrap datatable">
      <table>
        <thead>
          <tr>
            {data[0].map((h, i) => (
              <th key={i}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.slice(1).map((r, i) => (
            <tr key={i}>
              {r.map((c, j) => (
                <td key={j}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function QuestionCard({ item, value, onChange, onSubmit, result, exam, chapterLabel }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const locked = !!result;

  useEffect(() => {
    if (item.kind !== "choice" && !locked) inputRef.current?.focus({ preventScroll: true });
  }, [item, locked]);

  const praise = PRAISE[item.q.id.length % PRAISE.length];

  return (
    <div className="qcard">
      <div className="qmeta">
        <span className="type">{TYPE_LABEL[item.q.type]}</span>
        {chapterLabel && <span>{chapterLabel}</span>}
        {item.q.t ? <span className="badge">⭐ Teacher's topic</span> : null}
      </div>

      {item.kind === "fill" ? (
        <FillText item={item} value={value as string | undefined} result={result} />
      ) : (
        <p className="qtext">
          <Html html={item.q.q} />
        </p>
      )}
      {item.kind === "num" && item.q.data && <DataTable data={item.q.data} />}

      {item.kind === "choice" ? (
        <div className={`opts ${item.q.type === "tf" ? "tfopts" : ""}`} role="radiogroup">
          {item.options.map((opt, i) => {
            let cls = "opt";
            if (result) {
              if (i === item.correct) cls += " right";
              else if (i === value) cls += " wrong";
            } else if (i === value) cls += " picked";
            return (
              <button
                key={i}
                className={cls}
                role="radio"
                aria-checked={i === value}
                disabled={locked}
                onClick={() => onChange(i)}
              >
                {item.q.type !== "tf" && <span className="ol">{LETTERS[i]}</span>}
                <span>{opt}</span>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="stack" style={{ gap: 6 }}>
          <form
            className="fillrow"
            onSubmit={(e) => {
              e.preventDefault();
              onSubmit?.();
            }}
          >
            <input
              ref={inputRef}
              className="input"
              value={(value as string) ?? ""}
              onChange={(e) => onChange(e.target.value)}
              disabled={locked}
              placeholder={item.kind === "num" ? `Your answer${item.q.unit ? ` (${item.q.unit})` : ""}` : "Type your answer"}
              inputMode={item.kind === "num" ? "decimal" : "text"}
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              aria-label="Your answer"
            />
            {!exam && !locked && (
              <button className="btn small" type="submit" disabled={!String(value ?? "").trim()}>
                Check
              </button>
            )}
          </form>
          {item.kind === "num" && !locked && (
            <p className="small">Round to 2 decimal places if needed. Use paper for the working.</p>
          )}
          {item.kind === "fill" && !exam && !locked && (
            <div className="bank" aria-label="Word bank">
              {item.bank.map((w) => (
                <button key={w} type="button" className="chipbtn" onClick={() => onChange(w)}>
                  {w}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {result && (
        <div className={`fb ${result.ok ? "ok" : "no"}`} role="status">
          <span className="fb-h">{result.ok ? praise : "Not quite"}</span>
          {!result.ok && (
            <p>
              Answer: <b>{correctText(item)}</b>
            </p>
          )}
          {result.typo && <p className="small">Small spelling slip. In the exam, write it as "{correctText(item)}".</p>}
          {item.kind === "num" ? (
            <>
              <b>Working:</b>
              <Steps steps={item.q.steps} />
            </>
          ) : (
            <Html as="p" html={item.q.e} />
          )}
        </div>
      )}
    </div>
  );
}

function FillText({ item, value, result }: { item: Extract<Prepared, { kind: "fill" }>; value?: string; result?: Response }) {
  const [before, after] = item.q.q.split("___");
  let blank = <span className="blank">{value?.trim() || " "}</span>;
  if (result) {
    blank = result.ok ? (
      <span className="blank ans">{displayFill(item.q)}</span>
    ) : (
      <>
        {value?.trim() ? <span className="blank no">{value.trim()}</span> : null}{" "}
        <span className="blank ans">{displayFill(item.q)}</span>
      </>
    );
  }
  return (
    <p className="qtext">
      <Html html={before} />
      {blank}
      <Html html={after ?? ""} />
    </p>
  );
}
