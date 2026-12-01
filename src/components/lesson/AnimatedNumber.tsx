import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { fmt } from "@/lib/stats";

const DURATION = 700;
const easeOut = (t: number) => 1 - (1 - t) ** 4;

/** A number that counts smoothly to its new value (a tiny tween, so no animation engine is needed). */
export function AnimatedNumber({ value, dp = 2, className, signed = false }: { value: number; dp?: number; className?: string; signed?: boolean }) {
  const [shown, setShown] = useState(value);
  const current = useRef(value);
  const reduce = useReducedMotion();
  useEffect(() => {
    const from = current.current;
    if (reduce || from === value) {
      current.current = value;
      setShown(value);
      return;
    }
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / DURATION);
      const v = from + (value - from) * easeOut(t);
      current.current = v;
      setShown(v);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, reduce]);
  const text = fmt(shown, dp);
  return <span className={className}>{signed && shown > 0.0049 ? `+${text}` : text}</span>;
}
