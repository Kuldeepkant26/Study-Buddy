import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, m } from "motion/react";
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui";

const STEP_MS = 3200;

/**
 * Frame for a step-by-step animated figure. The figure is redrawn for each step
 * (children(step)) and animates between steps; the caption explains what changed.
 * Learner-paced: Play runs through the steps, Prev/Next/Replay give full control.
 */
export function Explainer({
  title,
  captions,
  children,
  className,
}: {
  title: string;
  captions: ReactNode[];
  children: (step: number) => ReactNode;
  className?: string;
}) {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const last = captions.length - 1;

  useEffect(() => {
    if (!playing) return;
    if (step >= last) {
      setPlaying(false);
      return;
    }
    const t = window.setTimeout(() => setStep((s) => Math.min(s + 1, last)), STEP_MS);
    return () => window.clearTimeout(t);
  }, [playing, step, last]);

  const go = (s: number) => {
    setPlaying(false);
    setStep(Math.max(0, Math.min(last, s)));
  };

  return (
    <figure className={cn("overflow-hidden rounded-xl border border-border bg-card", className)}>
      <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
        <p className="text-sm font-semibold tracking-tight">{title}</p>
        <span className="text-xs text-muted-foreground tabular-nums">
          Step {step + 1} of {captions.length}
        </span>
      </div>
      <div className="bg-muted/30 px-2 py-4 sm:px-4">{children(step)}</div>
      <figcaption className="min-h-[4.5rem] border-t border-border px-4 py-3 text-sm leading-relaxed" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <m.div key={step} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.22 }} className="rich">
            {captions[step]}
          </m.div>
        </AnimatePresence>
      </figcaption>
      <div className="flex items-center gap-2 border-t border-border bg-muted/40 px-3 py-2">
        <Button variant="ghost" size="icon-sm" onClick={() => go(0)} aria-label="Replay from the start" title="Replay">
          <RotateCcw />
        </Button>
        <Button variant="ghost" size="icon-sm" onClick={() => go(step - 1)} disabled={step === 0} aria-label="Previous step">
          <ChevronLeft />
        </Button>
        <Button
          size="sm"
          onClick={() => {
            if (step >= last) setStep(0);
            setPlaying(!playing);
          }}
          className="min-w-24"
        >
          {playing ? <Pause /> : <Play />}
          {playing ? "Pause" : step >= last ? "Play again" : "Play"}
        </Button>
        <Button variant="ghost" size="icon-sm" onClick={() => go(step + 1)} disabled={step === last} aria-label="Next step">
          <ChevronRight />
        </Button>
        <div className="ml-auto hidden items-center gap-1.5 sm:flex" aria-hidden="true">
          {captions.map((_, i) => (
            <button
              key={i}
              type="button"
              tabIndex={-1}
              onClick={() => go(i)}
              className={cn("h-1.5 rounded-full transition-all duration-300", i === step ? "w-5 bg-primary" : i < step ? "w-1.5 bg-primary/50" : "w-1.5 bg-foreground/15")}
            />
          ))}
        </div>
      </div>
    </figure>
  );
}
