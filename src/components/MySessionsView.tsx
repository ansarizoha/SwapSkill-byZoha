import { useMemo, useState } from 'react';
import { Star } from 'lucide-react';
import type { Booking, Member } from '../types/skillSwap';
import { formatTimeRange } from '../utils/formatters';
import { EditorialButton, EditorialCard } from './ui/EditorialPrimitives';

interface MySessionsViewProps {
  bookings: Booking[];
  members: Member[];
  activeMemberId: string;
  onCancelBooking: (bookingId: string) => void;
  onRateBooking: (bookingId: string, rating: number) => void;
  onGoToMarketplace: () => void;
}

export function MySessionsView({
  bookings,
  members,
  activeMemberId,
  onCancelBooking,
  onRateBooking,
  onGoToMarketplace,
}: MySessionsViewProps) {
  const [draftRatings, setDraftRatings] = useState<Record<string, number>>({});

  const memberMap = useMemo(() => {
    const map = new Map<string, Member>();
    members.forEach((m) => map.set(m.id, m));
    return map;
  }, [members]);

  const myBookings = useMemo(() => {
    return bookings
      .filter((b) => b.learnerId === activeMemberId)
      .sort(
        (a, b) =>
          new Date(a.startTime).getTime() - new Date(b.startTime).getTime(),
      );
  }, [bookings, activeMemberId]);

  return (
    <section aria-labelledby="sessions-heading" className="space-y-16">
      <div className="border-b border-[#1A1A1A]/15 pb-12">
        <div className="flex items-center gap-4">
          <span className="h-px w-8 bg-[#1A1A1A] md:w-12" />
          <span className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#6C6863]">
            Learner Schedule · Reservations
          </span>
        </div>
        <h1
          id="sessions-heading"
          className="mt-6 font-editorial text-5xl font-light leading-[0.95] tracking-tight text-[#1A1A1A] sm:text-6xl"
        >
          My <span className="italic text-[#D4AF37]">Sessions</span>
        </h1>
      </div>

      {myBookings.length === 0 ? (
        <div className="border-t border-[#1A1A1A] py-16">
          <p className="font-editorial text-2xl text-[#1A1A1A]">
            You haven&apos;t booked any sessions yet.
          </p>
          <p className="mt-2 text-sm text-[#6C6863]">
            Explore the Skill Marketplace to reserve a peer session with your
            time credits.
          </p>
          <div className="mt-6">
            <EditorialButton
              variant="primary"
              size="sm"
              onClick={onGoToMarketplace}
            >
              Browse Marketplace
            </EditorialButton>
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          {myBookings.map((booking) => {
            const mentor = memberMap.get(booking.mentorId);
            const hoursUntilStart =
              (new Date(booking.startTime).getTime() - Date.now()) /
              (1000 * 60 * 60);
            const previewRefund =
              hoursUntilStart >= 2
                ? booking.creditCost
                : Math.floor(booking.creditCost * 0.5);
            const selectedRating = draftRatings[booking.id] ?? 5;

            return (
              <EditorialCard
                key={booking.id}
                featured={booking.status === 'Booked'}
                className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-4 text-[10px] font-medium uppercase tracking-[0.25em]">
                    <span className="font-mono text-[#1A1A1A]">{booking.id}</span>
                    <span className="h-px w-4 bg-[#1A1A1A]/30" />
                    <span
                      className={
                        booking.status === 'Completed'
                          ? 'text-[#D4AF37]'
                          : booking.status === 'Booked'
                            ? 'text-[#1A1A1A]'
                            : 'text-[#6C6863]'
                      }
                    >
                      {booking.status}
                    </span>
                  </div>

                  <h2 className="font-editorial text-2xl font-normal text-[#1A1A1A]">
                    {booking.skillTitle}
                  </h2>

                  <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#6C6863]">
                    <span>Mentor: {mentor?.name ?? 'Peer Mentor'}</span>
                    <span>
                      {formatTimeRange(booking.startTime, booking.endTime)}
                    </span>
                    <span className="font-medium text-[#1A1A1A]">
                      {booking.creditCost} cr
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col items-start gap-2 sm:items-end">
                  {booking.status === 'Booked' && (
                    <>
                      <EditorialButton
                        variant="secondary"
                        size="sm"
                        onClick={() => onCancelBooking(booking.id)}
                      >
                        Cancel Session
                      </EditorialButton>
                      <span className="text-[10px] uppercase tracking-[0.2em] text-[#6C6863]">
                        {hoursUntilStart >= 2
                          ? `Full refund (${previewRefund} cr)`
                          : `Late cancel (<2h): ${previewRefund} cr refund`}
                      </span>
                    </>
                  )}

                  {booking.status === 'Completed' &&
                    booking.rating === undefined && (
                      <div className="flex flex-wrap items-center gap-4">
                        <div
                          className="flex items-center gap-1"
                          role="group"
                          aria-label="Rate this session"
                        >
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() =>
                                setDraftRatings((prev) => ({
                                  ...prev,
                                  [booking.id]: star,
                                }))
                              }
                              className="p-0.5 transition-transform duration-300 hover:scale-110 focus:outline-none"
                              aria-label={`${star} stars`}
                            >
                              <Star
                                strokeWidth={1.5}
                                className={`h-4 w-4 ${
                                  star <= selectedRating
                                    ? 'fill-[#D4AF37] text-[#D4AF37]'
                                    : 'text-[#6C6863]/40'
                                }`}
                              />
                            </button>
                          ))}
                        </div>
                        <EditorialButton
                          variant="primary"
                          size="sm"
                          onClick={() =>
                            onRateBooking(booking.id, selectedRating)
                          }
                        >
                          Submit Rating
                        </EditorialButton>
                      </div>
                    )}

                  {booking.status === 'Completed' &&
                    booking.rating !== undefined && (
                      <div className="inline-flex items-center gap-2 border-b border-[#D4AF37] pb-1 text-xs uppercase tracking-[0.2em] text-[#1A1A1A]">
                        <Star
                          strokeWidth={1.5}
                          className="h-3.5 w-3.5 fill-[#D4AF37] text-[#D4AF37]"
                        />
                        Rated {booking.rating}/5
                      </div>
                    )}
                </div>
              </EditorialCard>
            );
          })}
        </div>
      )}
    </section>
  );
}
