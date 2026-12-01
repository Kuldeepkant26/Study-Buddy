import type { TeacherQ } from "@/content/types";

const teacherQs: TeacherQ[] = [
  { ch: 1, q: "What do you mean by speculative risk?", a: "Speculative risk is a risk in which there is a chance of both gain and loss. Example: change in market price. If the price goes up, the business gains; if it falls, it loses." },
  { ch: 1, q: "Give 2 human causes of business risk.", a: "(1) Dishonesty or carelessness of employees. (2) Strikes and riots. (Other: management inefficiency, non-payment by debtors.)", note: 'Written in notes as "causes of human capital".' },
  { ch: 2, q: "Define co-parceners and Karta.", a: "<b>Karta</b>: the eldest member of the Joint Hindu Family who manages the business. His liability is unlimited.<br><b>Co-parceners</b>: the members of the family (up to three generations) who have an equal right in the ancestral property. Their liability is limited to their share." },
  { ch: 2, q: "Write 2 limitations of JHF business.", a: "(1) <b>Limited resources</b>: capital is limited to the ancestral property. (2) <b>Unlimited liability of Karta</b>: his personal property can be used to pay debts. (Also: dominance of Karta, limited managerial ability.)" },
  { ch: 6, q: "Write 2 elements of business ethics.", a: "(1) <b>Top management commitment</b>: top managers must follow and support ethical behaviour. (2) <b>Publication of a code</b>: a written code of conduct tells employees what is right and wrong. (Also: compliance mechanisms, involving employees at all levels, measuring results.)" },
  { ch: 3, q: "What do you mean by a contractual joint venture?", a: "In a contractual joint venture, two or more firms agree to work together for a common goal, but no new jointly owned business entity is created. Each partner stays independent. Example: a franchise relationship." },
  { ch: 7, q: "Write the full form of MOA.", a: "Memorandum of Association." },
  { ch: 8, q: "Write 2 merits of factoring.", a: "(1) <b>Quick cash</b>: the firm gets money for its receivables quickly. (2) <b>Cheaper</b> than bank credit. (Also: no charge on assets; the firm can focus on its main business.)" },
  { ch: 7, q: "Define prospectus.", a: "A prospectus is a document issued by a public company inviting the public to buy its shares or debentures." },
  { ch: 4, q: "What is meant by financial facilities in postal services?", a: "Post offices provide banking-type facilities to the public: savings schemes like Public Provident Fund (PPF), Kisan Vikas Patra (KVP), National Savings Certificate (NSC), Recurring Deposit and Monthly Income Scheme, and money transfer through money orders. These help people save money." },
  {
    ch: 8,
    q: "Difference between trade credit and retained earnings.",
    table: [
      ["Basis", "Trade credit", "Retained earnings"],
      ["Meaning", "Credit given by suppliers when buying goods", "Part of profit kept in the business"],
      ["Source", "External (suppliers)", "Internal (own profits)"],
      ["Type", "Borrowed fund", "Owner's fund"],
      ["Period", "Short-term", "Long-term"],
    ],
  },
  { ch: 1, q: "What are economic and non-economic activities? Give two examples of each.", a: "<b>Economic activities</b> are done to earn money. Examples: a doctor treating patients in a clinic; a shopkeeper selling goods.<br><b>Non-economic activities</b> are done out of love, kindness, religion or patriotism, not for money. Examples: a mother cooking for her family; helping a blind person cross the road." },
  { ch: 2, q: "Explain any two limitations of a sole proprietorship firm.", a: "(1) <b>Limited resources</b>: capital is limited to the owner's savings and borrowings. (2) <b>Unlimited liability</b>: the owner's personal property can be used to pay business debts. (Also: limited life, limited managerial ability.)" },
  { ch: 3, q: "Define Public Private Partnership (PPP).", a: "PPP is a model in which the government and private businesses work together on a project, sharing tasks, risks and money in the best way. It is used for roads, airports, power, water supply, hospitals and schools." },
  {
    ch: 5,
    q: "Difference between traditional business and e-business.",
    table: [
      ["Basis", "Traditional business", "E-business"],
      ["Ease of formation", "Difficult", "Easy"],
      ["Physical presence", "Required", "Not required"],
      ["Setup cost", "High", "Low"],
      ["Response time", "Long", "Instant"],
      ["Personal touch", "More", "Less"],
      ["Going global", "Difficult", "Easy"],
    ],
  },
  {
    ch: 8,
    q: "Difference between fixed capital and working capital.",
    table: [
      ["Basis", "Fixed capital", "Working capital"],
      ["Meaning", "Money for fixed assets", "Money for day-to-day work"],
      ["Used for", "Land, building, machinery", "Raw material, wages, rent"],
      ["Period", "Long-term", "Short-term"],
      ["Source", "Shares, debentures, long-term loans", "Trade credit, bank credit, factoring"],
    ],
  },
];

export default teacherQs;
