import type { Formula } from "@/content/types";

const formulas: Formula[] = [
  // Organisation of data
  { ch: 4, name: "Class mark (mid-point)", formula: "Class mark = (Lower limit + Upper limit) ÷ 2" },
  { ch: 4, name: "Class width", formula: "Class width = Upper limit − Lower limit" },
  { ch: 4, name: "Inclusive → exclusive", formula: "Adjustment = (Lower limit of next class − Upper limit of this class) ÷ 2", note: "Subtract it from every lower limit and add it to every upper limit." },

  // Arithmetic mean
  { ch: 7, name: "Individual series", formula: "X̄ = ΣX ÷ N" },
  { ch: 7, name: "Discrete series", formula: "X̄ = ΣfX ÷ Σf" },
  { ch: 7, name: "Continuous series (direct)", formula: "X̄ = Σfm ÷ Σf", note: "m = mid-point of each class." },
  { ch: 7, name: "Assumed mean (short-cut)", formula: "X̄ = A + Σfd ÷ Σf\nd = m − A" },
  { ch: 7, name: "Step deviation", formula: "X̄ = A + (Σfd′ ÷ Σf) × c\nd′ = (m − A) ÷ c", note: "c = common factor, usually the class width." },
  { ch: 7, name: "Weighted mean", formula: "X̄w = ΣWX ÷ ΣW" },
  { ch: 7, name: "Combined mean", formula: "X̄₁₂ = (N₁X̄₁ + N₂X̄₂) ÷ (N₁ + N₂)" },

  // Median and mode
  { ch: 8, name: "Median (individual)", formula: "Median = size of (N + 1) ÷ 2 th item", note: "Arrange the data in order first. If N is even, average the two middle items." },
  { ch: 8, name: "Median (continuous)", formula: "Median = L + ((N/2 − cf) ÷ f) × h", note: "L = lower limit of median class, cf = cumulative frequency of the class before, f = frequency of median class, h = class width." },
  { ch: 8, name: "Quartiles (continuous)", formula: "Q₁ = L + ((N/4 − cf) ÷ f) × h\nQ₃ = L + ((3N/4 − cf) ÷ f) × h" },
  { ch: 8, name: "Mode (continuous)", formula: "Mode = L + (D₁ ÷ (D₁ + D₂)) × h\nD₁ = f₁ − f₀,  D₂ = f₁ − f₂", note: "f₁ = frequency of modal class, f₀ = class before, f₂ = class after." },
  { ch: 8, name: "Empirical relation", formula: "Mode = 3 Median − 2 Mean" },

  // Diagrams
  { ch: 9, name: "Pie diagram angle", formula: "Angle = (Component ÷ Total) × 360°" },
  { ch: 9, name: "Percentage (for % bar diagram)", formula: "Percentage = (Component ÷ Total) × 100" },

  // Correlation
  { ch: 10, name: "Karl Pearson (deviations from mean)", formula: "r = Σxy ÷ √(Σx² × Σy²)\nx = X − X̄,  y = Y − Ȳ" },
  { ch: 10, name: "Spearman's rank correlation", formula: "rₛ = 1 − 6ΣD² ÷ (n(n² − 1))", note: "D = difference between the two ranks. Check: ΣD = 0." },

  // Index numbers
  { ch: 11, name: "Simple aggregative", formula: "P₀₁ = (Σp₁ ÷ Σp₀) × 100" },
  { ch: 11, name: "Price relative", formula: "R = (p₁ ÷ p₀) × 100" },
  { ch: 11, name: "Simple average of price relatives", formula: "P₀₁ = ΣR ÷ n" },
  { ch: 11, name: "Laspeyres (base year quantities)", formula: "P₀₁ = (Σp₁q₀ ÷ Σp₀q₀) × 100" },
  { ch: 11, name: "Paasche (current year quantities)", formula: "P₀₁ = (Σp₁q₁ ÷ Σp₀q₁) × 100" },
  { ch: 11, name: "Weighted average of relatives (CPI)", formula: "CPI = ΣWR ÷ ΣW" },
  { ch: 11, name: "Purchasing power of money", formula: "Purchasing power of ₹1 = 100 ÷ CPI" },
];

export default formulas;
