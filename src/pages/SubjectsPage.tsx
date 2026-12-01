import { SUBJECTS } from "@/content";
import { Page, PageHeader } from "@/components/layout/Page";
import { MoreSubjectsCard, SubjectCard } from "@/components/study/SubjectCard";

export default function SubjectsPage() {
  const first = SUBJECTS[0];
  return (
    <Page>
      <PageHeader
        title="Subjects"
        description={first ? `Class ${first.classLevel} · ${first.board}. Open a subject for its chapters, notes, practice sets and mock tests.` : undefined}
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SUBJECTS.map((s) => (
          <SubjectCard key={s.id} subject={s} />
        ))}
        <MoreSubjectsCard />
      </div>
    </Page>
  );
}
