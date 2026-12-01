import { useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, RotateCw, Shuffle } from "lucide-react";
import type { Card } from "@/content/types";
import { shuffle } from "@/lib/util";
import { cn } from "@/lib/cn";
import { Button, Progress } from "@/components/ui";

export function Flashcards({ cards, onDone }: { cards: Card[]; onDone: () => void }) {
  const [deck, setDeck] = useState(cards);
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const go = (n: number) => {
    setFlipped(false);
    setI((n + deck.length) % deck.length);
  };
  const [front, back] = deck[i];
  const last = i === deck.length - 1;

  return (
    <section className="space-y-5">
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="text-muted-foreground tabular-nums">
          Card <span className="font-medium text-foreground">{i + 1}</span> of {deck.length}
        </span>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setDeck(shuffle(deck));
            setI(0);
            setFlipped(false);
          }}
        >
          <Shuffle /> Shuffle
        </Button>
      </div>
      <Progress value={((i + 1) / deck.length) * 100} label="Cards seen" />

      <button
        type="button"
        onClick={() => setFlipped(!flipped)}
        className="group block w-full perspective-[1400px] focus-visible:outline-offset-4"
        aria-label={flipped ? `Answer: ${back}` : `Card: ${front}. Tap to flip.`}
      >
        <span className={cn("relative block h-72 w-full transition-transform duration-500 ease-out transform-3d", flipped && "rotate-y-180")}>
          <span className="absolute inset-0 flex flex-col items-center justify-center gap-4 rounded-2xl border border-border bg-card p-8 text-center shadow-sm backface-hidden">
            <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Term</span>
            <span className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">{front}</span>
            <span className="absolute bottom-5 inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors group-hover:text-foreground">
              <RotateCw className="size-3.5" aria-hidden="true" /> Tap to reveal
            </span>
          </span>
          <span className="absolute inset-0 flex rotate-y-180 flex-col items-center justify-center gap-4 overflow-y-auto rounded-2xl border border-primary/30 bg-card p-8 text-center shadow-sm backface-hidden">
            <span className="text-xs font-medium tracking-wide text-primary uppercase">{front}</span>
            <span className="text-lg leading-relaxed text-pretty">{back}</span>
          </span>
        </span>
      </button>

      <div className="flex items-center justify-between gap-3">
        <Button variant="outline" onClick={() => go(i - 1)} aria-label="Previous card">
          <ChevronLeft /> Prev
        </Button>
        {last ? (
          <Button onClick={onDone}>
            Start practice <ArrowRight />
          </Button>
        ) : (
          <Button variant="outline" onClick={() => go(i + 1)} aria-label="Next card">
            Next <ChevronRight />
          </Button>
        )}
      </div>
    </section>
  );
}
