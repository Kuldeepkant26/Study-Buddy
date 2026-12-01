import type { WrittenQ } from "@/content/types";

/**
 * Written exam questions for Correlation. Points add up to the marks; numerical answers are
 * recomputed in src/content/content.test.ts.
 */
export const written: WrittenQ[] = [
  /* ---------- 2 marks ---------- */
  {
    marks: 2,
    q: "What is correlation?",
    points: [
      { text: "Correlation studies the relationship between two variables", marks: 1 },
      { text: "It measures the <b>direction</b> (positive or negative) and the <b>degree</b> (intensity) of the relationship", marks: 1 },
    ],
    prob: "high",
    level: "knowledge",
    source: "NCERT",
  },
  {
    marks: 2,
    q: "Does correlation imply causation? Explain.",
    points: [
      { text: "No. Correlation measures covariation, not cause and effect", marks: 1 },
      { text: "Example: ice-cream sales and deaths by drowning rise together because of a third variable, temperature (any valid example)", marks: 1 },
    ],
    prob: "high",
    level: "understanding",
    source: "NCERT Ex. 9",
  },
  {
    marks: 2,
    q: "What is the range of the correlation coefficient? What does a value outside this range mean?",
    points: [
      { text: "−1 ≤ r ≤ +1", marks: 1 },
      { text: "A value outside this range shows a mistake in calculation", marks: 1 },
    ],
    prob: "high",
    level: "knowledge",
    source: "NCERT Ex. 2, 8",
  },
  {
    marks: 2,
    q: "Why is r preferred to covariance as a measure of association?",
    points: [
      { text: "Covariance depends on the units of measurement, so its size can't be compared or judged", marks: 1 },
      { text: "r is a pure number with no unit, lying between −1 and +1, so it shows the strength directly", marks: 1 },
    ],
    prob: "medium",
    level: "understanding",
    source: "NCERT Ex. 7",
  },
  {
    marks: 2,
    q: "Does zero correlation mean independence?",
    points: [
      { text: "No. r = 0 only means there is no <b>linear</b> relationship", marks: 1 },
      { text: "A non-linear relation may still exist, e.g. Y = X² gives r = 0", marks: 1 },
    ],
    prob: "high",
    level: "understanding",
    source: "NCERT Ex. 11",
  },
  {
    marks: 2,
    q: "Interpret the values of r as +1, −1 and 0.",
    points: [
      { text: "r = +1: perfect positive correlation", marks: 0.5 },
      { text: "r = −1: perfect negative correlation", marks: 0.5 },
      { text: "r = 0: no linear correlation (a non-linear relation may exist)", marks: 1 },
    ],
    prob: "high",
    level: "knowledge",
    source: "NCERT Ex. 16",
  },
  {
    marks: 2,
    q: "What is a scatter diagram?",
    points: [
      { text: "A graph on which each pair of values (X, Y) is plotted as a point", marks: 1 },
      { text: "It shows the direction and closeness of the relationship visually, without a numerical value", marks: 1 },
    ],
    prob: "medium",
    level: "knowledge",
  },
  {
    marks: 2,
    q: "Write the formula of Spearman's rank correlation and explain its terms.",
    points: [
      { text: "rₛ = 1 − 6ΣD² ÷ (n³ − n)", marks: 1 },
      { text: "D = difference between the two ranks of an item; n = number of pairs of ranks", marks: 1 },
    ],
    prob: "high",
    level: "knowledge",
  },
  {
    marks: 2,
    q: "Name the three techniques for measuring correlation.",
    points: [
      { text: "Scatter diagram", marks: 0.5 },
      { text: "Karl Pearson's coefficient of correlation", marks: 0.5 },
      { text: "Spearman's rank correlation", marks: 0.5 },
      { text: "One line on what each gives: a picture / an exact value / a value from ranks", marks: 0.5 },
    ],
    prob: "medium",
    level: "knowledge",
  },
  {
    marks: 2,
    q: "List some variables where accurate measurement is difficult. Which correlation is used for them?",
    points: [
      { text: "Qualities such as beauty, honesty, intelligence or fairness (any two)", marks: 1 },
      { text: "They can only be ranked, so Spearman's rank correlation is used", marks: 1 },
    ],
    prob: "medium",
    level: "understanding",
    source: "NCERT Ex. 15",
  },

  /* ---------- 3 marks ---------- */
  {
    marks: 3,
    q: "Distinguish between positive and negative correlation with examples.",
    points: [
      { text: "Positive: the variables move in the same direction (both rise or both fall)", marks: 1 },
      { text: "Negative: the variables move in opposite directions", marks: 1 },
      { text: "A correct example of each, e.g. income and consumption (positive); price of apples and demand (negative)", marks: 1 },
    ],
    prob: "high",
    level: "understanding",
  },
  {
    marks: 3,
    q: "When is rank correlation more useful than simple correlation?",
    points: [
      { text: "When variables can't be measured but can be ranked, e.g. qualities like honesty or beauty", marks: 1 },
      { text: "When the data contain extreme values, which don't affect ranks", marks: 1 },
      { text: "When the relation is non-linear but has a clear direction", marks: 1 },
    ],
    prob: "high",
    level: "understanding",
    source: "NCERT Ex. 10",
  },
  {
    marks: 3,
    q: "Why does the rank correlation coefficient differ from Pearson's correlation coefficient?",
    points: [
      { text: "Rank correlation uses only the ranks (the order), not the actual values", marks: 1 },
      { text: "So it doesn't use all the information in the data: the gaps between values are lost", marks: 1 },
      { text: "Hence for precise data rₛ is generally ≤ r; they are equal only when the first differences of the values are constant", marks: 1 },
    ],
    prob: "medium",
    level: "understanding",
    source: "NCERT Ex. 17",
  },
  {
    marks: 3,
    q: "State any three properties of the correlation coefficient.",
    points: [
      { text: "It has no unit; it is a pure number", marks: 1 },
      { text: "It lies between −1 and +1", marks: 1 },
      { text: "It is unaffected by change of origin and scale (or: r = 0 means no linear relation; r = ±1 means perfect correlation)", marks: 1 },
    ],
    prob: "high",
    level: "knowledge",
  },
  {
    marks: 3,
    q: "Two judges ranked five contestants. Calculate the rank correlation coefficient.",
    data: [
      ["Contestant", "1", "2", "3", "4", "5"],
      ["Judge A", "1", "2", "3", "4", "5"],
      ["Judge B", "2", "4", "1", "5", "3"],
    ],
    points: [
      { text: "Formula rₛ = 1 − 6ΣD² ÷ (n³ − n) written", marks: 0.5 },
      { text: "D column: −1, −2, 2, −1, 2", marks: 0.5 },
      { text: "D² column and ΣD² = 14", marks: 1 },
      { text: "rₛ = 1 − 84 ÷ 120 = 0.3", marks: 1 },
    ],
    answer: "ΣD² = 14, n = 5 → rₛ = 1 − 6 × 14 ÷ 120 = 1 − 0.7 = <b>0.3</b>, a low positive agreement between the judges.",
    prob: "high",
    level: "application",
    source: "NCERT Example 3",
  },
  {
    marks: 3,
    q: "Can the simple correlation coefficient measure any type of relationship? Explain.",
    points: [
      { text: "No. Karl Pearson's r measures only linear relationships", marks: 1 },
      { text: "For non-linear relations it can mislead, e.g. Y = X² gives r = 0", marks: 1 },
      { text: "So examine the scatter diagram first: it can show any type of relation", marks: 1 },
    ],
    prob: "medium",
    level: "understanding",
    source: "NCERT Ex. 12",
  },
  {
    marks: 3,
    q: "Explain with examples why correlation does not imply causation.",
    points: [
      { text: "Correlation shows only that two variables move together (covariation)", marks: 1 },
      { text: "It may be coincidence, e.g. migratory birds and the birth rate, or shoe size and pocket money", marks: 1 },
      { text: "Or a third variable may cause both, e.g. temperature raises ice-cream sales and drowning deaths", marks: 1 },
    ],
    prob: "high",
    level: "understanding",
  },
  {
    marks: 3,
    q: "Calculate Spearman's rank correlation from the marks of five students.",
    data: [
      ["Student", "A", "B", "C", "D", "E"],
      ["Statistics", "85", "60", "55", "65", "75"],
      ["Economics", "60", "48", "49", "50", "55"],
    ],
    points: [
      { text: "Ranks in Statistics: 1, 4, 5, 3, 2", marks: 0.75 },
      { text: "Ranks in Economics: 1, 5, 4, 3, 2", marks: 0.75 },
      { text: "D² values and ΣD² = 2", marks: 0.5 },
      { text: "Formula and rₛ = 1 − 12 ÷ 120 = 0.9", marks: 1 },
    ],
    answer: "ΣD² = 2 → rₛ = 1 − 6 × 2 ÷ (125 − 5) = 1 − 0.1 = <b>0.9</b>: a high positive rank correlation.",
    prob: "high",
    level: "application",
    source: "NCERT Example 4",
  },

  /* ---------- 4 marks ---------- */
  {
    marks: 4,
    q: "Calculate Karl Pearson's coefficient of correlation between X and Y and comment on their relationship.",
    data: [
      ["X", "1", "3", "4", "5", "7", "8"],
      ["Y", "2", "6", "8", "10", "14", "16"],
    ],
    points: [
      { text: "Means: X̄ = 28 ÷ 6 = 4.67 and Ȳ = 56 ÷ 6 = 9.33 (or noticing Y = 2X)", marks: 1 },
      { text: "Table of x, y, x², y², xy with totals Σx² = 33.33, Σy² = 133.33, Σxy = 66.67", marks: 1 },
      { text: "r = 66.67 ÷ √(33.33 × 133.33) = 66.67 ÷ 66.67 = 1", marks: 1 },
      { text: "Comment: perfect positive correlation; all points lie on a rising straight line", marks: 1 },
    ],
    answer: "Y = 2X for every pair, so <b>r = +1</b>: perfect positive correlation.",
    prob: "high",
    level: "application",
    source: "NCERT Ex. 20",
  },
  {
    marks: 4,
    q: "Calculate the correlation coefficient between X and Y and comment on their relationship.",
    data: [
      ["X", "−3", "−2", "−1", "1", "2", "3"],
      ["Y", "9", "4", "1", "1", "4", "9"],
    ],
    points: [
      { text: "X̄ = 0 and Ȳ = 28 ÷ 6 = 4.67", marks: 1 },
      { text: "Σxy = ΣX(Y − Ȳ) = 0: the positive and negative products cancel", marks: 1 },
      { text: "r = 0", marks: 1 },
      { text: "Comment: no linear correlation, yet Y = X² exactly, a non-linear relation; r = 0 is not independence", marks: 1 },
    ],
    answer: "Σxy = 0, so <b>r = 0</b>. But Y = X², so the variables are related, just not in a straight line.",
    prob: "high",
    level: "application",
    source: "NCERT Ex. 19",
  },
  {
    marks: 4,
    q: "Calculate Karl Pearson's coefficient of correlation between the heights of fathers (X) and their sons (Y), in inches.",
    data: [
      ["X", "65", "66", "67", "67", "68", "69", "70", "72"],
      ["Y", "67", "68", "65", "68", "72", "72", "69", "71"],
    ],
    points: [
      { text: "X̄ = 544 ÷ 8 = 68 and Ȳ = 552 ÷ 8 = 69", marks: 1 },
      { text: "Deviation table with Σx² = 36, Σy² = 44, Σxy = 24", marks: 1.5 },
      { text: "r = 24 ÷ √(36 × 44) = 24 ÷ 39.80 = 0.603", marks: 1 },
      { text: "Comment: moderate positive correlation; taller fathers tend to have taller sons", marks: 0.5 },
    ],
    answer: "X̄ = 68, Ȳ = 69; Σxy = 24, Σx² = 36, Σy² = 44; r = 24 ÷ √1584 = 24 ÷ 39.80 = <b>0.603</b>.",
    tip: "NCERT Exercise 18 prints two of these values as 57 and 56. With those, r would be 0.438, not the book's answer of 0.603. This is the corrected data.",
    prob: "high",
    level: "application",
    source: "NCERT Ex. 18 (corrected)",
  },
  {
    marks: 4,
    q: "Explain the situations in which Spearman's rank correlation is used.",
    points: [
      { text: "Values can be ranked but not measured, e.g. heights and weights without instruments", marks: 1 },
      { text: "Qualitative variables such as beauty, honesty or intelligence", marks: 1 },
      { text: "Non-linear relations that still have a clear direction", marks: 1 },
      { text: "Data with extreme values, which don't affect ranks", marks: 1 },
    ],
    prob: "high",
    level: "understanding",
    source: "NCERT",
  },
  {
    marks: 4,
    q: "Calculate the rank correlation coefficient. Some values are repeated.",
    data: [
      ["X", "48", "33", "40", "9", "16", "16", "65", "24", "16", "57"],
      ["Y", "13", "13", "24", "6", "15", "4", "20", "9", "6", "19"],
    ],
    points: [
      { text: "Ranks with ties averaged: the three 16s in X get 8 each; in Y the two 13s get 5.5 and the two 6s get 8.5", marks: 1.5 },
      { text: "ΣD² = 41", marks: 1 },
      { text: "Correction = (3³ − 3)/12 + (2³ − 2)/12 + (2³ − 2)/12 = 3", marks: 0.5 },
      { text: "rₛ = 1 − 6(41 + 3) ÷ (10³ − 10) = 1 − 264 ÷ 990 = 0.733", marks: 1 },
    ],
    answer: "ΣD² = 41, correction = 3 → rₛ = 1 − 264 ÷ 990 = <b>0.733</b>: a fairly high positive rank correlation.",
    prob: "medium",
    level: "application",
  },

  /* ---------- 7 marks (essay) ---------- */
  {
    marks: 7,
    q: "What is correlation? Explain its types and the techniques used to measure it.",
    points: [
      { text: "Meaning: relation between two variables; measures direction and degree; covariation, not causation", marks: 1.5 },
      { text: "Types: positive (same direction) and negative (opposite direction), with examples", marks: 1.5 },
      { text: "Scatter diagram: plotting the pairs; reading direction and closeness; shows any type of relation", marks: 1.5 },
      { text: "Karl Pearson's r: formula, linear relations only, range −1 to +1, no unit", marks: 1.5 },
      { text: "Spearman's rank correlation: formula and when it is used (ranks, qualities, extreme values)", marks: 1 },
    ],
    diagram: "scatter diagrams of positive and negative correlation",
    prob: "high",
    level: "understanding",
  },
  {
    marks: 7,
    q: "Calculate Karl Pearson's coefficient of correlation between years of schooling of farmers (X) and annual yield per acre in ₹ '000 (Y), and interpret the result.",
    data: [
      ["X", "0", "2", "4", "6", "8", "10", "12"],
      ["Y", "4", "4", "6", "10", "10", "8", "7"],
    ],
    points: [
      { text: "Formula r = Σxy ÷ √(Σx² × Σy²) written", marks: 1 },
      { text: "Means X̄ = 42 ÷ 7 = 6 and Ȳ = 49 ÷ 7 = 7", marks: 1 },
      { text: "Deviation columns x and y, and the x², y², xy columns", marks: 2 },
      { text: "Totals Σx² = 112, Σy² = 38, Σxy = 42", marks: 1 },
      { text: "r = 42 ÷ √(112 × 38) = 42 ÷ 65.24 = 0.644", marks: 1 },
      { text: "Interpretation: fairly high positive correlation; more schooling goes with a higher yield", marks: 1 },
    ],
    answer: "Σx² = 112, Σy² = 38, Σxy = 42 → r = 42 ÷ 65.24 = <b>0.644</b>.",
    prob: "high",
    level: "application",
    source: "NCERT Example 1",
  },
  {
    marks: 7,
    q: "Explain Spearman's rank correlation. Three judges ranked five contestants as below. Which pair of judges agrees the most?",
    data: [
      ["Contestant", "1", "2", "3", "4", "5"],
      ["Judge A", "1", "2", "3", "4", "5"],
      ["Judge B", "2", "4", "1", "5", "3"],
      ["Judge C", "1", "3", "5", "2", "4"],
    ],
    points: [
      { text: "Meaning: correlation between ranks; formula rₛ = 1 − 6ΣD² ÷ (n³ − n)", marks: 1.5 },
      { text: "When it is used: qualities, ranks only, extreme values", marks: 1 },
      { text: "A and B: ΣD² = 14, rₛ = 0.3", marks: 1.5 },
      { text: "A and C: ΣD² = 10, rₛ = 0.5", marks: 1 },
      { text: "B and C: ΣD² = 28, rₛ = −0.4", marks: 1 },
      { text: "Conclusion: A and C agree the most; B and C disagree", marks: 1 },
    ],
    tip: "The textbook prints 0.9 for judges B and C. That is a misprint: the working gives −0.4.",
    prob: "high",
    level: "application",
    source: "NCERT Example 3",
  },
];
