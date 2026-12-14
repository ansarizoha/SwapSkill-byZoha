import { useMemo, useState } from 'react';
import {
  bookSession,
  getMemberBalance,
  getOpenFutureSlots,
} from '../services/skillSwapEngine';
import type {
  Booking,
  Member,
  SkillOffer,
  SkillSwapState,
} from '../types/skillSwap';
import { formatTimeRange } from '../utils/formatters';
import {
  EditorialButton,
  EditorialCard,
  EditorialSelect,
} from './ui/EditorialPrimitives';

interface SessionBookingViewProps {
  state: SkillSwapState;
  initialOfferId?: string | null;
  onBookSuccess: (nextState: SkillSwapState, booking: Booking) => void;
}

export function SessionBookingView({
  state,
  initialOfferId,
  onBookSuccess,
}: SessionBookingViewProps) {
  const [selectedOfferId, setSelectedOfferId] = useState<string>(
    initialOfferId ?? state.offers[0]?.id ?? '',
  );
  const [selectedSlotId, setSelectedSlotId] = useState<string>('');
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [lastConfirmed, setLastConfirmed] = useState<Booking | null>(null);

  const memberMap = useMemo(() => {
    const map = new Map<string, Member>();
    state.members.forEach((m) => map.set(m.id, m));
    return map;
  }, [state.members]);

  const selectedOffer: SkillOffer | undefined =
    state.offers.find((o) => o.id === selectedOfferId) ?? state.offers[0];

  const activeMemberId = state.activeMemberId;
  const learnerBalance = getMemberBalance(state.ledger, activeMemberId);
  const activeLearnerBookingsCount = state.bookings.filter(
    (b) => b.learnerId === activeMemberId && b.status === 'Booked',
  ).length;

  const sortedSlots = useMemo(() => {
    if (!selectedOffer) return [];
    const sevenDaysMs = Date.now() + 7 * 24 * 60 * 60 * 1000;
    return [...selectedOffer.slots]
      .filter((s) => new Date(s.startTime).getTime() <= sevenDaysMs)
      .sort(
        (a, b) =>
          new Date(a.startTime).getTime() - new Date(b.startTime).getTime(),
      );
  }, [selectedOffer]);

  const effectiveSlotId =
    sortedSlots.some((s) => s.id === selectedSlotId)
      ? selectedSlotId
      : (sortedSlots.find((s) => !s.isBooked)?.id ?? sortedSlots[0]?.id ?? '');

  const handleConfirmBooking = () => {
    if (!selectedOffer) return;
    if (!effectiveSlotId) {
      setBookingError('Please select a time slot.');
      return;
    }

    const res = bookSession(state, {
      learnerId: activeMemberId,
      offerId: selectedOffer.id,
      slotId: effectiveSlotId,
    });

    if (!res.ok) {
      setBookingError(res.error);
      setLastConfirmed(null);
      return;
    }

    setBookingError(null);
    setLastConfirmed(res.booking);
    onBookSuccess(res.state, res.booking);
  };

  const mentor = selectedOffer
    ? memberMap.get(selectedOffer.mentorId)
    : undefined;
  const openCount = selectedOffer
    ? getOpenFutureSlots(selectedOffer).length
    : 0;
  const isOwnOffer = selectedOffer?.mentorId === activeMemberId;

  return (
    <section aria-labelledby="session-booking-heading" className="space-y-16">
      {/* Editorial Header */}
      <div className="grid grid-cols-1 gap-8 border-b border-[#1A1A1A]/15 pb-12 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <div className="flex items-center gap-4">
            <span className="h-px w-8 bg-[#1A1A1A] md:w-12" />
            <span className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#6C6863]">
              Atomic Reservation · 7-Day Window
            </span>
          </div>
          <h1
            id="session-booking-heading"
            className="mt-6 font-editorial text-5xl font-light leading-[0.95] tracking-tight text-[#1A1A1A] sm:text-6xl"
          >
            Session <span className="italic text-[#D4AF37]">Booking</span>
          </h1>
        </div>

        <div className="lg:col-span-5 lg:pl-8">
          <div className="grid grid-cols-2 gap-6 border-t border-[#1A1A1A] pt-4 text-xs">
            <div>
              <span className="block text-[10px] uppercase tracking-[0.25em] text-[#6C6863]">
                Available Wallet
              </span>
              <span className="mt-1 block font-editorial text-2xl text-[#1A1A1A]">
                {learnerBalance} cr
              </span>
            </div>
            <div>
              <span className="block text-[10px] uppercase tracking-[0.25em] text-[#6C6863]">
                Active Bookings
              </span>
              <span className="mt-1 block font-editorial text-2xl text-[#1A1A1A]">
                {activeLearnerBookingsCount} / 3
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Banner */}
      {lastConfirmed && (
        <div className="animate-editorial-in border-t-4 border-[#D4AF37] bg-[#1A1A1A] p-8 text-[#F9F8F6] shadow-[0_8px_32px_rgba(0,0,0,0.12)]">
          <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#D4AF37]">
            Booking Confirmed · Credits Debited Immediately
          </p>
          <p className="mt-2 font-editorial text-2xl font-normal">
            Unique Booking ID:{' '}
            <span className="font-mono text-xl text-[#D4AF37]">
              {lastConfirmed.id}
            </span>
          </p>
          <p className="mt-2 text-xs text-[#EBE5DE]/75">
            {lastConfirmed.skillTitle} · {lastConfirmed.creditCost} credits
            deducted and recorded in your Credit Wallet ledger.
          </p>
        </div>
      )}

      {/* Asymmetric 5/7 Booking Workspace */}
      <div className="grid grid-cols-1 gap-16 lg:grid-cols-12">
        {/* Left: Offer Selector & Validation Rules */}
        <div className="space-y-8 border-t border-[#1A1A1A] pt-8 lg:col-span-5">
          <div>
            <label
              htmlFor="booking-offer-select"
              className="block text-[10px] font-medium uppercase tracking-[0.3em] text-[#6C6863]"
            >
              Choose Skill Offer
            </label>
            <EditorialSelect
              id="booking-offer-select"
              value={selectedOffer?.id ?? ''}
              onChange={(e) => {
                setSelectedOfferId(e.target.value);
                setSelectedSlotId('');
                setBookingError(null);
              }}
            >
              {state.offers.map((o) => {
                const m = memberMap.get(o.mentorId);
                return (
                  <option key={o.id} value={o.id}>
                    {o.title} — {m?.name} ({o.creditCost} cr)
                  </option>
                );
              })}
            </EditorialSelect>
          </div>

          {selectedOffer && (
            <EditorialCard featured={isOwnOffer}>
              <div className="flex items-center justify-between text-[10px] font-medium uppercase tracking-[0.25em] text-[#6C6863]">
                <span>{selectedOffer.category}</span>
                <span>{selectedOffer.level}</span>
              </div>
              <h2 className="mt-3 font-editorial text-2xl text-[#1A1A1A]">
                {selectedOffer.title}
              </h2>
              <p className="mt-2 text-sm text-[#6C6863]">
                Mentor: {mentor?.name ?? 'Peer Mentor'}
                {isOwnOffer && (
                  <span className="ml-2 border-b border-[#D4AF37] text-[10px] uppercase tracking-[0.2em] text-[#1A1A1A]">
                    Your Offer
                  </span>
                )}
              </p>

              <div className="mt-6 grid grid-cols-3 gap-4 border-t border-[#1A1A1A]/15 pt-4 text-xs">
                <div>
                  <span className="block text-[10px] uppercase tracking-[0.2em] text-[#6C6863]">
                    Duration
                  </span>
                  <span className="mt-1 block font-medium text-[#1A1A1A]">
                    {selectedOffer.duration} min
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase tracking-[0.2em] text-[#6C6863]">
                    Cost
                  </span>
                  <span className="mt-1 block font-medium text-[#1A1A1A]">
                    {selectedOffer.creditCost} cr
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase tracking-[0.2em] text-[#6C6863]">
                    Open Slots
                  </span>
                  <span className="mt-1 block font-medium text-[#1A1A1A]">
                    {openCount}
                  </span>
                </div>
              </div>
            </EditorialCard>
          )}

          {/* 5 Mandatory Validation Guards Reference */}
          <div className="border-t border-[#1A1A1A]/15 pt-6">
            <h3 className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#6C6863]">
              Active Booking Guards
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-[#6C6863]">
              <li>1. Blocks if learner balance is below session cost.</li>
              <li>2. Blocks if slot is already taken or in the past.</li>
              <li>3. Blocks if learner already holds 3 active bookings.</li>
              <li>4. Blocks if slot overlaps an existing booked session.</li>
              <li>5. Blocks if learner tries to book their own offer.</li>
            </ul>
          </div>
        </div>

        {/* Right: 7-Day Time Slot Picker & Confirmation */}
        <div className="space-y-8 border-t border-[#1A1A1A] pt-8 lg:col-span-7">
          <div className="flex items-baseline justify-between">
            <h2 className="font-editorial text-2xl font-normal text-[#1A1A1A]">
              Next 7 Days <span className="italic text-[#D4AF37]">Time Slots</span>
            </h2>
            <span className="text-[10px] font-medium uppercase tracking-[0.25em] text-[#6C6863]">
              1 Learner Per Slot
            </span>
          </div>

          {sortedSlots.length === 0 ? (
            <p className="py-8 text-sm italic text-[#6C6863]">
              No time slots scheduled within the next 7 days for this offer.
            </p>
          ) : (
            <div className="space-y-3">
              {sortedSlots.map((slot) => {
                const isPast = new Date(slot.startTime).getTime() <= Date.now();
                const isSelected = effectiveSlotId === slot.id;
                const statusLabel = isPast
                  ? 'Past'
                  : slot.isBooked
                    ? 'Taken'
                    : 'Open';

                return (
                  <label
                    key={slot.id}
                    className={`flex cursor-pointer items-center justify-between border px-5 py-4 text-sm transition-colors duration-500 ${
                      slot.isBooked || isPast
                        ? 'border-[#1A1A1A]/15 bg-[#EBE5DE]/50 text-[#6C6863]'
                        : isSelected
                          ? 'border-[#D4AF37] bg-[#EBE5DE]/35 text-[#1A1A1A]'
                          : 'border-[#1A1A1A]/20 bg-transparent text-[#1A1A1A] hover:border-[#1A1A1A]'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <input
                        type="radio"
                        name="booking-slot"
                        value={slot.id}
                        checked={isSelected}
                        onChange={() => {
                          setSelectedSlotId(slot.id);
                          setBookingError(null);
                        }}
                        className="h-3.5 w-3.5 accent-[#1A1A1A]"
                      />
                      <span>{formatTimeRange(slot.startTime, slot.endTime)}</span>
                    </div>
                    <span className="text-[10px] font-medium uppercase tracking-[0.25em]">
                      {statusLabel}
                    </span>
                  </label>
                );
              })}
            </div>
          )}

          {bookingError && (
            <div
              role="alert"
              className="border-l-4 border-[#1A1A1A] bg-[#EBE5DE] px-5 py-4 text-sm font-medium text-[#1A1A1A]"
            >
              {bookingError}
            </div>
          )}

          <div className="flex items-center justify-end border-t border-[#1A1A1A]/15 pt-6">
            <EditorialButton
              variant="primary"
              onClick={handleConfirmBooking}
              disabled={!selectedOffer || sortedSlots.length === 0}
            >
              Confirm Booking ({selectedOffer?.creditCost ?? 0} cr)
            </EditorialButton>
          </div>
        </div>
      </div>
    </section>
  );
}
