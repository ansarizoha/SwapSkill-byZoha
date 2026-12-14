import { useMemo, useState } from 'react';
import { Trash2 } from 'lucide-react';
import type { CreateOfferInput } from '../services/skillSwapEngine';
import type { Booking, Duration, Level, Member } from '../types/skillSwap';
import {
  formatDateTime,
  formatTimeRange,
  toLocalDateTimeInputValue,
} from '../utils/formatters';
import {
  EditorialButton,
  EditorialCard,
  EditorialInput,
  EditorialSelect,
} from './ui/EditorialPrimitives';

interface MentorDeskViewProps {
  activeMember: Member;
  members: Member[];
  bookings: Booking[];
  onCreateOffer: (input: Omit<CreateOfferInput, 'mentorId'>) => string | null;
  onCompleteBooking: (bookingId: string) => void;
}

export function MentorDeskView({
  activeMember,
  members,
  bookings,
  onCreateOffer,
  onCompleteBooking,
}: MentorDeskViewProps) {
  const defaultSlot = toLocalDateTimeInputValue(
    new Date(Date.now() + 24 * 60 * 60 * 1000),
  );

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Programming');
  const [level, setLevel] = useState<Level>('Beginner');
  const [duration, setDuration] = useState<Duration>(60);
  const [creditCost, setCreditCost] = useState<number>(2);
  const [slotDraft, setSlotDraft] = useState<string>(defaultSlot);
  const [slotList, setSlotList] = useState<string[]>([]);
  const [formError, setFormError] = useState<string | null>(null);

  const memberMap = useMemo(() => {
    const map = new Map<string, Member>();
    members.forEach((m) => map.set(m.id, m));
    return map;
  }, [members]);

  const incomingBookings = useMemo(() => {
    return bookings
      .filter((b) => b.mentorId === activeMember.id)
      .sort(
        (a, b) =>
          new Date(a.startTime).getTime() - new Date(b.startTime).getTime(),
      );
  }, [bookings, activeMember.id]);

  const handleAddSlot = () => {
    if (!slotDraft) {
      setFormError('Please choose a date and time before adding a slot.');
      return;
    }
    const parsed = new Date(slotDraft);
    if (Number.isNaN(parsed.getTime()) || parsed.getTime() <= Date.now()) {
      setFormError('Time slot must be in the future.');
      return;
    }
    const iso = parsed.toISOString();
    if (slotList.includes(iso)) {
      setFormError('This time slot is already added.');
      return;
    }
    setSlotList((prev) => [...prev, iso]);
    setFormError(null);
  };

  const handleRemoveSlot = (iso: string) => {
    setSlotList((prev) => prev.filter((s) => s !== iso));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const err = onCreateOffer({
      title,
      category,
      level,
      duration,
      creditCost,
      slotStartTimes: slotList,
    });
    if (err) {
      setFormError(err);
      return;
    }
    setTitle('');
    setSlotList([]);
    setFormError(null);
  };

  return (
    <section aria-labelledby="mentor-heading" className="space-y-16">
      <div className="border-b border-[#1A1A1A]/15 pb-12">
        <div className="flex items-center gap-4">
          <span className="h-px w-8 bg-[#1A1A1A] md:w-12" />
          <span className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#6C6863]">
            Teaching Studio · {activeMember.name}
          </span>
        </div>
        <h1
          id="mentor-heading"
          className="mt-6 font-editorial text-5xl font-light leading-[0.95] tracking-tight text-[#1A1A1A] sm:text-6xl"
        >
          Mentor <span className="italic text-[#D4AF37]">Desk</span>
        </h1>
      </div>

      {/* Asymmetric 5/7 Editorial Layout */}
      <div className="grid grid-cols-1 gap-16 lg:grid-cols-12">
        {/* Create Offer Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-6 border-t border-[#1A1A1A] pt-8 lg:col-span-5"
        >
          <h2 className="font-editorial text-2xl font-normal text-[#1A1A1A]">
            Publish <span className="italic text-[#D4AF37]">Skill Offer</span>
          </h2>

          <div>
            <label
              htmlFor="offer-title"
              className="block text-[10px] font-medium uppercase tracking-[0.3em] text-[#6C6863]"
            >
              Skill Title
            </label>
            <EditorialInput
              id="offer-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setFormError(null);
              }}
              placeholder="e.g., Intro to Tailwind CSS"
            />
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div>
              <label
                htmlFor="offer-category"
                className="block text-[10px] font-medium uppercase tracking-[0.3em] text-[#6C6863]"
              >
                Category
              </label>
              <EditorialSelect
                id="offer-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="Programming">Programming</option>
                <option value="Design">Design</option>
                <option value="Languages">Languages</option>
                <option value="Music">Music</option>
                <option value="Academics">Academics</option>
              </EditorialSelect>
            </div>

            <div>
              <label
                htmlFor="offer-level"
                className="block text-[10px] font-medium uppercase tracking-[0.3em] text-[#6C6863]"
              >
                Level
              </label>
              <EditorialSelect
                id="offer-level"
                value={level}
                onChange={(e) => setLevel(e.target.value as Level)}
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </EditorialSelect>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div>
              <label
                htmlFor="offer-duration"
                className="block text-[10px] font-medium uppercase tracking-[0.3em] text-[#6C6863]"
              >
                Duration
              </label>
              <EditorialSelect
                id="offer-duration"
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value) as Duration)}
              >
                <option value={30}>30 minutes</option>
                <option value={60}>60 minutes</option>
              </EditorialSelect>
            </div>

            <div>
              <label
                htmlFor="offer-cost"
                className="block text-[10px] font-medium uppercase tracking-[0.3em] text-[#6C6863]"
              >
                Credit Cost (1–5)
              </label>
              <EditorialInput
                id="offer-cost"
                type="number"
                min={1}
                max={5}
                value={creditCost}
                onChange={(e) => {
                  setCreditCost(Number(e.target.value));
                  setFormError(null);
                }}
              />
            </div>
          </div>

          {/* Time Slot Builder */}
          <div className="pt-2">
            <label
              htmlFor="offer-slot-input"
              className="block text-[10px] font-medium uppercase tracking-[0.3em] text-[#6C6863]"
            >
              Add Time Slots
            </label>
            <div className="mt-1 flex items-end gap-4">
              <EditorialInput
                id="offer-slot-input"
                type="datetime-local"
                value={slotDraft}
                onChange={(e) => setSlotDraft(e.target.value)}
              />
              <EditorialButton
                type="button"
                variant="secondary"
                size="sm"
                onClick={handleAddSlot}
              >
                Add
              </EditorialButton>
            </div>

            {slotList.length > 0 && (
              <ul className="mt-4 divide-y divide-[#1A1A1A]/10 border-t border-[#1A1A1A]/15">
                {slotList.map((iso) => (
                  <li
                    key={iso}
                    className="flex items-center justify-between py-2.5 text-xs text-[#1A1A1A]"
                  >
                    <span>{formatDateTime(iso)}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSlot(iso)}
                      className="text-[#6C6863] transition-colors duration-300 hover:text-[#1A1A1A]"
                      aria-label="Remove slot"
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {formError && (
            <div
              role="alert"
              className="border-l-2 border-[#1A1A1A] bg-[#EBE5DE] px-4 py-3 text-xs font-medium text-[#1A1A1A]"
            >
              {formError}
            </div>
          )}

          <div className="pt-2">
            <EditorialButton type="submit" variant="primary" className="w-full">
              Publish Skill Offer
            </EditorialButton>
          </div>
        </form>

        {/* Incoming Bookings List */}
        <div className="space-y-8 border-t border-[#1A1A1A] pt-8 lg:col-span-7">
          <div>
            <div className="flex items-baseline justify-between">
              <h2 className="font-editorial text-2xl font-normal text-[#1A1A1A]">
                Incoming <span className="italic text-[#D4AF37]">Bookings</span>
              </h2>
              <span className="text-[10px] font-medium uppercase tracking-[0.25em] text-[#6C6863]">
                {incomingBookings.length} total
              </span>
            </div>
            <p className="mt-2 text-xs text-[#6C6863]">
              Showing sessions mentored by{' '}
              <strong className="font-medium text-[#1A1A1A]">
                {activeMember.name}
              </strong>
              . Switch the Member selector in the header to view another
              mentor&apos;s incoming bookings.
            </p>
          </div>

          {incomingBookings.length === 0 ? (
            <div className="py-10">
              <p className="font-editorial text-xl text-[#1A1A1A]">
                No incoming bookings yet.
              </p>
              <p className="mt-2 text-sm text-[#6C6863]">
                When learners reserve your skill offers, they will appear here
                sorted chronologically.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {incomingBookings.map((booking) => {
                const learner = memberMap.get(booking.learnerId);
                const hasStarted =
                  new Date(booking.startTime).getTime() <= Date.now();

                return (
                  <EditorialCard
                    key={booking.id}
                    featured={booking.status === 'Booked' && hasStarted}
                    className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center"
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-4 text-[10px] font-medium uppercase tracking-[0.25em]">
                        <span className="font-mono text-[#1A1A1A]">
                          {booking.id}
                        </span>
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

                      <h3 className="font-editorial text-xl font-normal text-[#1A1A1A]">
                        {booking.skillTitle}
                      </h3>

                      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-[#6C6863]">
                        <span>Learner: {learner?.name ?? 'Student'}</span>
                        <span>
                          {formatTimeRange(booking.startTime, booking.endTime)}
                        </span>
                        <span className="font-medium text-[#1A1A1A]">
                          {booking.status === 'Completed'
                            ? `+${booking.creditCost} cr earned`
                            : booking.status === 'Cancelled'
                              ? 'Cancelled (no payout)'
                              : `+${booking.creditCost} cr on completion`}
                        </span>
                      </div>
                    </div>

                    {booking.status === 'Booked' ? (
                      <div className="flex flex-col items-start gap-2 sm:items-end">
                        <EditorialButton
                          variant={hasStarted ? 'primary' : 'secondary'}
                          size="sm"
                          onClick={() => onCompleteBooking(booking.id)}
                        >
                          Mark Completed
                        </EditorialButton>
                        {!hasStarted && (
                          <span className="text-[10px] uppercase tracking-[0.2em] text-[#6C6863]">
                            Available after start
                          </span>
                        )}
                      </div>
                    ) : (
                      <div className="flex flex-col items-start gap-1 sm:items-end">
                        <span
                          className={`border px-4 py-2 text-[10px] font-medium uppercase tracking-[0.25em] ${
                            booking.status === 'Completed'
                              ? 'border-[#D4AF37] bg-[#1A1A1A] text-[#F9F8F6]'
                              : 'border-[#1A1A1A]/20 bg-[#EBE5DE] text-[#6C6863]'
                          }`}
                        >
                          {booking.status === 'Completed'
                            ? `Completed · +${booking.creditCost} cr`
                            : 'Cancelled'}
                        </span>
                      </div>
                    )}
                  </EditorialCard>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
