import { Link, useNavigate } from "react-router-dom";
import type { ReactNode } from "react";

/** Renders trusted content strings (our own data files) that use <b>, <i>, <br>. */
export function Html({ html, as: Tag = "span", className }: { html: string; as?: "span" | "p" | "li" | "div"; className?: string }) {
  return <Tag className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}

export function Bar({ value, label }: { value: number; label?: string }) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <span className="bar" role="progressbar" aria-valuenow={v} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <i style={{ width: `${v}%` }} />
    </span>
  );
}

export function Stars({ n }: { n: number }) {
  return (
    <span className="stars" aria-label={`${n} of 3 stars`}>
      {"★".repeat(n)}
      {"☆".repeat(3 - n)}
    </span>
  );
}

export function TopBar({ back, backLabel = "← Back", right }: { back?: string | number; backLabel?: string; right?: ReactNode }) {
  const nav = useNavigate();
  return (
    <div className="topbar">
      {back === undefined ? (
        <span />
      ) : typeof back === "number" ? (
        <button className="back" onClick={() => ((window.history.state?.idx ?? 0) > 0 ? nav(back) : nav("/"))}>
          {backLabel}
        </button>
      ) : (
        <Link className="back" to={back}>
          {backLabel}
        </Link>
      )}
      <div className="row" style={{ gap: 8 }}>
        {right}
        <Link className="iconbtn" to="/settings" aria-label="Settings" title="Settings">
          ⚙︎
        </Link>
      </div>
    </div>
  );
}

export function Page({ children }: { children: ReactNode }) {
  return (
    <main className="wrap">
      <div className="sheet">{children}</div>
    </main>
  );
}
