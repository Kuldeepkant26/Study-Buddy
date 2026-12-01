import { Link } from "react-router-dom";
import { Page, TopBar } from "@/components/ui";

export default function NotFound() {
  return (
    <Page>
      <TopBar back="/" backLabel="← Home" />
      <div className="empty">
        <span style={{ fontSize: "2.4rem" }}>🤔</span>
        <p>This page doesn't exist.</p>
        <Link className="btn ghost small" to="/">
          Go home
        </Link>
      </div>
    </Page>
  );
}
