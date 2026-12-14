import { describe, expect, it } from 'vitest';
import { createSeedState } from '../data/seedData';
import {
  bookSession,
  cancelBooking,
  completeBooking,
  createOffer,
  getAverageRating,
  getMemberBalance,
  getOpenFutureSlots,
  rateBooking,
} from './skillSwapEngine';

describe('skillSwapEngine - PRD Acceptance Criteria', () => {
  const baseNow = new Date('2026-12-14T10:00:00.000Z');

  it('AC-1: Book a 3-credit session with 10 credits -> Balance becomes 7; ledger shows -3; unique Booking ID shown', () => {
    const state = createSeedState(baseNow);
    expect(getMemberBalance(state.ledger, 'm-new-member')).toBe(10);
    const aaravId = 'm-aarav';
    expect(getMemberBalance(state.ledger, aaravId)).toBe(10);

    // offer-3 is Priya's Figma Auto-Layout (cost 3)
    const offer3 = state.offers.find((o) => o.id === 'offer-3')!;
    const res = bookSession(
      state,
      { learnerId: aaravId, offerId: offer3.id, slotId: offer3.slots[0].id },
      baseNow,
    );

    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(res.booking.id).toMatch(/^SS-2026-[A-Z0-9]+$/);
    expect(getMemberBalance(res.state.ledger, aaravId)).toBe(7);
    expect(res.state.ledger[0].type).toBe('BOOKING_DEBIT');
    expect(res.state.ledger[0].amount).toBe(-3);
    // Mentor is NOT credited yet
    expect(getMemberBalance(res.state.ledger, offer3.mentorId)).toBe(7); // Priya had 10 - 3 (seed3) = 7
  });

  it('AC-2: Book a 5-credit session with 4 credits -> Blocked: not enough credits', () => {
    let state = createSeedState(baseNow);
    // Aarav has 10. Book two 3-credit sessions? Let's book offer-3 (3) and offer-9 (3) -> 4 credits left.
    const o3 = state.offers.find((o) => o.id === 'offer-3')!;
    const o9 = state.offers.find((o) => o.id === 'offer-9')!;
    const o5 = state.offers.find((o) => o.id === 'offer-5')!; // cost 5

    const r1 = bookSession(state, { learnerId: 'm-aarav', offerId: o3.id, slotId: o3.slots[0].id }, baseNow);
    expect(r1.ok).toBe(true);
    if (!r1.ok) return;
    state = r1.state;

    const r2 = bookSession(state, { learnerId: 'm-aarav', offerId: o9.id, slotId: o9.slots[0].id }, baseNow);
    expect(r2.ok).toBe(true);
    if (!r2.ok) return;
    state = r2.state;

    expect(getMemberBalance(state.ledger, 'm-aarav')).toBe(4);

    const r3 = bookSession(state, { learnerId: 'm-aarav', offerId: o5.id, slotId: o5.slots[0].id }, baseNow);
    expect(r3.ok).toBe(false);
    if (r3.ok) return;
    expect(r3.error).toContain('Not enough credits. You have 4 credits, but this session costs 5.');
  });

  it('AC-3: Book your own offer -> Blocked with clear message', () => {
    const state = createSeedState(baseNow);
    const o1 = state.offers.find((o) => o.id === 'offer-1')!; // mentorId: m-aarav
    const res = bookSession(
      state,
      { learnerId: 'm-aarav', offerId: o1.id, slotId: o1.slots[1].id },
      baseNow,
    );
    expect(res.ok).toBe(false);
    if (res.ok) return;
    expect(res.error).toBe('You cannot book your own skill offer.');
  });

  it('AC-4: Book a slot already taken or past -> Blocked: slot unavailable', () => {
    const state = createSeedState(baseNow);
    // offer-13 slot-13-a is already booked in seed data
    const o13 = state.offers.find((o) => o.id === 'offer-13')!;
    const resBooked = bookSession(
      state,
      { learnerId: 'm-aarav', offerId: o13.id, slotId: o13.slots[0].id },
      baseNow,
    );
    expect(resBooked.ok).toBe(false);
    if (!resBooked.ok) {
      expect(resBooked.error).toBe('This slot is unavailable or has already passed.');
    }

    // Past slot check (slot-1-past on offer-1, test with Priya)
    const o1 = state.offers.find((o) => o.id === 'offer-1')!;
    const resPast = bookSession(
      state,
      { learnerId: 'm-priya', offerId: o1.id, slotId: o1.slots[0].id },
      baseNow,
    );
    expect(resPast.ok).toBe(false);
    if (!resPast.ok) {
      expect(resPast.error).toBe('This slot is unavailable or has already passed.');
    }
  });

  it('AC-5: Hold 3 active bookings and try a 4th -> Blocked: booking limit reached', () => {
    let state = createSeedState(baseNow);
    // Aarav books 3 cheap 1-2 credit sessions
    const o4 = state.offers.find((o) => o.id === 'offer-4')!; // cost 2, +10h
    const o6 = state.offers.find((o) => o.id === 'offer-6')!; // cost 2, +12h
    const o11 = state.offers.find((o) => o.id === 'offer-11')!; // cost 1, +20h
    const o7 = state.offers.find((o) => o.id === 'offer-7')!; // cost 2, +7h

    for (const offer of [o4, o6, o11]) {
      const r = bookSession(state, { learnerId: 'm-aarav', offerId: offer.id, slotId: offer.slots[0].id }, baseNow);
      expect(r.ok).toBe(true);
      if (r.ok) state = r.state;
    }

    const r4 = bookSession(state, { learnerId: 'm-aarav', offerId: o7.id, slotId: o7.slots[0].id }, baseNow);
    expect(r4.ok).toBe(false);
    if (r4.ok) return;
    expect(r4.error).toBe('Booking limit reached. You can hold at most 3 active bookings at a time.');
  });

  it('AC-6: Book two sessions at overlapping times -> Second booking is blocked', () => {
    let state = createSeedState(baseNow);
    // Create two offers with overlapping slots for Kabir
    const c1 = createOffer(
      state,
      {
        mentorId: 'm-priya',
        title: 'Overlap Test A',
        category: 'Design',
        level: 'Beginner',
        duration: 60,
        creditCost: 1,
        slotStartTimes: [new Date(baseNow.getTime() + 5 * 3600_000).toISOString()],
      },
      baseNow,
    );
    expect(c1.ok).toBe(true);
    if (!c1.ok) return;
    state = c1.state;

    const c2 = createOffer(
      state,
      {
        mentorId: 'm-rohan',
        title: 'Overlap Test B',
        category: 'Programming',
        level: 'Beginner',
        duration: 30,
        creditCost: 1,
        // Starts 30 mins into Test A
        slotStartTimes: [new Date(baseNow.getTime() + 5.5 * 3600_000).toISOString()],
      },
      baseNow,
    );
    expect(c2.ok).toBe(true);
    if (!c2.ok) return;
    state = c2.state;

    const b1 = bookSession(
      state,
      { learnerId: 'm-aarav', offerId: c1.offer.id, slotId: c1.offer.slots[0].id },
      baseNow,
    );
    expect(b1.ok).toBe(true);
    if (!b1.ok) return;
    state = b1.state;

    const b2 = bookSession(
      state,
      { learnerId: 'm-aarav', offerId: c2.offer.id, slotId: c2.offer.slots[0].id },
      baseNow,
    );
    expect(b2.ok).toBe(false);
    if (b2.ok) return;
    expect(b2.error).toBe('Time conflict: you already have a session overlapping this time.');
  });

  it('AC-7: Cancel >= 2 hours before start (cost 3) -> Full refund of 3; slot reopens', () => {
    const state = createSeedState(baseNow);
    // SS-2026-SEED3 is Priya's booking on offer-13 slot-13-b (+26h from baseNow), cost 3
    const beforeBal = getMemberBalance(state.ledger, 'm-priya');
    expect(beforeBal).toBe(7);

    const res = cancelBooking(state, { learnerId: 'm-priya', bookingId: 'SS-2026-SEED3' }, baseNow);
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(res.refund).toBe(3);
    expect(getMemberBalance(res.state.ledger, 'm-priya')).toBe(10);
    const offer13 = res.state.offers.find((o) => o.id === 'offer-13')!;
    expect(offer13.slots[1].isBooked).toBe(false);
    expect(getOpenFutureSlots(offer13, baseNow).length).toBe(1);
  });

  it('AC-8: Cancel < 2 hours before start (cost 3) -> Refund of 1 (50% rounded down)', () => {
    const state = createSeedState(baseNow);
    // SS-2026-SEED2 is Rohan's booking on offer-13 slot-13-a (+1h from baseNow), cost 3
    const beforeBal = getMemberBalance(state.ledger, 'm-rohan');
    expect(beforeBal).toBe(7);

    const res = cancelBooking(state, { learnerId: 'm-rohan', bookingId: 'SS-2026-SEED2' }, baseNow);
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(res.refund).toBe(1);
    expect(getMemberBalance(res.state.ledger, 'm-rohan')).toBe(8);
  });

  it('AC-9, AC-10, AC-11, AC-12: Completion before/after start, cancel completed blocked, double rating blocked', () => {
    let state = createSeedState(baseNow);

    // AC-10: Mentor Meera tries to complete SS-2026-SEED2 (+1h in future) -> Blocked
    const earlyComplete = completeBooking(
      state,
      { mentorId: 'm-meera', bookingId: 'SS-2026-SEED2' },
      baseNow,
    );
    expect(earlyComplete.ok).toBe(false);

    // AC-11: Mentor Aarav completes SS-2026-SEED1 (started -45m ago) -> Succeeds, +2 credits
    const aaravBefore = getMemberBalance(state.ledger, 'm-aarav');
    const comp = completeBooking(
      state,
      { mentorId: 'm-aarav', bookingId: 'SS-2026-SEED1' },
      baseNow,
    );
    expect(comp.ok).toBe(true);
    if (!comp.ok) return;
    state = comp.state;

    expect(comp.earned).toBe(2);
    expect(getMemberBalance(state.ledger, 'm-aarav')).toBe(aaravBefore + 2);

    // AC-9: Kabir tries to cancel Completed session SS-2026-SEED1 -> Blocked
    const cancelCompleted = cancelBooking(
      state,
      { learnerId: 'm-kabir', bookingId: 'SS-2026-SEED1' },
      baseNow,
    );
    expect(cancelCompleted.ok).toBe(false);

    // AC-12: Kabir rates SS-2026-SEED1 once (5 stars), then tries a second time -> Blocked
    const rate1 = rateBooking(state, {
      learnerId: 'm-kabir',
      bookingId: 'SS-2026-SEED1',
      rating: 5,
    });
    expect(rate1.ok).toBe(true);
    if (!rate1.ok) return;
    state = rate1.state;

    const offer1 = state.offers.find((o) => o.id === 'offer-1')!;
    expect(offer1.ratings).toEqual([5, 5, 4, 5]);
    expect(getAverageRating(offer1.ratings)).toBe(4.8);

    const rate2 = rateBooking(state, {
      learnerId: 'm-kabir',
      bookingId: 'SS-2026-SEED1',
      rating: 4,
    });
    expect(rate2.ok).toBe(false);
    if (!rate2.ok) {
      expect(rate2.error).toBe('You have already rated this session.');
    }
  });

  it('AC-13: Create offer with no time slot or invalid fields -> Rejected with error', () => {
    const state = createSeedState(baseNow);

    const noSlot = createOffer(
      state,
      {
        mentorId: 'm-aarav',
        title: 'Docker Basics',
        category: 'Programming',
        level: 'Beginner',
        duration: 30,
        creditCost: 2,
        slotStartTimes: [],
      },
      baseNow,
    );
    expect(noSlot.ok).toBe(false);

    const emptyTitle = createOffer(
      state,
      {
        mentorId: 'm-aarav',
        title: '   ',
        category: 'Programming',
        level: 'Beginner',
        duration: 30,
        creditCost: 2,
        slotStartTimes: [new Date(baseNow.getTime() + 3600_000).toISOString()],
      },
      baseNow,
    );
    expect(emptyTitle.ok).toBe(false);

    const badCost = createOffer(
      state,
      {
        mentorId: 'm-aarav',
        title: 'Docker Basics',
        category: 'Programming',
        level: 'Beginner',
        duration: 30,
        creditCost: 6,
        slotStartTimes: [new Date(baseNow.getTime() + 3600_000).toISOString()],
      },
      baseNow,
    );
    expect(badCost.ok).toBe(false);
  });
});
