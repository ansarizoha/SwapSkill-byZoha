import { APP_CONFIG } from '../config';
import type {
  Booking,
  Duration,
  EngineResult,
  LedgerEntry,
  Level,
  SkillOffer,
  SkillSwapState,
  TimeSlot,
} from '../types/skillSwap';

function generateId(prefix: string): string {
  const rand = Math.random().toString(36).substring(2, 7).toUpperCase();
  return `${prefix}-${Date.now().toString(36).toUpperCase()}-${rand}`;
}

function generateBookingId(existing: Booking[]): string {
  const existingIds = new Set(existing.map((b) => b.id));
  let candidate = '';
  do {
    const code = Math.random().toString(36).substring(2, 6).toUpperCase();
    candidate = `SS-2026-${code}`;
  } while (existingIds.has(candidate));
  return candidate;
}

/**
 * Dynamic Reconciliation Rule:
 * Current Balance = 10 + SUM(LedgerEntry.amount for memberId)
 */
export function getMemberBalance(ledger: LedgerEntry[], memberId: string): number {
  const ledgerSum = ledger
    .filter((entry) => entry.memberId === memberId)
    .reduce((sum, entry) => sum + entry.amount, 0);
  return APP_CONFIG.startingCredits + ledgerSum;
}

export function getOpenFutureSlots(
  offer: SkillOffer,
  now: Date = new Date(),
): TimeSlot[] {
  const nowMs = now.getTime();
  return offer.slots
    .filter((slot) => !slot.isBooked && new Date(slot.startTime).getTime() > nowMs)
    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
}

export function getAverageRating(ratings: number[]): number | null {
  if (ratings.length === 0) return null;
  const total = ratings.reduce((acc, r) => acc + r, 0);
  return Number((total / ratings.length).toFixed(1));
}

export interface BookSessionInput {
  learnerId: string;
  offerId: string;
  slotId: string;
}

export function bookSession(
  state: SkillSwapState,
  input: BookSessionInput,
  now: Date = new Date(),
): EngineResult<{ booking: Booking }> {
  const { learnerId, offerId, slotId } = input;
  const offer = state.offers.find((o) => o.id === offerId);
  if (!offer) {
    return { ok: false, error: 'Skill offer not found.' };
  }

  // 5. Self-Booking Guard
  if (offer.mentorId === learnerId) {
    return { ok: false, error: 'You cannot book your own skill offer.' };
  }

  // 2. Slot Unavailable / Past Guard
  const slot = offer.slots.find((s) => s.id === slotId);
  if (!slot || slot.isBooked || new Date(slot.startTime).getTime() <= now.getTime()) {
    return { ok: false, error: 'This slot is unavailable or has already passed.' };
  }

  const activeLearnerBookings = state.bookings.filter(
    (b) => b.learnerId === learnerId && b.status === 'Booked',
  );

  // 3. Active Booking Limit Guard (max 3)
  if (activeLearnerBookings.length >= APP_CONFIG.maxActiveBookings) {
    return {
      ok: false,
      error: `Booking limit reached. You can hold at most ${APP_CONFIG.maxActiveBookings} active bookings at a time.`,
    };
  }

  // 4. Time Overlap Guard
  const newStart = new Date(slot.startTime).getTime();
  const newEnd = new Date(slot.endTime).getTime();
  const hasOverlap = activeLearnerBookings.some((existing) => {
    const existingStart = new Date(existing.startTime).getTime();
    const existingEnd = new Date(existing.endTime).getTime();
    return newStart < existingEnd && newEnd > existingStart;
  });

  if (hasOverlap) {
    return {
      ok: false,
      error: 'Time conflict: you already have a session overlapping this time.',
    };
  }

  // 1. Insufficient Credits Guard
  const learnerBalance = getMemberBalance(state.ledger, learnerId);
  if (learnerBalance < offer.creditCost) {
    return {
      ok: false,
      error: `Not enough credits. You have ${learnerBalance} credits, but this session costs ${offer.creditCost}.`,
    };
  }

  const bookingId = generateBookingId(state.bookings);
  const nowIso = now.toISOString();

  const newBooking: Booking = {
    id: bookingId,
    offerId: offer.id,
    slotId: slot.id,
    learnerId,
    mentorId: offer.mentorId,
    skillTitle: offer.title,
    startTime: slot.startTime,
    endTime: slot.endTime,
    creditCost: offer.creditCost,
    status: 'Booked',
    createdAt: nowIso,
  };

  const debitEntry: LedgerEntry = {
    id: generateId('led'),
    memberId: learnerId,
    type: 'BOOKING_DEBIT',
    amount: -offer.creditCost,
    date: nowIso,
    bookingId,
    note: `Booked: ${offer.title}`,
  };

  const nextOffers = state.offers.map((o) =>
    o.id !== offer.id
      ? o
      : {
          ...o,
          slots: o.slots.map((s) =>
            s.id === slot.id ? { ...s, isBooked: true } : s,
          ),
        },
  );

  return {
    ok: true,
    booking: newBooking,
    state: {
      ...state,
      offers: nextOffers,
      bookings: [newBooking, ...state.bookings],
      ledger: [debitEntry, ...state.ledger],
    },
  };
}

export interface CancelBookingInput {
  learnerId: string;
  bookingId: string;
}

export function cancelBooking(
  state: SkillSwapState,
  input: CancelBookingInput,
  now: Date = new Date(),
): EngineResult<{ refund: number }> {
  const { learnerId, bookingId } = input;
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking || booking.learnerId !== learnerId) {
    return { ok: false, error: 'Booking not found.' };
  }

  if (booking.status !== 'Booked') {
    return {
      ok: false,
      error: `Cannot cancel a session that is already ${booking.status}.`,
    };
  }

  const hoursUntilStart =
    (new Date(booking.startTime).getTime() - now.getTime()) / (1000 * 60 * 60);

  const refund =
    hoursUntilStart >= 2
      ? booking.creditCost
      : Math.floor(booking.creditCost * 0.5);

  const nowIso = now.toISOString();

  const refundEntry: LedgerEntry = {
    id: generateId('led'),
    memberId: learnerId,
    type: 'CANCELLATION_REFUND',
    amount: refund,
    date: nowIso,
    bookingId: booking.id,
    note:
      hoursUntilStart >= 2
        ? `Full refund (>= 2h notice): ${booking.skillTitle}`
        : `50% late-cancel refund (< 2h notice): ${booking.skillTitle}`,
  };

  const nextBookings = state.bookings.map((b) =>
    b.id === booking.id ? { ...b, status: 'Cancelled' as const } : b,
  );

  const nextOffers = state.offers.map((o) =>
    o.id !== booking.offerId
      ? o
      : {
          ...o,
          slots: o.slots.map((s) =>
            s.id === booking.slotId ? { ...s, isBooked: false } : s,
          ),
        },
  );

  return {
    ok: true,
    refund,
    state: {
      ...state,
      offers: nextOffers,
      bookings: nextBookings,
      ledger: [refundEntry, ...state.ledger],
    },
  };
}

export interface CompleteBookingInput {
  mentorId: string;
  bookingId: string;
}

export function completeBooking(
  state: SkillSwapState,
  input: CompleteBookingInput,
  now: Date = new Date(),
): EngineResult<{ earned: number }> {
  const { mentorId, bookingId } = input;
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking || booking.mentorId !== mentorId) {
    return { ok: false, error: 'Incoming booking not found.' };
  }

  if (booking.status === 'Cancelled') {
    return { ok: false, error: 'Cannot mark a cancelled session as completed.' };
  }

  if (booking.status !== 'Booked') {
    return { ok: false, error: 'This session is already completed.' };
  }

  if (new Date(booking.startTime).getTime() > now.getTime()) {
    return {
      ok: false,
      error: 'Cannot mark session completed before its scheduled start time.',
    };
  }

  const nowIso = now.toISOString();

  const earningEntry: LedgerEntry = {
    id: generateId('led'),
    memberId: mentorId,
    type: 'MENTOR_EARNING',
    amount: booking.creditCost,
    date: nowIso,
    bookingId: booking.id,
    note: `Completed mentoring: ${booking.skillTitle}`,
  };

  const nextBookings = state.bookings.map((b) =>
    b.id === booking.id ? { ...b, status: 'Completed' as const } : b,
  );

  return {
    ok: true,
    earned: booking.creditCost,
    state: {
      ...state,
      bookings: nextBookings,
      ledger: [earningEntry, ...state.ledger],
    },
  };
}

export interface RateBookingInput {
  learnerId: string;
  bookingId: string;
  rating: number;
}

export function rateBooking(
  state: SkillSwapState,
  input: RateBookingInput,
): EngineResult {
  const { learnerId, bookingId, rating } = input;
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking || booking.learnerId !== learnerId) {
    return { ok: false, error: 'Booking not found.' };
  }

  if (booking.status !== 'Completed') {
    return { ok: false, error: 'You can only rate a completed session.' };
  }

  if (booking.rating !== undefined) {
    return { ok: false, error: 'You have already rated this session.' };
  }

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { ok: false, error: 'Rating must be an integer between 1 and 5.' };
  }

  const nextBookings = state.bookings.map((b) =>
    b.id === booking.id ? { ...b, rating } : b,
  );

  const nextOffers = state.offers.map((o) =>
    o.id === booking.offerId
      ? { ...o, ratings: [...o.ratings, rating] }
      : o,
  );

  return {
    ok: true,
    state: {
      ...state,
      bookings: nextBookings,
      offers: nextOffers,
    },
  };
}

export interface CreateOfferInput {
  mentorId: string;
  title: string;
  category: string;
  level: Level;
  duration: Duration;
  creditCost: number;
  slotStartTimes: string[];
}

export function createOffer(
  state: SkillSwapState,
  input: CreateOfferInput,
  now: Date = new Date(),
): EngineResult<{ offer: SkillOffer }> {
  const title = input.title.trim();
  const category = input.category.trim();

  if (!title) {
    return { ok: false, error: 'Offer title cannot be empty.' };
  }

  if (!category) {
    return { ok: false, error: 'Category is required.' };
  }

  if (
    !Number.isInteger(input.creditCost) ||
    input.creditCost < 1 ||
    input.creditCost > 5
  ) {
    return {
      ok: false,
      error: 'Credit cost must be a whole number between 1 and 5.',
    };
  }

  if (input.duration !== 30 && input.duration !== 60) {
    return { ok: false, error: 'Duration must be 30 or 60 minutes.' };
  }

  if (!input.slotStartTimes || input.slotStartTimes.length === 0) {
    return {
      ok: false,
      error: 'Please add at least one valid future time slot.',
    };
  }

  const offerId = generateId('offer');
  const slots: TimeSlot[] = [];

  for (let i = 0; i < input.slotStartTimes.length; i++) {
    const startMs = new Date(input.slotStartTimes[i]).getTime();
    if (Number.isNaN(startMs) || startMs <= now.getTime()) {
      return {
        ok: false,
        error: 'All time slots must be valid future dates and times.',
      };
    }
    slots.push({
      id: `${offerId}-slot-${i + 1}`,
      offerId,
      startTime: new Date(startMs).toISOString(),
      endTime: new Date(startMs + input.duration * 60_000).toISOString(),
      isBooked: false,
    });
  }

  const newOffer: SkillOffer = {
    id: offerId,
    mentorId: input.mentorId,
    title,
    category,
    level: input.level,
    duration: input.duration,
    creditCost: input.creditCost,
    slots,
    ratings: [],
  };

  return {
    ok: true,
    offer: newOffer,
    state: {
      ...state,
      offers: [newOffer, ...state.offers],
    },
  };
}
