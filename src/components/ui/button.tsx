import type { ComponentProps } from "react";
import { Link, type LinkProps } from "react-router-dom";
import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger" | "link";
export type ButtonSize = "sm" | "md" | "lg" | "icon" | "icon-sm";

const base =
  "inline-flex shrink-0 select-none items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-[background-color,border-color,color,box-shadow,transform,opacity] duration-150 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-primary text-primary-foreground shadow-xs hover:bg-primary/90",
  secondary: "bg-foreground/[0.06] text-foreground hover:bg-foreground/10",
  outline: "border border-border bg-card text-foreground shadow-xs hover:border-foreground/20 hover:bg-muted",
  ghost: "text-muted-foreground hover:bg-foreground/[0.06] hover:text-foreground",
  danger: "bg-danger text-white shadow-xs hover:bg-danger/90 dark:text-background",
  link: "h-auto px-0 text-primary underline-offset-4 hover:underline active:scale-100",
};

const sizes: Record<ButtonSize, string> = {
  sm: "h-8 rounded-md px-3 text-[13px]",
  md: "h-9 px-4",
  lg: "h-11 px-5 text-[15px]",
  icon: "size-9",
  "icon-sm": "size-8 rounded-md",
};

interface StyleProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function buttonClass({ variant = "primary", size = "md", className }: StyleProps & { className?: string } = {}) {
  return cn(base, variants[variant], variant !== "link" && sizes[size], className);
}

export function Button({ variant, size, className, type = "button", ...props }: ComponentProps<"button"> & StyleProps) {
  return <button type={type} className={buttonClass({ variant, size, className })} {...props} />;
}

/** A router link that looks like a button. */
export function ButtonLink({ variant, size, className, ...props }: LinkProps & StyleProps) {
  return <Link className={buttonClass({ variant, size, className })} {...props} />;
}
