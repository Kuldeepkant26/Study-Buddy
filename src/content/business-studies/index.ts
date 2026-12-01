import type { Subject } from "@/content/types";
import ch1 from "./chapters/01-business-trade-commerce";
import ch2 from "./chapters/02-forms-of-business";
import ch3 from "./chapters/03-private-public-global";
import ch4 from "./chapters/04-business-services";
import ch5 from "./chapters/05-emerging-modes";
import ch6 from "./chapters/06-social-responsibility-ethics";
import ch7 from "./chapters/07-formation-of-company";
import ch8 from "./chapters/08-sources-of-finance";
import teacherQs from "./teacher-questions";
import fullForms from "./full-forms";

const subject: Subject = {
  id: "business-studies",
  name: "Business Studies",
  short: "BST",
  icon: "briefcase",
  description: "Class 11 RBSE Business Studies: all 8 chapters.",
  classLevel: "11",
  board: "RBSE",
  chapters: [ch1, ch2, ch3, ch4, ch5, ch6, ch7, ch8],
  teacherQs,
  fullForms,
  mock: { mcq: 10, fill: 6, tf: 5, minutes: 20 },
  links: [
    {
      label: "RBSE Class 11 Business Studies paper (AglaSem)",
      url: "https://docs.aglasem.com/view/4bb1a3ec-9af3-11f1-bea6-0aa932765c8b",
    },
  ],
};

export default subject;
