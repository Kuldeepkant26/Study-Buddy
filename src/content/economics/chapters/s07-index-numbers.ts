import type { Chapter } from "@/content/types";
import { NUM } from "../numericals";

// Textbook chapter 7. Regrouped from the app's earlier chapters: s11-index-numbers.
export default {
  id: 7,
  no: 7,
  tag: "Stats",
  title: "Index Numbers",
  short: "Index Numbers",
  icon: "activity",
  notes: [
    "<b>Index number</b>: a statistical device that measures <b>changes</b> in a group of related variables (prices, production) over <b>time</b>. Expressed as a percentage; base year = <b>100</b>.",
    "<b>Base year</b>: the year we compare with. It should be a <b>normal year</b> (no war, flood, famine) and not too far in the past. <b>Current year</b>: the year being compared.",
    "<b>Simple aggregative method</b>: P₀₁ = (Σp₁ ÷ Σp₀) × 100. <b>Simple average of price relatives</b>: average of (p₁ ÷ p₀ × 100) for each item.",
    "<b>Weighted index numbers</b>: <b>Laspeyres</b> uses <b>base year quantities</b>: (Σp₁q₀ ÷ Σp₀q₀) × 100. <b>Paasche</b> uses <b>current year quantities</b>: (Σp₁q₁ ÷ Σp₀q₁) × 100.",
    "Important index numbers: <b>Wholesale Price Index (WPI)</b>, <b>Consumer Price Index (CPI)</b> (cost of living), <b>Index of Industrial Production (IIP)</b>, <b>Sensex</b> (BSE; base 1978–79 = 100).",
    "<b>Uses</b>: measure <b>inflation</b>, change in cost of living, fixing <b>dearness allowance</b> and wages, policy making, converting values into real terms.",
    "<b>Purchasing power of money</b> falls when prices rise: purchasing power = 100 ÷ CPI (in rupees, compared with the base year).",
    "Problems: choosing the base year, items, prices and weights; index numbers are only approximate.",
  ],
  cards: [
    ["Index number", "Measures relative change in a group of variables over time; base = 100."],
    ["Base year", "Year of comparison; should be a normal year."],
    ["Laspeyres", "(Σp₁q₀ ÷ Σp₀q₀) × 100 — base year quantities"],
    ["Paasche", "(Σp₁q₁ ÷ Σp₀q₁) × 100 — current year quantities"],
    ["Price relative", "(p₁ ÷ p₀) × 100"],
    ["CPI", "Consumer Price Index – change in cost of living."],
    ["Sensex", "BSE Sensitive Index; base 1978–79 = 100."],
  ],
  mcq: [
    { q: "The index number of the base year is always:", o: ["0", "1", "100", "1000"], a: 2, e: "Base year = 100." },
    { q: "Laspeyres' index uses quantities of the:", o: ["Current year", "Base year", "Both years", "No year"], a: 1, e: "Base year quantities (q₀)." },
    { q: "Paasche's index uses quantities of the:", o: ["Current year", "Base year", "Last year only", "No year"], a: 0, e: "Current year quantities (q₁)." },
    { q: "Change in the cost of living is measured by the:", o: ["WPI", "CPI", "IIP", "Sensex"], a: 1, e: "Consumer Price Index." },
    { q: "The base year should be:", o: ["A war year", "A normal year", "A year of famine", "Any random year"], a: 1, e: "No unusual events." },
    { q: "IIP measures changes in:", o: ["Prices of shares", "Industrial production", "Cost of living", "Agricultural prices"], a: 1, e: "Index of Industrial Production." },
    { q: "Sensex is the index of:", o: ["Bombay Stock Exchange", "Wholesale prices", "Rural wages", "Exports"], a: 0, e: "BSE Sensitive Index." },
    { q: "When prices rise, the purchasing power of money:", o: ["Rises", "Falls", "Stays the same", "Doubles"], a: 1, e: "₹1 buys fewer goods." },
  ],
  fill: [
    { q: "The index number for the base year is ___.", a: "100", e: "Base year = 100." },
    { q: "Laspeyres' index uses ___ year quantities as weights.", a: "base", e: "Base year (q₀)." },
    { q: "Paasche's index uses ___ year quantities as weights.", a: "current", e: "Current year (q₁)." },
    { q: "CPI stands for Consumer ___ Index.", a: "price", e: "Consumer Price Index." },
    { q: "Price relative = (p₁ ÷ p₀) × ___.", a: "100", e: "× 100." },
    { q: "Rise in the general price level is called ___.", a: "inflation", e: "Inflation." },
  ],
  tf: [
    { q: "Index numbers measure relative changes over time.", a: true, e: "Expressed as percentages of the base year." },
    { q: "Laspeyres' method uses current year quantities.", a: false, e: "Laspeyres = BASE year quantities. Paasche = current year." },
    { q: "A year of war is a good base year.", a: false, e: "Base year should be NORMAL." },
    { q: "CPI is used to fix dearness allowance.", a: true, e: "DA is linked to cost of living." },
    { q: "Index numbers are exact measurements.", a: false, e: "They are approximate indicators." },
    { q: "The base year index is always 100.", a: true, e: "Everything is compared with 100." },
  ],
  num: NUM[7],
} satisfies Chapter;
