import { useEffect } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { useSession } from "@/store/session";
import { startSync, stopSync } from "@/lib/sync";
import { AppShell } from "@/components/layout/AppShell";
import { ThemeSync } from "@/components/layout/ThemeSync";
import LoginPage from "@/pages/LoginPage";
import Home from "@/pages/Home";
import SubjectsPage from "@/pages/SubjectsPage";
import SubjectPage from "@/pages/SubjectPage";
import ChapterPage from "@/pages/ChapterPage";
import QuizPage from "@/pages/QuizPage";
import TeacherQsPage from "@/pages/TeacherQsPage";
import FullFormsPage from "@/pages/FullFormsPage";
import FormulasPage from "@/pages/FormulasPage";
import ReviewPage from "@/pages/ReviewPage";
import ExamsPage from "@/pages/ExamsPage";
import SettingsPage from "@/pages/SettingsPage";
import AdminPage from "@/pages/AdminPage";
import NotFound from "@/pages/NotFound";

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
          <AppShell>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/subjects" element={<SubjectsPage />} />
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
          </AppShell>
        </>
      )}
    </BrowserRouter>
  );
}
