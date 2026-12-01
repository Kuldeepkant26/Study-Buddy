import type { ThemeId } from "@/store/useStore";

export const THEMES: { id: ThemeId; label: string; swatches: string[]; themeColor: string }[] = [
  { id: "notebook", label: "Notebook", swatches: ["#FBFAFF", "#D24E85", "#DDE6F7", "#FFEF9E"], themeColor: "#FBFAFF" },
  { id: "pastel", label: "Pastel", swatches: ["#FDF6F0", "#8B6CF0", "#FFD9C2", "#D6F5E3"], themeColor: "#FDF6F0" },
  { id: "night", label: "Night", swatches: ["#16152A", "#FF8CBA", "#2D2750", "#72D9A3"], themeColor: "#16152A" },
  { id: "minimal", label: "Minimal", swatches: ["#F6F7F9", "#2563EB", "#E3E6EB", "#15181E"], themeColor: "#F6F7F9" },
];
