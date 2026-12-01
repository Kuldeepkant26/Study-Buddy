import type { Subject } from "./types";
import businessStudies from "./business-studies";
import economics from "./economics";

/**
 * Subject registry. To add a subject:
 *   1. Create src/content/<subject-id>/ following business-studies/
 *   2. Import it here and add it to SUBJECTS
 * Everything else (practice, tests, review, progress, planner) works automatically.
 */
export const SUBJECTS: Subject[] = [economics, businessStudies];

export function getSubject(id: string | undefined): Subject | undefined {
  return SUBJECTS.find((s) => s.id === id);
}
