import type { Chapter } from "@/content/types";
import { NUM } from "../numericals";
import { lesson, mustKnow } from "./s06-correlation.lesson";
import { written } from "./s06-correlation.written";

// Textbook chapter 6. Regrouped from the app's earlier chapters: s10-correlation.
export default {
  id: 6,
  no: 6,
  tag: "Stats",
  title: "Correlation",
  short: "Correlation",
  icon: "chart-scatter",
  notes: [
    "<b>Correlation</b> studies the <b>relationship</b> between two variables: its <b>direction</b> and its <b>degree</b> (strength). It does <b>not</b> prove cause and effect.",
    "<b>Positive correlation</b>: both move in the <b>same direction</b> (price ↑ supply ↑). <b>Negative correlation</b>: they move in <b>opposite directions</b> (price ↑ demand ↓).",
    "<b>Linear</b> correlation: changes are in a constant ratio (points near a straight line). <b>Non-linear</b>: not in a constant ratio.",
    "Coefficient of correlation lies between <b>−1 and +1</b>. +1 = perfect positive, −1 = perfect negative, <b>0 = no (linear) correlation</b>.",
    "<b>Scatter diagram</b>: plot pairs of values as dots; shows direction and rough strength, but gives <b>no exact number</b>.",
    "<b>Karl Pearson's coefficient (r)</b> for quantitative data: <b>r = Σxy ÷ √(Σx² × Σy²)</b>, where x and y are deviations from their means.",
    "<b>Spearman's rank correlation</b> for <b>qualitative</b> data (beauty, honesty) or ranks: <b>rₛ = 1 − 6ΣD² ÷ (n(n² − 1))</b>, D = difference in ranks. For equal (tied) values, give each the <b>average rank</b>.",
    "r does <b>not change</b> if we add/subtract a constant to the values (change of origin) or multiply by a positive constant (change of scale).",
  ],
  cards: [
    ["Correlation", "Relationship between two variables: direction and degree."],
    ["Positive correlation", "Same direction, e.g. price and supply."],
    ["Negative correlation", "Opposite directions, e.g. price and demand."],
    ["Range of r", "−1 to +1"],
    ["Karl Pearson's r", "Σxy ÷ √(Σx² × Σy²)"],
    ["Spearman's rₛ", "1 − 6ΣD² ÷ (n(n² − 1))"],
    ["Scatter diagram", "Dots of paired values; shows direction, no exact value."],
  ],
  mcq: [
    { q: "Price and demand usually show:", o: ["Positive correlation", "Negative correlation", "Perfect positive correlation", "No relation"], a: 1, e: "Price up → demand down." },
    { q: "The value of the correlation coefficient lies between:", o: ["0 and 1", "−1 and +1", "0 and 100", "−∞ and +∞"], a: 1, e: "−1 ≤ r ≤ +1." },
    { q: "r = 0 means:", o: ["Perfect correlation", "No linear correlation", "Negative correlation", "Positive correlation"], a: 1, e: "No linear relationship." },
    { q: "Rank correlation was given by:", o: ["Karl Pearson", "Spearman", "Bowley", "Laspeyres"], a: 1, e: "Charles Spearman." },
    { q: "To find correlation between beauty and intelligence, use:", o: ["Karl Pearson's method", "Spearman's rank method", "Scatter diagram only", "Mean"], a: 1, e: "Qualities can be ranked, not measured." },
    { q: "Which method gives no numerical value of correlation?", o: ["Scatter diagram", "Karl Pearson", "Spearman", "None"], a: 0, e: "It is only a visual method." },
    { q: "Price and supply usually show:", o: ["Positive correlation", "Negative correlation", "Zero correlation", "No relation at all"], a: 0, e: "Higher price → more supply." },
    { q: "If all values of X are increased by 10, the value of r:", o: ["Increases by 10", "Does not change", "Becomes zero", "Becomes negative"], a: 1, e: "r is independent of change of origin." },
  ],
  fill: [
    { q: "When two variables move in the same direction, correlation is ___.", a: "positive", e: "Positive correlation." },
    { q: "When two variables move in opposite directions, correlation is ___.", a: "negative", e: "Negative correlation." },
    { q: "The coefficient of correlation lies between −1 and ___.", a: "+1", alt: ["1", "plus one", "one"], e: "−1 to +1." },
    { q: "Rank correlation is used for ___ data like honesty.", a: "qualitative", e: "Qualitative data." },
    { q: "A diagram of dots showing paired values is a ___ diagram.", a: "scatter", e: "Scatter diagram." },
    { q: "Correlation does not prove cause and ___.", a: "effect", e: "Cause and effect." },
  ],
  tf: [
    { q: "Correlation shows cause and effect.", a: false, e: "Correlation does NOT prove causation." },
    { q: "r = −1 means perfect negative correlation.", a: true, e: "Points lie exactly on a falling straight line." },
    { q: "Spearman's method uses ranks.", a: true, e: "D = difference in ranks." },
    { q: "Scatter diagram gives the exact value of correlation.", a: false, e: "It only shows direction and rough strength." },
    { q: "Correlation coefficient can be 1.5.", a: false, e: "It can never be more than +1." },
    { q: "Tied values are given the average of their ranks.", a: true, e: "E.g. two items at 3rd place get 3.5 each." },
  ],
  num: NUM[6],
  lesson,
  written,
  mustKnow,
} satisfies Chapter;
