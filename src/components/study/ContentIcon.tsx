import {
  Activity,
  Briefcase,
  Building2,
  ChartColumn,
  ChartLine,
  ChartPie,
  ChartScatter,
  ClipboardCheck,
  ClipboardList,
  Compass,
  Earth,
  Factory,
  Flag,
  Globe,
  GraduationCap,
  Handshake,
  HardHat,
  Landmark,
  Laptop,
  Layers,
  Leaf,
  Map,
  ScrollText,
  Sheet,
  Sigma,
  Store,
  Target,
  TrendingUp,
  Wallet,
  Wheat,
  type LucideIcon,
} from "lucide-react";
import type { IconName } from "@/content/types";
import { IconTile } from "@/components/ui";
import type { ComponentProps } from "react";

/** Icon names used in src/content/** → Lucide components. Add a line here when content uses a new name. */
const ICONS: Record<IconName, LucideIcon> = {
  activity: Activity,
  briefcase: Briefcase,
  building: Building2,
  "chart-column": ChartColumn,
  "chart-line": ChartLine,
  "chart-pie": ChartPie,
  "chart-scatter": ChartScatter,
  "clipboard-check": ClipboardCheck,
  "clipboard-list": ClipboardList,
  compass: Compass,
  earth: Earth,
  factory: Factory,
  flag: Flag,
  globe: Globe,
  "graduation-cap": GraduationCap,
  handshake: Handshake,
  "hard-hat": HardHat,
  landmark: Landmark,
  laptop: Laptop,
  layers: Layers,
  leaf: Leaf,
  map: Map,
  scroll: ScrollText,
  table: Sheet,
  sigma: Sigma,
  store: Store,
  target: Target,
  "trending-up": TrendingUp,
  wallet: Wallet,
  wheat: Wheat,
};

export const contentIcon = (name: IconName): LucideIcon => ICONS[name] ?? Layers;

/** A subject's or chapter's icon on a tinted tile. */
export function ContentTile({ name, ...props }: { name: IconName } & Omit<ComponentProps<typeof IconTile>, "icon" | "children">) {
  return <IconTile icon={contentIcon(name)} {...props} />;
}
