import type { Subject } from "@/content/types";
import s1 from "./chapters/s01-introduction";
import s2 from "./chapters/s02-collection-of-data";
import s3 from "./chapters/s03-organisation-of-data";
import s4 from "./chapters/s04-presentation-of-data";
import s5 from "./chapters/s05-central-tendency";
import s6 from "./chapters/s06-correlation";
import s7 from "./chapters/s07-index-numbers";
import s8 from "./chapters/s08-use-of-statistical-tools";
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
import exam from "./exam";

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
  // Statistics = the textbook's 8 chapters (ids 1–8). IED chapters keep ids 12–19 (shown as IED 1–8)
  // so progress saved by earlier versions stays attached to the same questions.
  chapters: [s1, s2, s3, s4, s5, s6, s7, s8, i1, i2, i3, i4, i5, i6, i7, i8],
  formulas,
  fullForms,
  mock: { mcq: 10, fill: 6, tf: 5, num: 4, minutes: 30 },
  exam,
};

export default subject;
