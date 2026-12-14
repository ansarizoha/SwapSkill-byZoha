import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { Header, type NavTab } from './components/Header';
import { MarketplaceView } from './components/MarketplaceView';
import { MentorDeskView } from './components/MentorDeskView';
import { MySessionsView } from './components/MySessionsView';
import { SessionBookingView } from './components/SessionBookingView';
import { SlotPickerModal } from './components/SlotPickerModal';
import { EditorialButton } from './components/ui/EditorialPrimitives';
import { WalletView } from './components/WalletView';
import {
  bookSession,
  cancelBooking,
  completeBooking,
  createOffer,
  getMemberBalance,
  rateBooking,
  type CreateOfferInput,
} from './services/skillSwapEngine';
import { loadState, resetState, saveState } from './services/storage';
import type { Booking, SkillOffer, SkillSwapState } from './types/skillSwap';

interface ToastMessage {
  type: 'success' | 'error';
  text: string;
}

export function App() {
  const [state, setState] = useState<SkillSwapState>(() => loadState());
  const [activeTab, setActiveTab] = useState<NavTab>('marketplace');
  const [selectedOffer, setSelectedOffer] = useState<SkillOffer | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(
    null,
  );
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(timer);
  }, [toast]);

  const activeMember =
    state.members.find((m) => m.id === state.activeMemberId) ??
    state.members[0];

  const activeBookingsCount = state.bookings.filter(
    (b) => b.learnerId === activeMember.id && b.status === 'Booked',
  ).length;

  const incomingBookingsCount = state.bookings.filter(
    (b) => b.mentorId === activeMember.id && b.status === 'Booked',
  ).length;

  const handleMemberChange = (memberId: string) => {
    setState((prev) => ({ ...prev, activeMemberId: memberId }));
    setSelectedOffer(null);
    setConfirmedBooking(null);
    const nextMember = state.members.find((m) => m.id === memberId);
    if (nextMember) {
      setToast({
        type: 'success',
        text: `Switched active member to ${nextMember.name}.`,
      });
    }
  };

  const handleResetDemo = () => {
    const confirmed = window.confirm(
      'Reset all demo data? This will restore initial balances, offers, and bookings.',
    );
    if (!confirmed) return;
    const fresh = resetState();
    setState(fresh);
    setSelectedOffer(null);
    setConfirmedBooking(null);
    setToast({
      type: 'success',
      text: 'Demo data restored to initial seeded state.',
    });
  };

  const handleConfirmBook = (offerId: string, slotId: string): string | null => {
    const res = bookSession(state, {
      learnerId: activeMember.id,
      offerId,
      slotId,
    });
    if (!res.ok) {
      return res.error;
    }
    setState(res.state);
    setSelectedOffer(null);
    setConfirmedBooking(res.booking);
    setToast({
      type: 'success',
      text: `Booked "${res.booking.skillTitle}"! Booking ID: ${res.booking.id}`,
    });
    return null;
  };

  const handleCancelBooking = (bookingId: string) => {
    const res = cancelBooking(state, {
      learnerId: activeMember.id,
      bookingId,
    });
    if (!res.ok) {
      setToast({ type: 'error', text: res.error });
      return;
    }
    setState(res.state);
    setToast({
      type: 'success',
      text: `Session cancelled. ${res.refund} ${res.refund === 1 ? 'credit' : 'credits'} refunded to your wallet.`,
    });
  };

  const handleRateBooking = (bookingId: string, rating: number) => {
    const res = rateBooking(state, {
      learnerId: activeMember.id,
      bookingId,
      rating,
    });
    if (!res.ok) {
      setToast({ type: 'error', text: res.error });
      return;
    }
    setState(res.state);
    setToast({
      type: 'success',
      text: `Submitted ${rating}/5 rating. Thank you for your feedback!`,
    });
  };

  const handleCreateOffer = (
    input: Omit<CreateOfferInput, 'mentorId'>,
  ): string | null => {
    const res = createOffer(state, {
      ...input,
      mentorId: activeMember.id,
    });
    if (!res.ok) {
      return res.error;
    }
    setState(res.state);
    setToast({
      type: 'success',
      text: `Published "${res.offer.title}" to the Marketplace!`,
    });
    return null;
  };

  const handleCompleteBooking = (bookingId: string) => {
    const res = completeBooking(state, {
      mentorId: activeMember.id,
      bookingId,
    });
    if (!res.ok) {
      setToast({ type: 'error', text: res.error });
      return;
    }
    setState(res.state);
    setToast({
      type: 'success',
      text: `Session marked Completed! +${res.earned} ${res.earned === 1 ? 'credit' : 'credits'} added to your wallet.`,
    });
  };

  return (
    <div className="relative min-h-screen bg-[#F9F8F6] text-[#1A1A1A]">
      {/* Subtle 2% Paper Noise Texture Overlay */}
      <div
        aria-hidden="true"
        className="paper-noise pointer-events-none fixed inset-0 z-50 opacity-[0.02]"
      />

      {/* 4 Visible Editorial Vertical Gridlines on Desktop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 mx-auto hidden max-w-[1600px] px-16 lg:block"
      >
        <div className="relative h-full w-full">
          <div className="absolute top-0 bottom-0 left-0 w-px bg-[#1A1A1A]/10" />
          <div className="absolute top-0 bottom-0 left-1/3 w-px bg-[#1A1A1A]/10" />
          <div className="absolute top-0 bottom-0 left-2/3 w-px bg-[#1A1A1A]/10" />
          <div className="absolute top-0 right-0 bottom-0 w-px bg-[#1A1A1A]/10" />
        </div>
      </div>

      {/* Vertical Editorial Side Label */}
      <div
        aria-hidden="true"
        className="writing-vertical pointer-events-none fixed top-36 right-4 z-10 hidden text-[10px] font-medium uppercase tracking-[0.35em] text-[#6C6863]/70 xl:block"
      >
        Editorial / Vol. 01 · Peer Time-Credit Exchange
      </div>

      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        members={state.members}
        activeMemberId={activeMember.id}
        onMemberChange={handleMemberChange}
        ledger={state.ledger}
        activeBookingsCount={activeBookingsCount}
        incomingBookingsCount={incomingBookingsCount}
        onResetDemo={handleResetDemo}
      />

      <main className="relative z-10 mx-auto max-w-[1600px] px-8 py-14 md:px-16 md:py-20">
        {/* Global Toast Banner */}
        {toast && (
          <div
            role="status"
            className={`animate-editorial-in mb-10 flex items-center justify-between gap-4 border-l-4 px-6 py-4 text-sm ${
              toast.type === 'success'
                ? 'border-[#D4AF37] bg-[#1A1A1A] text-[#F9F8F6]'
                : 'border-[#1A1A1A] bg-[#EBE5DE] text-[#1A1A1A]'
            }`}
          >
            <span>{toast.text}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="p-1 opacity-70 transition-opacity duration-300 hover:opacity-100"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </div>
        )}

        {/* Booking Confirmation Banner */}
        {confirmedBooking && (
          <div className="animate-editorial-in mb-10 flex flex-wrap items-center justify-between gap-6 border-t-4 border-[#D4AF37] bg-[#1A1A1A] p-8 text-[#F9F8F6] shadow-[0_8px_32px_rgba(0,0,0,0.12)]">
            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#D4AF37]">
                Reservation Confirmed
              </p>
              <p className="mt-2 font-editorial text-2xl font-normal">
                Booking ID:{' '}
                <span className="font-mono text-xl text-[#D4AF37]">
                  {confirmedBooking.id}
                </span>
              </p>
              <p className="mt-1 text-xs text-[#EBE5DE]/75">
                {confirmedBooking.skillTitle} · {confirmedBooking.creditCost}{' '}
                credits debited from your wallet.
              </p>
            </div>
            <div className="flex items-center gap-4">
              <EditorialButton
                variant="secondary"
                size="sm"
                className="border-[#F9F8F6] text-[#F9F8F6] hover:bg-[#F9F8F6] hover:text-[#1A1A1A]"
                onClick={() => {
                  setConfirmedBooking(null);
                  setActiveTab('sessions');
                }}
              >
                View in My Sessions
              </EditorialButton>
              <button
                type="button"
                onClick={() => setConfirmedBooking(null)}
                className="p-1 text-[#EBE5DE]/70 hover:text-[#F9F8F6]"
                aria-label="Close confirmation"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>
          </div>
        )}

        {activeTab === 'marketplace' && (
          <MarketplaceView
            offers={state.offers}
            members={state.members}
            activeMemberId={activeMember.id}
            onSelectOffer={(offer) => setSelectedOffer(offer)}
            onSelfBookAttempt={() =>
              setToast({
                type: 'error',
                text: 'You cannot book your own skill offer.',
              })
            }
          />
        )}

        {activeTab === 'wallet' && (
          <WalletView member={activeMember} ledger={state.ledger} />
        )}

        {activeTab === 'sessions' && (
          <MySessionsView
            bookings={state.bookings}
            members={state.members}
            activeMemberId={activeMember.id}
            onCancelBooking={handleCancelBooking}
            onRateBooking={handleRateBooking}
            onGoToMarketplace={() => setActiveTab('marketplace')}
          />
        )}

        {activeTab === 'booking' && (
          <SessionBookingView
            state={state}
            initialOfferId={selectedOffer?.id}
            onBookSuccess={(nextState, booking) => {
              setState(nextState);
              setConfirmedBooking(booking);
              setToast({
                type: 'success',
                text: `Booked "${booking.skillTitle}"! Booking ID: ${booking.id}`,
              });
            }}
          />
        )}

        {activeTab === 'mentor' && (
          <MentorDeskView
            activeMember={activeMember}
            members={state.members}
            bookings={state.bookings}
            onCreateOffer={handleCreateOffer}
            onCompleteBooking={handleCompleteBooking}
          />
        )}
      </main>

      {selectedOffer && (
        <SlotPickerModal
          offer={selectedOffer}
          mentor={state.members.find((m) => m.id === selectedOffer.mentorId)}
          learnerBalance={getMemberBalance(state.ledger, activeMember.id)}
          onClose={() => setSelectedOffer(null)}
          onConfirmBook={handleConfirmBook}
        />
      )}
    </div>
  );
}

export default App;
