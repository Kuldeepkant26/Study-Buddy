import type { ExamBlueprint } from "@/content/types";

/**
 * Class 11 Economics annual exam, session 2026-27.
 *
 * Paper pattern and chapter marks: Directorate of Secondary Education, Rajasthan (Bikaner),
 * blueprint (नील पत्र) for the state-level common exam, order e-signed 11.05.2026.
 * Chapters already tested in the half-yearly carry few marks in the annual paper;
 * chapters taught after it carry most of them.
 *
 * "likely" lists are predictions from the blueprint and the NCERT textbook, not from past papers.
 * Chapter ids: Statistics 1–8, Indian Economic Development 12–19.
 */
export default {
  name: "Annual exam 2026-27",
  setBy: "Directorate of Secondary Education, Rajasthan (state-level common exam)",
  expectedDate: "2027-03-10",
  dateNote: "Estimated. Last year the Class 11 annual exams ran 7–19 March, and Economics was on 12 March 2026.",
  minutes: 195,
  totalMarks: 100,
  readingMinutes: 15,
  checkingMinutes: 27,
  sections: [
    { type: "mcq", label: "Multiple choice", count: 10, marks: 1, minutes: 8 },
    { type: "fill", label: "Fill in the blanks", count: 8, marks: 1, minutes: 6 },
    { type: "vsa", label: "Very short answer", count: 11, marks: 2, minutes: 33, words: "30–40 words" },
    { type: "sa", label: "Short answer", count: 10, marks: 3, minutes: 50, words: "50–60 words" },
    { type: "la", label: "Long answer", count: 4, marks: 4, minutes: 28, words: "80–100 words" },
    { type: "essay", label: "Essay", count: 2, marks: 7, minutes: 28, words: "200–250 words", note: "Either/or choice" },
  ],
  levels: [
    { label: "Knowledge", pct: 50 },
    { label: "Understanding", pct: 20 },
    { label: "Application & expression", pct: 20 },
    { label: "Skill & originality", pct: 10 },
  ],
  weights: [
    // Statistics for Economics
    { ch: 1, marks: 3, halfYearly: 6, likely: ["Meaning of statistics (singular and plural)", "Consumption, production and distribution", "Importance of statistics in economics"] },
    { ch: 2, marks: 3, halfYearly: 6, likely: ["Census vs sample survey", "Sampling vs non-sampling errors", "Qualities of a good questionnaire"] },
    { ch: 3, marks: 3, halfYearly: 6, likely: ["Discrete vs continuous variables", "Class mark, inclusive and exclusive classes", "Frequency distribution from raw data"] },
    { ch: 4, marks: 3, halfYearly: 7, likely: ["Parts of a table", "Draw a bar or pie diagram, histogram or ogive"] },
    { ch: 5, marks: 3, halfYearly: 10, likely: ["A mean, median or mode numerical", "Relative position of mean, median and mode"] },
    {
      ch: 6,
      marks: 12,
      likely: [
        "4 marks: Karl Pearson's coefficient numerical",
        "3 marks: Spearman's rank correlation numerical",
        "2 marks: meaning of correlation, positive vs negative",
        "7-mark essay: types of correlation and how it is measured",
      ],
    },
    {
      ch: 7,
      marks: 12,
      likely: [
        "3 marks: simple aggregative and Laspeyres / Paasche numericals",
        "2 marks: meaning of index number, base year, CPI vs WPI",
        "7-mark essay: uses of index numbers and problems in making them",
      ],
    },
    {
      ch: 8,
      marks: 11,
      likely: [
        "Steps in making a project",
        "Choice of target group; primary vs secondary data in a project",
        "Framing questions for a questionnaire",
        "Organise and present data from a sample project",
      ],
    },
    // Indian Economic Development
    { ch: 12, marks: 3, halfYearly: 5, likely: ["Agriculture, industry and foreign trade under colonial rule", "Occupational structure and infrastructure"] },
    { ch: 13, marks: 3, halfYearly: 5, likely: ["Goals of the five-year plans", "Green Revolution", "Import substitution"] },
    { ch: 14, marks: 3, halfYearly: 9, likely: ["Meaning of liberalisation, privatisation and globalisation", "Disinvestment and outsourcing"] },
    { ch: 15, marks: 4, halfYearly: 5, likely: ["Sources of human capital", "Human capital vs human development"] },
    { ch: 16, marks: 4, halfYearly: 5, likely: ["Rural credit: NABARD and self-help groups", "Agricultural marketing", "Organic farming"] },
    { ch: 17, marks: 5, halfYearly: 6, likely: ["Self-employed, casual and regular workers", "Informalisation of the workforce", "Unemployment"] },
    {
      ch: 18,
      marks: 10,
      likely: [
        "4 marks: functions of the environment",
        "2 marks: carrying capacity and absorptive capacity",
        "3 marks: Chipko and Appiko movements",
        "7-mark essay: strategies for sustainable development",
      ],
    },
    {
      ch: 19,
      marks: 18,
      note: "The source shows 15 marks plus 3 more in a garbled row.",
      likely: [
        "1 mark: key dates (China 1949, Great Leap Forward 1958, China's reforms 1978, Pakistan's reforms 1988)",
        "4 marks: Great Leap Forward; why China grew faster",
        "7-mark essay: India, China and Pakistan on population, GDP and sectors, human development",
      ],
    },
  ],
  sources: [
    { label: "Official RBSE syllabus 2026-27 (Economics, subject code 10)", url: "https://rajeduboard.rajasthan.gov.in/anudeshika-etc/11_2027.pdf" },
    { label: "Class 11 blueprint 2026-27 (copy of the Directorate order of 11.05.2026)", url: "https://www.ncertclasses.com/2026/09/rajasthan-class-11-commerce-blueprint-2026-27.html" },
    { label: "Last year's exam date (Economics on 12 March 2026)", url: "https://school.careers360.com/boards/rbse/rajasthan-board-class-11-economics-question-paper-2026" },
  ],
  verified: false,
  caveat: "Chapter marks come from a coaching site's copy of the Directorate's blueprint, and one row was garbled. Ask her teacher to confirm the marks and the exam date.",
} satisfies ExamBlueprint;
