import { describe, expect, it } from 'vitest';
import { dissolveAlpha } from './math';

const NOISE_SAMPLES = [0, 0.001, 0.25, 0.5, 0.75, 0.999, 1];
const FEATHERS = [0.1, 0.12, 0.15];

describe('dissolveAlpha', () => {
  for (const feather of FEATHERS) {
    it(`guarantees exact solid/cleared endpoints for feather=${feather}`, () => {
      for (const n of NOISE_SAMPLES) {
        expect(dissolveAlpha(n, 0, feather)).toBe(1);
        expect(dissolveAlpha(n, 1, feather)).toBe(0);
      }
    });

    it(`is monotonically non-increasing across progress for feather=${feather}`, () => {
      for (const n of NOISE_SAMPLES) {
        let prev = dissolveAlpha(n, 0, feather);
        for (let i = 1; i <= 10; i++) {
          const current = dissolveAlpha(n, i / 10, feather);
          expect(current).toBeLessThanOrEqual(prev);
          prev = current;
        }
      }
    });
  }
});
