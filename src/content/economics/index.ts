import type { Subject } from "@/content/types";
import s1 from "./chapters/s01-economics-introduction";
import s2 from "./chapters/s02-meaning-of-statistics";
import s3 from "./chapters/s03-collection-of-data";
import s4 from "./chapters/s04-organisation-of-data";
import s5 from "./chapters/s05-textual-tabular";
import s6 from "./chapters/s06-graphic-presentation";
import s7 from "./chapters/s07-arithmetic-mean";
import s8 from "./chapters/s08-median-mode";
import s9 from "./chapters/s09-diagrammatic-presentation";
import s10 from "./chapters/s10-correlation";
import s11 from "./chapters/s11-index-numbers";
import i1 from "./chapters/i01-eve-of-independence";
import i2 from "./chapters/i02-indian-economy-1950-1990";
import i3 from "./chapters/i03-lpg";
import i4 from "./chapters/i04-human-capital";
import i5 from "./chapters/i05-rural-development";
import i6 from "./chapters/i06-employment";
import i7 from "./chapters/i07-environment";
import i8 from "./chapters/i08-comparative-development";
import formulas from "./formulas";
import fullForms from "./full-forms";

const subject: Subject = {
  id: "economics",
  name: "Economics",
  short: "Eco",
  icon: "trending-up",
  description: "Class 11 RBSE Economics: Statistics + Indian Economic Development.",
  classLevel: "11",
  board: "RBSE",
  parts: [
    { tag: "Stats", name: "Book 1 · Statistics" },
    { tag: "IED", name: "Book 2 · Indian Economic Development" },
  ],
  // Statistics chapters use ids 1–11, IED chapters use ids 12–19 (shown as IED 1–8)
  chapters: [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11, i1, i2, i3, i4, i5, i6, i7, i8],
  formulas,
  fullForms,
  mock: { mcq: 10, fill: 6, tf: 5, num: 4, minutes: 30 },
};

export default subject;
