import { useEffect } from "react";
import { useSession } from "@/store/session";
import { startSync, stopSync } from "@/lib/sync";
import LoginPage from "@/pages/LoginPage";
import AdminPage from "@/pages/AdminPage";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { useStore } from "@/store/useStore";
import { THEMES } from "@/lib/themes";
import Home from "@/pages/Home";
import SubjectPage from "@/pages/SubjectPage";
import ChapterPage from "@/pages/ChapterPage";
import QuizPage from "@/pages/QuizPage";
import TeacherQsPage from "@/pages/TeacherQsPage";
import FullFormsPage from "@/pages/FullFormsPage";
import FormulasPage from "@/pages/FormulasPage";
import ReviewPage from "@/pages/ReviewPage";
import ExamsPage from "@/pages/ExamsPage";
import SettingsPage from "@/pages/SettingsPage";
import NotFound from "@/pages/NotFound";

function ThemeSync() {
  const theme = useStore((s) => s.prefs.theme);
  const font = useStore((s) => s.prefs.font);
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.classList.toggle("neat", font === "neat");
    const color = THEMES.find((t) => t.id === theme)?.themeColor;
    if (color) document.querySelector('meta[name="theme-color"]')?.setAttribute("content", color);
  }, [theme, font]);
  return null;
}

/** Starts syncing with the server while someone is logged in. */
function SyncManager({ token }: { token: string }) {
  useEffect(() => {
    startSync();
    return () => stopSync();
  }, [token]);
  return null;
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);
  return null;
}

export default function App() {
  const token = useSession((s) => s.token);
  return (
    <BrowserRouter>
      <ThemeSync />
      <ScrollToTop />
      {!token ? (
        <LoginPage />
      ) : (
        <>
          <SyncManager token={token} />
          <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/s/:sid" element={<SubjectPage />} />
        <Route path="/s/:sid/c/:cid" element={<ChapterPage />} />
        <Route path="/s/:sid/quiz" element={<QuizPage />} />
        <Route path="/s/:sid/teacher" element={<TeacherQsPage />} />
        <Route path="/s/:sid/full-forms" element={<FullFormsPage />} />
        <Route path="/s/:sid/formulas" element={<FormulasPage />} />
        <Route path="/review" element={<ReviewPage />} />
        <Route path="/exams" element={<ExamsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="*" element={<NotFound />} />
          </Routes>
        </>
      )}
    </BrowserRouter>
  );
}
