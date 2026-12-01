import { lazy, Suspense, useEffect } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { LazyMotion, MotionConfig } from "motion/react";
import { useSession } from "@/store/session";
import { startSync, stopSync } from "@/lib/sync";
import { AppShell } from "@/components/layout/AppShell";
import { ThemeSync } from "@/components/layout/ThemeSync";
import LoginPage from "@/pages/LoginPage";
import Home from "@/pages/Home";

// Pages other than the dashboard and login load on demand (they're still precached for offline use).
const SubjectsPage = lazy(() => import("@/pages/SubjectsPage"));
const SubjectPage = lazy(() => import("@/pages/SubjectPage"));
const ExamPrepPage = lazy(() => import("@/pages/ExamPrepPage"));
const ChapterPage = lazy(() => import("@/pages/ChapterPage"));
const QuizPage = lazy(() => import("@/pages/QuizPage"));
const TeacherQsPage = lazy(() => import("@/pages/TeacherQsPage"));
const FullFormsPage = lazy(() => import("@/pages/FullFormsPage"));
const FormulasPage = lazy(() => import("@/pages/FormulasPage"));
const ReviewPage = lazy(() => import("@/pages/ReviewPage"));
const ExamsPage = lazy(() => import("@/pages/ExamsPage"));
const SettingsPage = lazy(() => import("@/pages/SettingsPage"));
const AdminPage = lazy(() => import("@/pages/AdminPage"));
const NotFound = lazy(() => import("@/pages/NotFound"));
const loadMotionFeatures = () => import("@/lib/motion-features").then((m) => m.default);

/** Shown for the moment a page's code is loading. */
function PageFallback() {
  return (
    <div className="mx-auto flex max-w-6xl justify-center px-4 py-24" role="status" aria-label="Loading">
      <span className="size-6 animate-spin rounded-full border-2 border-foreground/15 border-t-primary" />
    </div>
  );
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
    // animations: loaded in their small form; "user" = follow the system's reduce-motion setting
    <LazyMotion features={loadMotionFeatures} strict>
      <MotionConfig reducedMotion="user">
    <BrowserRouter>
      <ThemeSync />
      <ScrollToTop />
      {!token ? (
        <LoginPage />
      ) : (
        <>
          <SyncManager token={token} />
          <AppShell>
            <Suspense fallback={<PageFallback />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/subjects" element={<SubjectsPage />} />
              <Route path="/s/:sid" element={<SubjectPage />} />
              <Route path="/s/:sid/exam" element={<ExamPrepPage />} />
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
            </Suspense>
          </AppShell>
        </>
      )}
    </BrowserRouter>
      </MotionConfig>
    </LazyMotion>
  );
}
