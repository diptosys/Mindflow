import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '../../ui/useReducedMotion';

const DURATION_MS = 900;

/** Climbs from the last number shown (0 at first) to `target`. With reduced motion it is `target` straight away. */
export function useCountUp(target: number): number {
  const reduced = useReducedMotion();
  const [value, setValue] = useState(0);
  const last = useRef(0);
  useEffect(() => {
    if (reduced) return;
    const start = Date.now();
    const from = last.current;
    let frame = requestAnimationFrame(function step() {
      const t = Math.min((Date.now() - start) / DURATION_MS, 1);
      last.current = Math.round(from + (target - from) * (1 - (1 - t) ** 3));
      setValue(last.current);
      if (t < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [target, reduced]);
  return reduced ? target : value;
}
