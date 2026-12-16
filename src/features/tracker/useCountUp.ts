import { useEffect, useState } from 'react';
import { useReducedMotion } from '../../ui/useReducedMotion';

const DURATION_MS = 900;

/** Climbs from 0 to `target`. With reduced motion it is `target` straight away. */
export function useCountUp(target: number): number {
  const reduced = useReducedMotion();
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (reduced) return;
    const start = Date.now();
    let frame = requestAnimationFrame(function step() {
      const t = Math.min((Date.now() - start) / DURATION_MS, 1);
      setValue(Math.round(target * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [target, reduced]);
  return reduced ? target : value;
}
