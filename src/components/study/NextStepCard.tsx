import { ArrowRight, Sparkles } from "lucide-react";
import type { Suggestion } from "@/lib/progress";
import { cn } from "@/lib/cn";
import { ButtonLink, cardClass } from "@/components/ui";

/** The highlighted "what to do next" recommendation. */
export function NextStepCard({ tip, label = "Recommended for you", className }: { tip: Suggestion; label?: string; className?: string }) {
  return (
    <section className={cn(cardClass, "relative overflow-hidden p-6", className)}>
      <div className="pointer-events-none absolute inset-0 bg-linear-to-br from-primary/[0.09] via-primary/[0.03] to-transparent" aria-hidden="true" />
      <div className="pointer-events-none absolute -top-20 -right-16 size-56 rounded-full bg-primary/10 blur-3xl" aria-hidden="true" />
      <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-primary uppercase">
            <Sparkles className="size-3.5" aria-hidden="true" />
            {label}
          </p>
          <h2 className="text-xl font-semibold tracking-tight">{tip.title}</h2>
          <p className="max-w-lg text-sm text-muted-foreground">{tip.sub}</p>
        </div>
        <ButtonLink to={tip.to} size="lg" className="w-full sm:w-auto">
          {tip.cta}
          <ArrowRight />
        </ButtonLink>
      </div>
    </section>
  );
}
