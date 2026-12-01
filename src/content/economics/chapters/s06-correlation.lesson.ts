import type { Lesson, MustKnow } from "@/content/types";

/**
 * Correlation lesson, from NCERT Statistics for Economics, Chapter 6 (reprint 2026-27).
 * Worked numbers are recomputed in src/content/content.test.ts.
 * Textbook misprints are pointed out where students would otherwise be misled.
 */
export const lesson: Lesson = {
  segments: [
    {
      id: "what",
      title: "What correlation measures",
      minutes: 3,
      blocks: [
        {
          kind: "text",
          html: "Correlation studies the <b>relationship between two variables</b>. In summer, hill stations get more visitors and ice-cream sales rise: both are related to temperature. When more tomatoes reach the mandi, their price falls: supply is related to price.",
        },
        {
          kind: "points",
          items: [
            "Is there any relationship between the two variables?",
            "When one changes, does the other change too, in the <b>same</b> direction or the <b>opposite</b> direction?",
            "<b>How strong</b> is the relationship?",
          ],
        },
        { kind: "callout", tone: "remember", html: "Correlation measures the <b>direction</b> and the <b>intensity</b> (degree) of the relationship between variables." },
        {
          kind: "text",
          html: "<b>Correlation measures covariation, not causation.</b> Two variables can move together without one causing the other:",
        },
        {
          kind: "table",
          rows: [
            ["Variables that move together", "Why it is not cause and effect"],
            ["Migratory birds arriving and the local birth rate", "Simple coincidence"],
            ["Shoe size and money in your pocket", "Coincidence, no real link"],
            ["Ice-cream sales and deaths by drowning", "A third variable, temperature, raises both"],
          ],
        },
        {
          kind: "callout",
          tone: "exam",
          html: "If asked <i>“Does correlation imply causation?”</i>, answer <b>No</b>, then give one example, such as ice-cream sales and drowning deaths, which both rise because of hot weather.",
        },
      ],
      check: [
        {
          q: "Correlation measures:",
          o: ["Cause and effect between two variables", "The direction and intensity of the relationship between two variables", "The average of two variables", "The difference between two variables"],
          a: 1,
          e: "It measures covariation: the direction and degree of the relationship, not causation.",
        },
        {
          q: "Ice-cream sales and deaths by drowning rise together. The best explanation is:",
          o: ["Eating ice-cream causes drowning", "Drowning increases ice-cream sales", "A third variable, temperature, raises both", "It must be a calculation error"],
          a: 2,
          e: "Hot weather increases both ice-cream sales and swimming. Correlation is not causation.",
        },
      ],
    },
    {
      id: "types",
      title: "Positive and negative correlation",
      minutes: 4,
      blocks: [
        { kind: "text", html: "Correlation is classified as <b>positive</b> or <b>negative</b>, depending on the direction in which the variables move." },
        {
          kind: "table",
          rows: [
            ["", "Positive correlation", "Negative correlation"],
            ["Direction", "Both move in the same direction", "They move in opposite directions"],
            ["When X rises", "Y rises", "Y falls"],
            ["Examples", "Income and consumption; temperature and ice-cream sales", "Price of apples and their demand; hours of study and the chance of failing"],
            ["Sign of r", "+ (between 0 and +1)", "− (between 0 and −1)"],
          ],
        },
        { kind: "text", html: "For simplicity we assume the relationship is <b>linear</b>: the movement of the two variables can be shown by a straight line on graph paper. Play the animation to see each pattern, with its figure number from the textbook." },
        { kind: "figure", figure: { id: "scatter-types" } },
        { kind: "callout", tone: "tip", html: "Positive and negative describe <b>direction only</b>, not whether the relationship is good or bad." },
      ],
      check: [
        { q: "When the price of apples falls, their demand rises. This is:", o: ["Positive correlation", "Negative correlation", "No correlation", "Perfect positive correlation"], a: 1, e: "They move in opposite directions." },
        { q: "Income and consumption rise and fall together. The correlation is:", o: ["Positive", "Negative", "Zero", "Only non-linear"], a: 0, e: "Moving in the same direction means positive correlation." },
      ],
    },
    {
      id: "scatter",
      title: "The scatter diagram",
      minutes: 4,
      blocks: [
        {
          kind: "text",
          html: "A <b>scatter diagram</b> is the simplest tool. Plot each pair of values (X, Y) as a point on graph paper. It shows the nature of the relationship <b>without giving any numerical value</b>.",
        },
        {
          kind: "points",
          items: [
            "<b>Direction</b>: points around a rising line → positive; around a falling line → negative.",
            "<b>Closeness</b> to the line shows the degree: close to the line → high correlation; widely spread → low correlation.",
            "All points <b>on</b> one straight line → perfect correlation (“in unity”), r = ±1.",
            "No rising or falling pattern → no correlation.",
          ],
        },
        { kind: "figure", figure: { id: "scatter-drag" } },
        {
          kind: "callout",
          tone: "exam",
          html: "Of the three tools, only the <b>scatter diagram</b> can show <b>any</b> type of relationship, linear or non-linear (NCERT Exercise 5). Karl Pearson's and Spearman's coefficients measure linear relationships.",
        },
        {
          kind: "callout",
          tone: "tip",
          title: "Drawing one in the exam",
          html: "X on the horizontal axis, Y on the vertical axis, a clear scale, one dot per pair, a title, and one line saying what it shows, e.g. <i>“high positive correlation”</i>.",
        },
      ],
      check: [
        {
          q: "Which of these can show any type of relationship, linear or non-linear?",
          o: ["Karl Pearson's coefficient", "Spearman's rank correlation", "Scatter diagram", "None of these"],
          a: 2,
          e: "The scatter diagram is a picture of all the pairs, so it shows curves too.",
        },
        {
          q: "All the points of a scatter diagram lie on one falling straight line. The correlation is:",
          o: ["Perfect positive", "Perfect negative", "Zero", "Low negative"],
          a: 1,
          e: "On a falling line exactly → perfect negative, r = −1.",
        },
      ],
    },
    {
      id: "pearson",
      title: "Karl Pearson's coefficient of correlation",
      minutes: 8,
      blocks: [
        {
          kind: "text",
          html: "<b>Karl Pearson's coefficient of correlation</b> (r), also called the <b>product moment</b> or <b>simple</b> correlation coefficient, gives a precise numerical value of the degree of <b>linear</b> relationship between two variables.",
        },
        {
          kind: "callout",
          tone: "warning",
          html: "Use r only for a <b>linear</b> relationship. For a curved relationship r can mislead, so look at the scatter diagram first.",
        },
        {
          kind: "formula",
          label: "Deviations from actual means (most used in exams)",
          formula: "r = Σxy ÷ √(Σx² × Σy²)",
          where: "x = X − X̄ and y = Y − Ȳ are deviations from the means. Equivalent form: r = Σxy ÷ (N·σx·σy).",
        },
        {
          kind: "formula",
          label: "Direct method (from the actual values)",
          formula: "r = (NΣXY − ΣX·ΣY) ÷ [√(NΣX² − (ΣX)²) × √(NΣY² − (ΣY)²)]",
        },
        { kind: "text", html: "Watch every step of <b>NCERT Example 1</b>: years of schooling of farmers and annual yield per acre." },
        {
          kind: "figure",
          figure: {
            id: "pearson-steps",
            x: [0, 2, 4, 6, 8, 10, 12],
            y: [4, 4, 6, 10, 10, 8, 7],
            xLabel: "Years of schooling",
            yLabel: "Yield per acre (₹ '000)",
            conclusion: "r = 0.644: a <b>positive and fairly high</b> correlation. Farmers with more schooling tend to get a higher yield per acre, which shows the value of farmers' education.",
          },
        },
        { kind: "text", html: "<b>Properties of r</b>" },
        {
          kind: "points",
          items: [
            "r has <b>no unit</b>; it is a pure number. That is why r is preferred to covariance, which carries units.",
            "<b>−1 ≤ r ≤ +1</b>. A value outside this range means a calculation mistake.",
            "Negative r: an inverse relation. Positive r: the variables move in the same direction.",
            "r = 0: no <b>linear</b> relation, though another kind of relation may exist.",
            "r = +1 or −1: perfect correlation, an exact linear relation.",
            "Close to ±1: strong linear relation. Close to 0: weak linear relation.",
            "r is <b>unaffected by change of origin and scale</b> (used in the step deviation method).",
          ],
        },
        {
          kind: "example",
          title: "NCERT Exercise 20",
          problem: "Find the correlation coefficient between X and Y and comment.",
          data: [
            ["X", "1", "3", "4", "5", "7", "8"],
            ["Y", "2", "6", "8", "10", "14", "16"],
          ],
          steps: [
            "Look at the pairs: every Y is exactly 2 × X (2 = 2×1, 6 = 2×3, 8 = 2×4 …).",
            "So all the points lie on one rising straight line.",
            "A perfect linear relation in the same direction means r = +1.",
            "Check with the formula: Σx² = 33.33, Σy² = 133.33, Σxy = 66.67, so r = 66.67 ÷ √(33.33 × 133.33) = 66.67 ÷ 66.67 = 1.",
          ],
          answer: "r = +1, perfect positive correlation.",
        },
        {
          kind: "example",
          title: "NCERT Exercise 19",
          problem: "Find the correlation coefficient between X and Y and comment.",
          data: [
            ["X", "−3", "−2", "−1", "1", "2", "3"],
            ["Y", "9", "4", "1", "1", "4", "9"],
          ],
          steps: [
            "X̄ = 0 (the X values cancel out), so each deviation x is just X.",
            "Ȳ = 28 ÷ 6 = 4.67.",
            "Σxy = ΣX(Y − Ȳ) = ΣXY − Ȳ·ΣX = ΣXY, because ΣX = 0.",
            "ΣXY = −27 − 8 − 1 + 1 + 8 + 27 = 0, so r = 0.",
          ],
          answer: "r = 0: no <b>linear</b> correlation. Yet Y = X² exactly, a perfect non-linear relation. Zero correlation does not mean independence.",
        },
        {
          kind: "callout",
          tone: "exam",
          title: "Interpreting r",
          html: "Marks in English and Statistics with r = 0.1 → positive but <b>weak</b>. Arrival of vegetables in the mandi and their price with r = −0.9 → <b>strong negative</b>: big supplies bring the price down a lot.",
        },
      ],
      check: [
        { q: "The unit of the correlation coefficient between height in feet and weight in kg is:", o: ["kg per foot", "Percentage", "It has no unit", "Feet"], a: 2, e: "r is a pure number (NCERT Exercise 1)." },
        { q: "A student calculates r = 1.3. This means:", o: ["A very strong positive correlation", "There is a calculation mistake", "Perfect correlation", "A weak correlation"], a: 1, e: "r can never be outside −1 to +1." },
        { q: "If r = 0, the variables X and Y are:", o: ["Linearly related", "Not linearly related", "Always independent", "Perfectly related"], a: 1, e: "Zero r means no linear relation; a non-linear one may still exist (NCERT Exercise 4)." },
      ],
    },
    {
      id: "step-deviation",
      title: "Step deviation method",
      minutes: 4,
      blocks: [
        {
          kind: "text",
          html: "With large numbers, use the property that r is <b>unaffected by change of origin and scale</b>: subtract an assumed value and divide by a common factor, then find r of the small numbers.",
        },
        { kind: "formula", formula: "U = (X − A) ÷ h     V = (Y − B) ÷ k     r(U, V) = r(X, Y)", where: "A, B = assumed means; h, k = common factors (with the same sign)." },
        {
          kind: "example",
          title: "NCERT Example 2",
          problem: "Find r between the price index (X) and money supply in ₹ crore (Y), taking A = 100, h = 10, B = 1700, k = 100.",
          data: [
            ["X", "Y", "U = (X−100)÷10", "V = (Y−1700)÷100", "U²", "V²", "UV"],
            ["120", "1800", "2", "1", "4", "1", "2"],
            ["150", "2000", "5", "3", "25", "9", "15"],
            ["190", "2500", "9", "8", "81", "64", "72"],
            ["220", "2700", "12", "10", "144", "100", "120"],
            ["230", "3000", "13", "13", "169", "169", "169"],
            ["Total", "", "41", "35", "423", "343", "378"],
          ],
          steps: [
            "Totals: ΣU = 41, ΣV = 35, ΣU² = 423, ΣV² = 343, ΣUV = 378, N = 5.",
            "Numerator: ΣUV − (ΣU × ΣV) ÷ N = 378 − (41 × 35) ÷ 5 = 378 − 287 = 91.",
            "Denominator: √(ΣU² − (ΣU)² ÷ N) × √(ΣV² − (ΣV)² ÷ N) = √(423 − 336.2) × √(343 − 245) = √86.8 × √98 = 9.317 × 9.899 = 92.23.",
            "r = 91 ÷ 92.23 = 0.987.",
          ],
          answer: "r ≈ 0.99 (the textbook writes 0.98): a very strong positive correlation. As money supply grows, the price index rises too, an important idea for monetary policy.",
        },
      ],
      check: [
        { q: "In the step deviation method, r between U and V is:", o: ["Smaller than r between X and Y", "Equal to r between X and Y", "Larger than r between X and Y", "Always 1"], a: 1, e: "r is unaffected by change of origin and scale." },
        { q: "The step deviation method is useful mainly because it:", o: ["Changes the value of r", "Makes calculations with large numbers simpler", "Works only for ranks", "Removes the need for data"], a: 1, e: "Same r, smaller numbers." },
      ],
    },
    {
      id: "spearman",
      title: "Spearman's rank correlation",
      minutes: 9,
      blocks: [
        {
          kind: "text",
          html: "<b>Spearman's rank correlation</b>, developed by the British psychologist <b>C.E. Spearman</b>, measures the linear association between the <b>ranks</b> given to items, not their values. Use it when:",
        },
        {
          kind: "points",
          items: [
            "values can't be measured but can be <b>ranked</b>, e.g. heights and weights in a village with no measuring rod or weighing machine;",
            "the variables are <b>qualities</b> (attributes) such as beauty, honesty, intelligence or fairness;",
            "the relation has a clear direction but is <b>non-linear</b>;",
            "the data has <b>extreme values</b>: ranks aren't affected by them, so here it is better than Karl Pearson's r.",
          ],
        },
        { kind: "formula", formula: "rₛ = 1 − 6ΣD² ÷ (n³ − n)", where: "D = difference between the two ranks of an item; n = number of pairs. Like r, rₛ lies between −1 and +1." },
        {
          kind: "callout",
          tone: "remember",
          html: "For precisely measured data rₛ is generally <b>less accurate</b> than r, because ranks don't use all the information in the values. Usually rₛ ≤ r.",
        },
        { kind: "text", html: "<b>Case 1: ranks are given.</b> NCERT Example 3: three judges rank five contestants in a beauty contest." },
        {
          kind: "table",
          rows: [
            ["Contestant", "1", "2", "3", "4", "5"],
            ["Judge A", "1", "2", "3", "4", "5"],
            ["Judge B", "2", "4", "1", "5", "3"],
            ["Judge C", "1", "3", "5", "2", "4"],
          ],
        },
        {
          kind: "example",
          title: "Judges A and B",
          problem: "Find the rank correlation between judges A and B.",
          data: [
            ["A", "B", "D = A − B", "D²"],
            ["1", "2", "−1", "1"],
            ["2", "4", "−2", "4"],
            ["3", "1", "2", "4"],
            ["4", "5", "−1", "1"],
            ["5", "3", "2", "4"],
            ["", "", "ΣD = 0", "ΣD² = 14"],
          ],
          steps: ["Find D for each contestant and check that ΣD = 0.", "ΣD² = 1 + 4 + 4 + 1 + 4 = 14, and n = 5.", "rₛ = 1 − (6 × 14) ÷ (5³ − 5) = 1 − 84 ÷ 120 = 1 − 0.7 = 0.3."],
          answer: "rₛ(A, B) = 0.3. In the same way rₛ(A, C) = 0.5 and rₛ(B, C) = −0.4, so judges A and C agree the most, and B and C disagree.",
        },
        {
          kind: "callout",
          tone: "warning",
          title: "Textbook misprint",
          html: "The book prints 0.9 for judges B and C. The working gives ΣD² = 28, so rₛ = 1 − 168 ÷ 120 = <b>−0.4</b>, which matches the book's own conclusion that B and C have very different tastes.",
        },
        { kind: "text", html: "<b>Case 2: ranks are not given.</b> Rank the values first (highest = 1), then work as before. NCERT Example 4: marks of five students." },
        {
          kind: "figure",
          figure: {
            id: "spearman-steps",
            names: ["A", "B", "C", "D", "E"],
            x: [85, 60, 55, 65, 75],
            y: [60, 48, 49, 50, 55],
            xLabel: "Marks in Statistics",
            yLabel: "Marks in Economics",
            conclusion: "rₛ = 0.9: a <b>high positive</b> rank correlation. Students who rank high in Statistics also rank high in Economics.",
          },
        },
        { kind: "text", html: "<b>Case 3: repeated (tied) ranks.</b> Equal values share the average of their ranks, and a correction is added to ΣD²." },
        { kind: "figure", figure: { id: "tied-ranks", values: [80, 70, 70, 60, 50], label: "Marks" } },
        {
          kind: "formula",
          label: "With repeated ranks",
          formula: "rₛ = 1 − 6[ΣD² + (m₁³ − m₁)/12 + (m₂³ − m₂)/12 + …] ÷ (n³ − n)",
          where: "m = how many times a value repeats; add one correction term for each group of repeated values.",
        },
        {
          kind: "callout",
          tone: "exam",
          html: "Write the formula first, then the rank table with D and D² columns, then substitute. Each step earns marks even if the final answer slips.",
        },
      ],
      check: [
        {
          q: "Spearman's rank correlation is most suitable for the relation between:",
          o: ["Height and weight measured exactly", "Honesty and intelligence of people", "Income and expenditure in rupees", "Rainfall in mm and yield in kg"],
          a: 1,
          e: "Qualities like honesty can only be ranked, not measured.",
        },
        { q: "If ΣD² = 0 for 5 pairs of ranks, rₛ is:", o: ["0", "+1", "−1", "0.5"], a: 1, e: "rₛ = 1 − 0 = +1: the two rankings are identical." },
        { q: "Two items share the 3rd and 4th places. Each gets the rank:", o: ["3", "4", "3.5", "7"], a: 2, e: "The average of 3 and 4 is 3.5." },
      ],
    },
    {
      id: "summary",
      title: "Summary and exam checklist",
      minutes: 3,
      blocks: [
        {
          kind: "table",
          rows: [
            ["Tool", "What it gives", "Use it when"],
            ["Scatter diagram", "A picture of the relation, no number", "First look at any relation, linear or not"],
            ["Karl Pearson's r", "Exact value of a linear relation, −1 to +1", "Values measured precisely and the relation is linear"],
            ["Spearman's rₛ", "Value from ranks, −1 to +1", "Qualities, ranks only, or extreme values"],
          ],
        },
        {
          kind: "points",
          items: [
            "Correlation studies the relation between two variables: its direction and degree.",
            "Correlation does not mean causation; it only means covariation.",
            "r = +1 perfect positive, r = −1 perfect negative, r = 0 no linear relation.",
            "Repeated ranks need correction factors.",
          ],
        },
        {
          kind: "callout",
          tone: "exam",
          title: "How numericals are marked",
          html: "(1) Formula, (2) table with all columns and totals, (3) substitution, (4) final value, (5) one line of interpretation, e.g. <i>“r = 0.64, a fairly high positive correlation”</i>.",
        },
      ],
      check: [
        {
          q: "Which statement is correct?",
          o: ["Correlation proves cause and effect", "r can take any value", "Zero correlation always means independence", "Correlation measures covariation, not causation"],
          a: 3,
          e: "This is the key idea of the chapter.",
        },
        {
          q: "If precisely measured data are available, the simple correlation coefficient is:",
          o: ["More accurate than rank correlation", "Less accurate than rank correlation", "Exactly as accurate as rank correlation", "Useless"],
          a: 0,
          e: "Ranks lose information that the actual values contain (NCERT Exercise 6).",
        },
      ],
    },
  ],
};

export const mustKnow: MustKnow[] = [
  { kind: "definition", term: "Correlation", text: "Study of the relationship between two variables: its direction and degree. It measures covariation, not causation." },
  { kind: "definition", term: "Positive correlation", text: "Both variables move in the same direction, e.g. income and consumption." },
  { kind: "definition", term: "Negative correlation", text: "Variables move in opposite directions, e.g. price of apples and their demand." },
  { kind: "definition", term: "Scatter diagram", text: "Graph of the pairs (X, Y) as points; shows direction and closeness of any relation, with no numerical value." },
  { kind: "definition", term: "Karl Pearson's coefficient", text: "Product moment (simple) correlation coefficient r: precise value of the degree of <b>linear</b> relation." },
  { kind: "definition", term: "Spearman's rank correlation", text: "Correlation between the ranks of items; for qualities, ranks only or extreme values." },
  { kind: "formula", term: "Karl Pearson (deviations)", text: "r = Σxy ÷ √(Σx² × Σy²), x = X − X̄, y = Y − Ȳ" },
  { kind: "formula", term: "Karl Pearson (direct)", text: "r = (NΣXY − ΣXΣY) ÷ [√(NΣX² − (ΣX)²) × √(NΣY² − (ΣY)²)]" },
  { kind: "formula", term: "Spearman", text: "rₛ = 1 − 6ΣD² ÷ (n³ − n)" },
  { kind: "formula", term: "Spearman with repeated ranks", text: "Add (m³ − m) ÷ 12 to ΣD² for each group of m equal values." },
  { kind: "formula", term: "Step deviation", text: "U = (X − A) ÷ h, V = (Y − B) ÷ k, and r(U,V) = r(X,Y)" },
  { kind: "fact", term: "Range of r", text: "−1 ≤ r ≤ +1. Outside this range = calculation mistake." },
  { kind: "fact", term: "Unit of r", text: "None. r is a pure number." },
  { kind: "fact", term: "Change of origin and scale", text: "Does not change r." },
  { kind: "fact", term: "r = 0", text: "No linear relation; a non-linear relation may still exist (e.g. Y = X²)." },
  { kind: "fact", term: "Spearman vs Pearson", text: "Spearman isn't affected by extreme values, but for precise data it is less accurate; usually rₛ ≤ r." },
  { kind: "diagram", term: "Five scatter patterns", text: "Positive, negative, no correlation, perfect positive, perfect negative (Figs. 6.1–6.5); plus non-linear (6.6–6.7)." },
];
