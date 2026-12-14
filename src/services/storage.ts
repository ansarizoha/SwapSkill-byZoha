import { APP_CONFIG } from '../config';
import { createSeedState } from '../data/seedData';
import type { SkillSwapState } from '../types/skillSwap';

export function loadState(): SkillSwapState {
  try {
    const raw = localStorage.getItem(APP_CONFIG.storageKey);
    if (!raw) {
      const seed = createSeedState();
      saveState(seed);
      return seed;
    }
    const parsed = JSON.parse(raw) as SkillSwapState;
    if (
      !parsed ||
      !Array.isArray(parsed.members) ||
      !Array.isArray(parsed.offers) ||
      !Array.isArray(parsed.bookings) ||
      !Array.isArray(parsed.ledger) ||
      !parsed.activeMemberId
    ) {
      const seed = createSeedState();
      saveState(seed);
      return seed;
    }
    return parsed;
  } catch {
    const seed = createSeedState();
    saveState(seed);
    return seed;
  }
}

export function saveState(state: SkillSwapState): void {
  try {
    localStorage.setItem(APP_CONFIG.storageKey, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

export function resetState(): SkillSwapState {
  const seed = createSeedState();
  saveState(seed);
  return seed;
}
