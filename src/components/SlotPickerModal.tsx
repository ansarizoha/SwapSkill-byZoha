import { useState } from 'react';
import { X } from 'lucide-react';
import type { Member, SkillOffer } from '../types/skillSwap';
import { formatTimeRange } from '../utils/formatters';
import { EditorialButton } from './ui/EditorialPrimitives';

interface SlotPickerModalProps {
  offer: SkillOffer;
  mentor: Member | undefined;
  learnerBalance: number;
  isOwnOffer?: boolean;
  onClose: () => void;
  onConfirmBook: (offerId: string, slotId: string) => string | null;
}

export function SlotPickerModal({
  offer,
  mentor,
  learnerBalance,
  isOwnOffer = false,
  onClose,
  onConfirmBook,
}: SlotPickerModalProps) {
  const nowMs = Date.now();
  const upcomingSlots = [...offer.slots]
    .filter((s) => new Date(s.startTime).getTime() > nowMs)
    .sort(
      (a, b) =>
        new Date(a.startTime).getTime() - new Date(b.startTime).getTime(),
    );

  const firstOpen = upcomingSlots.find((s) => !s.isBooked);
  const [selectedSlotId, setSelectedSlotId] = useState<string>(
    firstOpen?.id ?? upcomingSlots[0]?.id ?? '',
  );
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = () => {
    if (!selectedSlotId) {
      setError('Please select a time slot.');
      return;
    }
    const err = onConfirmBook(offer.id, selectedSlotId);
    if (err) {
      setError(err);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A1A1A]/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="slot-picker-title"
    >
      <div className="animate-editorial-in w-full max-w-xl border border-[#1A1A1A] bg-[#F9F8F6] p-8 shadow-[0_8px_32px_rgba(0,0,0,0.18)] md:p-10">
        <div className="flex items-start justify-between gap-6 border-b border-[#1A1A1A]/15 pb-6">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#6C6863]">
              {offer.category} · {offer.level}
            </p>
            <h2
              id="slot-picker-title"
              className="mt-2 font-editorial text-2xl font-normal leading-tight text-[#1A1A1A] sm:text-3xl"
            >
              {offer.title}
            </h2>
            <p className="mt-2 text-sm text-[#6C6863]">
              Curated by{' '}
              <span className="font-medium text-[#1A1A1A]">
                {mentor?.name ?? 'Peer Mentor'}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-[#6C6863] transition-colors duration-500 hover:text-[#1A1A1A]"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" strokeWidth={1.25} />
          </button>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#1A1A1A]/15 pb-6 text-xs uppercase tracking-[0.2em]">
          <div className="flex items-center gap-6 text-[#1A1A1A]">
            <span>{offer.duration} min</span>
            <span className="text-[#D4AF37]">
              {offer.creditCost} {offer.creditCost === 1 ? 'credit' : 'credits'}
            </span>
          </div>
          <span className="text-[#6C6863]">
            Wallet:{' '}
            <strong className="font-semibold text-[#1A1A1A]">
              {learnerBalance} cr
            </strong>
          </span>
        </div>

        <div className="mt-6">
          <h3 className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#6C6863]">
            Select Upcoming Time Slot
          </h3>

          {upcomingSlots.length === 0 ? (
            <p className="mt-4 border-t border-[#1A1A1A]/20 py-6 text-sm italic text-[#6C6863]">
              No upcoming slots available for this offer.
            </p>
          ) : (
            <div className="mt-4 max-h-60 space-y-2 overflow-y-auto pr-1">
              {upcomingSlots.map((slot) => {
                const isSelected = selectedSlotId === slot.id;
                return (
                  <label
                    key={slot.id}
                    className={`flex cursor-pointer items-center justify-between border px-4 py-3.5 text-sm transition-colors duration-500 ${
                      slot.isBooked
                        ? 'border-[#1A1A1A]/10 bg-[#EBE5DE]/60 text-[#6C6863]'
                        : isSelected
                          ? 'border-[#D4AF37] bg-[#EBE5DE]/40 text-[#1A1A1A]'
                          : 'border-[#1A1A1A]/20 bg-transparent text-[#1A1A1A] hover:border-[#1A1A1A]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="slot"
                        value={slot.id}
                        checked={isSelected}
                        onChange={() => {
                          setSelectedSlotId(slot.id);
                          setError(null);
                        }}
                        className="h-3.5 w-3.5 accent-[#1A1A1A]"
                      />
                      <span className="font-normal">
                        {formatTimeRange(slot.startTime, slot.endTime)}
                      </span>
                    </div>
                    <span className="text-[10px] uppercase tracking-[0.25em] text-[#6C6863]">
                      {slot.isBooked ? 'Taken' : 'Open'}
                    </span>
                  </label>
                );
              })}
            </div>
          )}
        </div>

        {isOwnOffer && !error && (
          <div className="mt-5 border-l-2 border-[#D4AF37] bg-[#EBE5DE] px-4 py-3 text-sm text-[#1A1A1A]">
            This is your own skill offer. You can view your scheduled slots
            above, but self-booking is not allowed.
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-5 border-l-2 border-[#1A1A1A] bg-[#EBE5DE] px-4 py-3 text-sm text-[#1A1A1A]"
          >
            {error}
          </div>
        )}

        <div className="mt-8 flex items-center justify-end gap-4">
          <EditorialButton variant="secondary" size="sm" onClick={onClose}>
            Cancel
          </EditorialButton>
          <EditorialButton
            variant="primary"
            size="sm"
            onClick={handleSubmit}
            disabled={upcomingSlots.length === 0}
          >
            Confirm ({offer.creditCost} cr)
          </EditorialButton>
        </div>
      </div>
    </div>
  );
}
