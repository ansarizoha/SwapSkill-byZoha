export type Level = 'Beginner' | 'Intermediate' | 'Advanced';
export type Duration = 30 | 60;
export type SessionStatus = 'Booked' | 'Completed' | 'Cancelled';
export type LedgerType =
  | 'STARTING_BALANCE'
  | 'BOOKING_DEBIT'
  | 'CANCELLATION_REFUND'
  | 'MENTOR_EARNING';

export interface Member {
  id: string;
  name: string;
  avatarInitials: string;
  bio: string;
}

export interface TimeSlot {
  id: string;
  offerId: string;
  startTime: string; // ISO string
  endTime: string;   // ISO string (startTime + duration)
  isBooked: boolean; // True only while an active 'Booked' session holds it
}

export interface SkillOffer {
  id: string;
  mentorId: string;
  title: string;
  category: string;
  level: Level;
  duration: Duration; // 30 or 60 minutes
  creditCost: number; // Integer: 1 to 5
  slots: TimeSlot[];
  ratings: number[];  // Array of 1-5 integer ratings
}

export interface Booking {
  id: string;         // Unique booking ID (e.g., "SS-2026-8F4A")
  offerId: string;
  slotId: string;
  learnerId: string;
  mentorId: string;
  skillTitle: string;
  startTime: string;  // ISO string
  endTime: string;    // ISO string
  creditCost: number;
  status: SessionStatus;
  rating?: number;    // 1-5, set only once when status === 'Completed'
  createdAt: string;
}

export interface LedgerEntry {
  id: string;
  memberId: string;
  type: LedgerType;
  amount: number;     // +10, -cost, +refund, +cost
  date: string;       // ISO string
  bookingId?: string; // Reference to related booking
  note: string;
}

export interface SkillSwapState {
  members: Member[];
  offers: SkillOffer[];
  bookings: Booking[];
  ledger: LedgerEntry[];
  activeMemberId: string;
}

export type EngineResult<T = object> =
  | ({ ok: true; state: SkillSwapState } & T)
  | { ok: false; error: string };
