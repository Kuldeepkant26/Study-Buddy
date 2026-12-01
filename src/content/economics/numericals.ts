// Numericals for Economics (Statistics). Answers and working computed by a script, so they are checked.
// Safe to edit by hand: keep `a` equal to the final answer in `steps`.
import type { Num } from "@/content/types";

export const NUM: Record<number, Num[]> = {
  "4": [
    {
      "q": "Find the class mark of the class 20–30.",
      "a": 25.0,
      "steps": [
        "Class mark = (Lower limit + Upper limit) ÷ 2",
        "= (20 + 30) ÷ 2 = 50 ÷ 2 = <b>25</b>"
      ],
      "tol": 0
    },
    {
      "q": "The class mark of a class is 35 and the class width is 10. Find the upper class limit.",
      "a": 40.0,
      "steps": [
        "Upper limit = Class mark + (Class width ÷ 2)",
        "= 35 + (10 ÷ 2) = 35 + 5 = <b>40</b>",
        "(Lower limit = 35 − 5 = 30, so the class is 30–40.)"
      ],
      "tol": 0
    },
    {
      "q": "Classes in inclusive form are 10–19, 20–29, 30–39. Convert 20–29 into exclusive form. What is its new upper limit?",
      "a": 29.5,
      "steps": [
        "Adjustment = (Lower limit of next class − Upper limit of this class) ÷ 2 = (30 − 29) ÷ 2 = 0.5",
        "Subtract 0.5 from every lower limit and add 0.5 to every upper limit.",
        "20–29 becomes 19.5–29.5, so the new upper limit is <b>29.5</b>"
      ],
      "tol": 0
    },
    {
      "q": "Marks of 12 students: 5, 12, 18, 20, 25, 11, 14, 30, 19, 10, 22, 15. How many students fall in the class 10–20 (exclusive method)?",
      "a": 7.0,
      "steps": [
        "Exclusive method: 10–20 includes 10 but NOT 20 (20 goes to 20–30).",
        "Values from 10 up to 19: 10, 11, 12, 14, 15, 18, 19",
        "Count = <b>7</b>"
      ],
      "tol": 0
    },
    {
      "q": "Find the 'less than 30' cumulative frequency.",
      "a": 25.0,
      "steps": [
        "'Less than 30' = all frequencies of classes below 30",
        "= 5 + 8 + 12 = <b>25</b>"
      ],
      "data": [
        [
          "Class",
          "Frequency"
        ],
        [
          "0–10",
          "5"
        ],
        [
          "10–20",
          "8"
        ],
        [
          "20–30",
          "12"
        ],
        [
          "30–40",
          "5"
        ]
      ],
      "tol": 0
    }
  ],
  "7": [
    {
      "q": "Find the arithmetic mean of: 12, 15, 18, 20, 25, 30.",
      "a": 20.0,
      "steps": [
        "Mean (X̄) = ΣX ÷ N",
        "ΣX = 12 + 15 + 18 + 20 + 25 + 30 = 120",
        "N = 6",
        "X̄ = 120 ÷ 6 = <b>20</b>"
      ]
    },
    {
      "q": "Find the mean of this discrete series.",
      "a": 26.5,
      "steps": [
        "Discrete series: X̄ = ΣfX ÷ Σf",
        "fX = 3×10=30, 5×20=100, 8×30=240, 4×40=160",
        "ΣfX = 530, Σf = 20",
        "X̄ = 530 ÷ 20 = <b>26.5</b>"
      ],
      "data": [
        [
          "X",
          "10",
          "20",
          "30",
          "40"
        ],
        [
          "f",
          "3",
          "5",
          "8",
          "4"
        ]
      ]
    },
    {
      "q": "Find the mean using the direct method.",
      "a": 25.0,
      "steps": [
        "Continuous series: take mid-points m = (lower + upper) ÷ 2",
        "m = 5, 15, 25, 35, 45",
        "fm = 25, 150, 500, 350, 225",
        "Σfm = 1250, Σf = 50",
        "X̄ = Σfm ÷ Σf = 1250 ÷ 50 = <b>25</b>"
      ],
      "data": [
        [
          "Class",
          "f"
        ],
        [
          "0–10",
          "5"
        ],
        [
          "10–20",
          "10"
        ],
        [
          "20–30",
          "20"
        ],
        [
          "30–40",
          "10"
        ],
        [
          "40–50",
          "5"
        ]
      ]
    },
    {
      "q": "Find the mean using the step-deviation method (take A = 50).",
      "a": 49.33,
      "steps": [
        "Mid-points m = 10, 30, 50, 70, 90",
        "d′ = (m − A) ÷ c with A = 50, c = 20: -2, -1, 0, 1, 2",
        "fd′ = -8, -6, 0, 7, 6 → Σfd′ = -1",
        "X̄ = A + (Σfd′ ÷ Σf) × c = 50 + (-1 ÷ 30) × 20",
        "= 50 − 0.67 = <b>49.33</b>"
      ],
      "data": [
        [
          "Class",
          "f"
        ],
        [
          "0–20",
          "4"
        ],
        [
          "20–40",
          "6"
        ],
        [
          "40–60",
          "10"
        ],
        [
          "60–80",
          "7"
        ],
        [
          "80–100",
          "3"
        ]
      ]
    },
    {
      "q": "A student scored 70 (weight 2), 80 (weight 3) and 60 (weight 5). Find the weighted mean.",
      "a": 68.0,
      "steps": [
        "Weighted mean = ΣWX ÷ ΣW",
        "WX = 2×70=140, 3×80=240, 5×60=300",
        "ΣWX = 680, ΣW = 10",
        "Weighted mean = 680 ÷ 10 = <b>68</b>"
      ]
    },
    {
      "q": "Group A has 20 students with mean marks 60. Group B has 30 students with mean marks 50. Find the combined mean.",
      "a": 54.0,
      "steps": [
        "Combined mean = (N₁X̄₁ + N₂X̄₂) ÷ (N₁ + N₂)",
        "= (20×60 + 30×50) ÷ (20 + 30)",
        "= (1200 + 1500) ÷ 50 = 2700 ÷ 50 = <b>54</b>"
      ]
    },
    {
      "q": "The mean of 5 numbers is 18. Four of them are 10, 15, 20 and 25. Find the fifth number.",
      "a": 20.0,
      "steps": [
        "Total of all 5 = Mean × N = 18 × 5 = 90",
        "Total of four = 10 + 15 + 20 + 25 = 70",
        "Fifth number = 90 − 70 = <b>20</b>"
      ],
      "tol": 0
    },
    {
      "q": "The mean of 10 observations is 40. Later it was found that 45 was wrongly read as 54. Find the correct mean.",
      "a": 39.1,
      "steps": [
        "Wrong total = 40 × 10 = 400",
        "Correct total = 400 − 54 + 45 = 391",
        "Correct mean = 391 ÷ 10 = <b>39.1</b>"
      ]
    }
  ],
  "8": [
    {
      "q": "Find the median of: 7, 3, 9, 5, 11.",
      "a": 7.0,
      "steps": [
        "Arrange in order: 3, 5, 7, 9, 11",
        "N = 5 (odd). Median = size of (N + 1) ÷ 2 th item = 3rd item",
        "Median = <b>7</b>"
      ],
      "tol": 0
    },
    {
      "q": "Find the median of: 15, 9, 21, 12, 18, 6.",
      "a": 13.5,
      "steps": [
        "Arrange in order: 6, 9, 12, 15, 18, 21",
        "N = 6 (even). Median = average of the 3rd and 4th items",
        "Median = (12 + 15) ÷ 2 = <b>13.5</b>"
      ]
    },
    {
      "q": "Find the median of this frequency distribution.",
      "a": 25.83,
      "steps": [
        "Cumulative frequencies: 5, 13, 25, 35, 40",
        "N = 40, N ÷ 2 = 20 → median class is 20–30 (first cf ≥ 20)",
        "Median = L + ((N/2 − cf) ÷ f) × h",
        "L = 20, cf = 13, f = 12, h = 10",
        "= 20 + ((20 − 13) ÷ 12) × 10 = 20 + 5.83 = <b>25.83</b>"
      ],
      "data": [
        [
          "Class",
          "f"
        ],
        [
          "0–10",
          "5"
        ],
        [
          "10–20",
          "8"
        ],
        [
          "20–30",
          "12"
        ],
        [
          "30–40",
          "10"
        ],
        [
          "40–50",
          "5"
        ]
      ]
    },
    {
      "q": "Find the lower quartile (Q₁) of this distribution.",
      "a": 16.25,
      "steps": [
        "N = 40, N ÷ 4 = 10 → Q₁ class is 10–20 (cf just ≥ 10)",
        "Q₁ = L + ((N/4 − cf) ÷ f) × h",
        "L = 10, cf = 5, f = 8, h = 10",
        "= 10 + ((10 − 5) ÷ 8) × 10 = <b>16.25</b>"
      ],
      "data": [
        [
          "Class",
          "f"
        ],
        [
          "0–10",
          "5"
        ],
        [
          "10–20",
          "8"
        ],
        [
          "20–30",
          "12"
        ],
        [
          "30–40",
          "10"
        ],
        [
          "40–50",
          "5"
        ]
      ]
    },
    {
      "q": "Find the mode of this discrete series.",
      "a": 4.0,
      "steps": [
        "Mode = the value with the highest frequency",
        "Highest frequency is 7, for X = 4",
        "Mode = <b>4</b>"
      ],
      "data": [
        [
          "X",
          "2",
          "4",
          "6",
          "8"
        ],
        [
          "f",
          "3",
          "7",
          "5",
          "2"
        ]
      ],
      "tol": 0
    },
    {
      "q": "Find the mode of this frequency distribution.",
      "a": 25.56,
      "steps": [
        "Modal class = class with highest frequency = 20–30 (f₁ = 12)",
        "D₁ = f₁ − f₀ = 12 − 7 = 5;  D₂ = f₁ − f₂ = 12 − 8 = 4",
        "Mode = L + (D₁ ÷ (D₁ + D₂)) × h",
        "= 20 + (5 ÷ 9) × 10 = 20 + 5.56 = <b>25.56</b>"
      ],
      "data": [
        [
          "Class",
          "f"
        ],
        [
          "0–10",
          "4"
        ],
        [
          "10–20",
          "7"
        ],
        [
          "20–30",
          "12"
        ],
        [
          "30–40",
          "8"
        ],
        [
          "40–50",
          "3"
        ]
      ]
    },
    {
      "q": "In a distribution, mean = 30 and median = 28. Find the mode using the empirical relation.",
      "a": 24.0,
      "steps": [
        "Mode = 3 Median − 2 Mean",
        "= 3 × 28 − 2 × 30 = 84 − 60 = <b>24</b>"
      ],
      "tol": 0
    }
  ],
  "9": [
    {
      "q": "A family spends ₹4,000 on food out of a total expenditure of ₹10,000. Find the angle for food in a pie diagram.",
      "a": 144.0,
      "steps": [
        "Angle = (Value ÷ Total) × 360°",
        "= (4000 ÷ 10000) × 360° = 0.4 × 360° = <b>144°</b>"
      ],
      "unit": "°",
      "tol": 0.5
    },
    {
      "q": "Rent is ₹1,500 out of a total budget of ₹12,000. Find its angle in a pie diagram.",
      "a": 45.0,
      "steps": [
        "Angle = (1500 ÷ 12000) × 360°",
        "= 0.125 × 360° = <b>45°</b>"
      ],
      "unit": "°",
      "tol": 0.5
    },
    {
      "q": "In a pie diagram, a sector has an angle of 90°. The total is ₹8,000. Find the value of that sector.",
      "a": 2000.0,
      "steps": [
        "Value = (Angle ÷ 360°) × Total",
        "= (90 ÷ 360) × 8000 = ¼ × 8000 = <b>₹2,000</b>"
      ],
      "unit": "₹"
    },
    {
      "q": "Out of 120 students, 30 come by bus. In a percentage bar diagram, what percentage should the 'bus' part show?",
      "a": 25.0,
      "steps": [
        "Percentage = (Part ÷ Total) × 100",
        "= (30 ÷ 120) × 100 = <b>25%</b>"
      ],
      "unit": "%"
    }
  ],
  "10": [
    {
      "q": "Two judges ranked 5 students. Find Spearman's rank correlation.",
      "a": 0.8,
      "steps": [
        "D = R₁ − R₂: -1, 1, -1, 1, 0",
        "D² = 1, 1, 1, 1, 0 → ΣD² = 4",
        "rₛ = 1 − (6ΣD²) ÷ (n(n² − 1))",
        "= 1 − (6 × 4) ÷ (5 × 24) = 1 − 24 ÷ 120",
        "= 1 − 0.2 = <b>0.8</b>"
      ],
      "data": [
        [
          "Judge A",
          "1",
          "2",
          "3",
          "4",
          "5"
        ],
        [
          "Judge B",
          "2",
          "1",
          "4",
          "3",
          "5"
        ]
      ]
    },
    {
      "q": "Find the rank correlation coefficient between X and Y ranks.",
      "a": 0.54,
      "steps": [
        "D = R₁ − R₂: -2, 0, 2, -2, 0, 2",
        "D² = 4, 0, 4, 4, 0, 4 → ΣD² = 16",
        "rₛ = 1 − (6ΣD²) ÷ (n(n² − 1))",
        "= 1 − (6 × 16) ÷ (6 × 35) = 1 − 96 ÷ 210",
        "= 1 − 0.46 = <b>0.54</b>"
      ],
      "data": [
        [
          "Rank in X",
          "1",
          "2",
          "3",
          "4",
          "5",
          "6"
        ],
        [
          "Rank in Y",
          "3",
          "2",
          "1",
          "6",
          "5",
          "4"
        ]
      ]
    },
    {
      "q": "For 10 pairs of ranks, ΣD² = 33. Find Spearman's rank correlation coefficient.",
      "a": 0.8,
      "steps": [
        "rₛ = 1 − (6ΣD²) ÷ (n(n² − 1))",
        "= 1 − (6 × 33) ÷ (10 × 99) = 1 − 198 ÷ 990",
        "= 1 − 0.2 = <b>0.8</b>"
      ]
    },
    {
      "q": "Deviations from the means give Σxy = 120, Σx² = 160, Σy² = 100. Find Karl Pearson's coefficient of correlation.",
      "a": 0.95,
      "steps": [
        "r = Σxy ÷ √(Σx² × Σy²)",
        "= 120 ÷ √(160 × 100) = 120 ÷ √16000",
        "= 120 ÷ 126.49 = <b>0.95</b>"
      ]
    },
    {
      "q": "Find Karl Pearson's coefficient of correlation.",
      "a": 0.89,
      "steps": [
        "X̄ = 30 ÷ 5 = 6,  Ȳ = 30 ÷ 5 = 6",
        "x = X − X̄: -4, -2, 0, 2, 4;  y = Y − Ȳ: -3, -1, -2, 3, 3",
        "xy: 12, 2, 0, 6, 12 → Σxy = 32",
        "Σx² = 40,  Σy² = 32",
        "r = Σxy ÷ √(Σx² × Σy²) = 32 ÷ √(40 × 32) = 32 ÷ 35.78 = <b>0.89</b>"
      ],
      "data": [
        [
          "X",
          "2",
          "4",
          "6",
          "8",
          "10"
        ],
        [
          "Y",
          "3",
          "5",
          "4",
          "9",
          "9"
        ]
      ]
    }
  ],
  "11": [
    {
      "q": "Find the price index by the simple aggregative method (base year = 100).",
      "a": 125.0,
      "steps": [
        "P₀₁ = (Σp₁ ÷ Σp₀) × 100",
        "Σp₁ = 15 + 25 + 35 = 75;  Σp₀ = 10 + 20 + 30 = 60",
        "P₀₁ = (75 ÷ 60) × 100 = <b>125</b>"
      ],
      "data": [
        [
          "Item",
          "A",
          "B",
          "C"
        ],
        [
          "Base price p₀ (₹)",
          "10",
          "20",
          "30"
        ],
        [
          "Current price p₁ (₹)",
          "15",
          "25",
          "35"
        ]
      ]
    },
    {
      "q": "The price of a commodity rose from ₹40 in the base year to ₹46 in the current year. Find its price relative.",
      "a": 115.0,
      "steps": [
        "Price relative = (p₁ ÷ p₀) × 100",
        "= (46 ÷ 40) × 100 = <b>115</b>"
      ]
    },
    {
      "q": "Find Laspeyres' price index.",
      "a": 122.67,
      "steps": [
        "Laspeyres: P₀₁ = (Σp₁q₀ ÷ Σp₀q₀) × 100 (base year quantities)",
        "p₁q₀ = 60, 100, 24 → Σp₁q₀ = 184",
        "p₀q₀ = 50, 80, 20 → Σp₀q₀ = 150",
        "P₀₁ = (184 ÷ 150) × 100 = <b>122.67</b>"
      ],
      "data": [
        [
          "Item",
          "p₀",
          "q₀",
          "p₁",
          "q₁"
        ],
        [
          "A",
          "10",
          "5",
          "12",
          "6"
        ],
        [
          "B",
          "8",
          "10",
          "10",
          "8"
        ],
        [
          "C",
          "5",
          "4",
          "6",
          "5"
        ]
      ]
    },
    {
      "q": "Using the same data, find Paasche's price index.",
      "a": 122.15,
      "steps": [
        "Paasche: P₀₁ = (Σp₁q₁ ÷ Σp₀q₁) × 100 (current year quantities)",
        "p₁q₁ = 72, 80, 30 → Σp₁q₁ = 182",
        "p₀q₁ = 60, 64, 25 → Σp₀q₁ = 149",
        "P₀₁ = (182 ÷ 149) × 100 = <b>122.15</b>"
      ],
      "data": [
        [
          "Item",
          "p₀",
          "q₀",
          "p₁",
          "q₁"
        ],
        [
          "A",
          "10",
          "5",
          "12",
          "6"
        ],
        [
          "B",
          "8",
          "10",
          "10",
          "8"
        ],
        [
          "C",
          "5",
          "4",
          "6",
          "5"
        ]
      ]
    },
    {
      "q": "Find the index by the simple average of price relatives method.",
      "a": 120.0,
      "steps": [
        "Price relative = (p₁ ÷ p₀) × 100 for each item",
        "Relatives: 120, 110, 130",
        "Index = Σ(relatives) ÷ n = 360 ÷ 3 = <b>120</b>"
      ],
      "data": [
        [
          "Item",
          "A",
          "B",
          "C"
        ],
        [
          "p₀ (₹)",
          "10",
          "20",
          "30"
        ],
        [
          "p₁ (₹)",
          "12",
          "22",
          "39"
        ]
      ]
    },
    {
      "q": "Find the consumer price index (weighted average of price relatives).",
      "a": 139.0,
      "steps": [
        "CPI = ΣWR ÷ ΣW",
        "WR = 50×140=7000, 20×120=2400, 30×150=4500",
        "ΣWR = 13900, ΣW = 100",
        "CPI = <b>139</b>"
      ],
      "data": [
        [
          "Group",
          "Food",
          "Clothing",
          "Rent"
        ],
        [
          "Price relative (R)",
          "140",
          "120",
          "150"
        ],
        [
          "Weight (W)",
          "50",
          "20",
          "30"
        ]
      ]
    },
    {
      "q": "The consumer price index is 125. Find the purchasing power of ₹1 compared with the base year.",
      "a": 0.8,
      "steps": [
        "Purchasing power of money = 1 ÷ CPI (with CPI as a fraction of 100)",
        "= 100 ÷ 125 = <b>₹0.80</b>",
        "So ₹1 now buys only what 80 paise bought in the base year."
      ],
      "unit": "₹"
    }
  ]
};
