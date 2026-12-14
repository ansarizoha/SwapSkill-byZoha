import type {
  Booking,
  Duration,
  LedgerEntry,
  Member,
  SkillOffer,
  SkillSwapState,
  TimeSlot,
} from '../types/skillSwap';

function addMinutes(base: Date, minutes: number): string {
  return new Date(base.getTime() + minutes * 60_000).toISOString();
}

function buildSlot(
  id: string,
  offerId: string,
  startIso: string,
  duration: Duration,
  isBooked = false,
): TimeSlot {
  const start = new Date(startIso);
  return {
    id,
    offerId,
    startTime: start.toISOString(),
    endTime: addMinutes(start, duration),
    isBooked,
  };
}

export function createSeedState(now: Date = new Date()): SkillSwapState {
  const members: Member[] = [
    {
      id: 'm-aarav',
      name: 'Aarav Sharma',
      avatarInitials: 'AS',
      bio: 'CS undergrad passionate about React, TypeScript, and clean architecture.',
    },
    {
      id: 'm-priya',
      name: 'Priya Nair',
      avatarInitials: 'PN',
      bio: 'Product design enthusiast & classical Carnatic vocalist.',
    },
    {
      id: 'm-rohan',
      name: 'Rohan Kulkarni',
      avatarInitials: 'RK',
      bio: 'Competitive programmer, Python mentor, and chess club captain.',
    },
    {
      id: 'm-meera',
      name: 'Meera Joshi',
      avatarInitials: 'MJ',
      bio: 'Bilingual tutor (Spanish & Hindi) and Figma systems designer.',
    },
    {
      id: 'm-kabir',
      name: 'Kabir Verma',
      avatarInitials: 'KV',
      bio: 'Acoustic guitarist, linear algebra TA, and aspiring full-stack dev.',
    },
  ];

  // Helper for relative future/past offsets from `now`
  const minsFromNow = (mins: number) => addMinutes(now, mins);
  const hoursFromNow = (hrs: number) => addMinutes(now, hrs * 60);

  const offers: SkillOffer[] = [
    {
      id: 'offer-1',
      mentorId: 'm-aarav',
      title: 'React & TypeScript Fundamentals',
      category: 'Programming',
      level: 'Beginner',
      duration: 60,
      creditCost: 2,
      ratings: [5, 5, 4],
      slots: [
        // Past/started slot for immediate Mentor Completion demo
        buildSlot('slot-1-past', 'offer-1', minsFromNow(-45), 60, true),
        buildSlot('slot-1-a', 'offer-1', hoursFromNow(5), 60, false),
        buildSlot('slot-1-b', 'offer-1', hoursFromNow(28), 60, false),
        buildSlot('slot-1-c', 'offer-1', hoursFromNow(52), 60, false),
      ],
    },
    {
      id: 'offer-2',
      mentorId: 'm-aarav',
      title: 'Git Workflows & Pull Request Reviews',
      category: 'Programming',
      level: 'Intermediate',
      duration: 30,
      creditCost: 1,
      ratings: [5, 4],
      slots: [
        buildSlot('slot-2-a', 'offer-2', hoursFromNow(6), 30, false),
        buildSlot('slot-2-b', 'offer-2', hoursFromNow(30), 30, false),
        buildSlot('slot-2-c', 'offer-2', hoursFromNow(76), 30, false),
      ],
    },
    {
      id: 'offer-3',
      mentorId: 'm-priya',
      title: 'Figma Auto-Layout & Component Systems',
      category: 'Design',
      level: 'Intermediate',
      duration: 60,
      creditCost: 3,
      ratings: [5, 5, 5],
      slots: [
        buildSlot('slot-3-a', 'offer-3', hoursFromNow(8), 60, false),
        buildSlot('slot-3-b', 'offer-3', hoursFromNow(32), 60, false),
        buildSlot('slot-3-c', 'offer-3', hoursFromNow(80), 60, false),
      ],
    },
    {
      id: 'offer-4',
      mentorId: 'm-priya',
      title: 'Color Theory & Accessible UI Contrast',
      category: 'Design',
      level: 'Beginner',
      duration: 30,
      creditCost: 2,
      ratings: [4, 5],
      slots: [
        buildSlot('slot-4-a', 'offer-4', hoursFromNow(10), 30, false),
        buildSlot('slot-4-b', 'offer-4', hoursFromNow(54), 30, false),
      ],
    },
    {
      id: 'offer-5',
      mentorId: 'm-rohan',
      title: 'Data Structures: Graphs & Dynamic Programming',
      category: 'Programming',
      level: 'Advanced',
      duration: 60,
      creditCost: 5,
      ratings: [5, 5, 4, 5],
      slots: [
        buildSlot('slot-5-a', 'offer-5', hoursFromNow(4), 60, false),
        buildSlot('slot-5-b', 'offer-5', hoursFromNow(48), 60, false),
        buildSlot('slot-5-c', 'offer-5', hoursFromNow(96), 60, false),
      ],
    },
    {
      id: 'offer-6',
      mentorId: 'm-rohan',
      title: 'Python Scripting & Automation',
      category: 'Programming',
      level: 'Beginner',
      duration: 30,
      creditCost: 2,
      ratings: [4, 4, 5],
      slots: [
        buildSlot('slot-6-a', 'offer-6', hoursFromNow(12), 30, false),
        buildSlot('slot-6-b', 'offer-6', hoursFromNow(36), 30, false),
        buildSlot('slot-6-c', 'offer-6', hoursFromNow(108), 30, false),
      ],
    },
    {
      id: 'offer-7',
      mentorId: 'm-meera',
      title: 'Conversational Spanish for Beginners',
      category: 'Languages',
      level: 'Beginner',
      duration: 30,
      creditCost: 2,
      ratings: [5, 5],
      slots: [
        buildSlot('slot-7-a', 'offer-7', hoursFromNow(7), 30, false),
        buildSlot('slot-7-b', 'offer-7', hoursFromNow(31), 30, false),
        buildSlot('slot-7-c', 'offer-7', hoursFromNow(120), 30, false),
      ],
    },
    {
      id: 'offer-8',
      mentorId: 'm-meera',
      title: 'Technical Writing & Resume Polishing',
      category: 'Academics',
      level: 'Intermediate',
      duration: 30,
      creditCost: 2,
      ratings: [4, 5, 4],
      slots: [
        buildSlot('slot-8-a', 'offer-8', hoursFromNow(14), 30, false),
        buildSlot('slot-8-b', 'offer-8', hoursFromNow(62), 30, false),
      ],
    },
    {
      id: 'offer-9',
      mentorId: 'm-kabir',
      title: 'Acoustic Guitar Fingerpicking Basics',
      category: 'Music',
      level: 'Beginner',
      duration: 60,
      creditCost: 3,
      ratings: [5, 4, 5],
      slots: [
        buildSlot('slot-9-a', 'offer-9', hoursFromNow(9), 60, false),
        buildSlot('slot-9-b', 'offer-9', hoursFromNow(56), 60, false),
        buildSlot('slot-9-c', 'offer-9', hoursFromNow(132), 60, false),
      ],
    },
    {
      id: 'offer-10',
      mentorId: 'm-kabir',
      title: 'Linear Algebra: Eigenvalues & Transformations',
      category: 'Academics',
      level: 'Intermediate',
      duration: 60,
      creditCost: 4,
      ratings: [5, 5],
      slots: [
        buildSlot('slot-10-a', 'offer-10', hoursFromNow(18), 60, false),
        buildSlot('slot-10-b', 'offer-10', hoursFromNow(72), 60, false),
        buildSlot('slot-10-c', 'offer-10', hoursFromNow(144), 60, false),
      ],
    },
    {
      id: 'offer-11',
      mentorId: 'm-priya',
      title: 'Vocal Warmups & Pitch Control',
      category: 'Music',
      level: 'Beginner',
      duration: 30,
      creditCost: 1,
      ratings: [],
      slots: [
        buildSlot('slot-11-a', 'offer-11', hoursFromNow(20), 30, false),
        buildSlot('slot-11-b', 'offer-11', hoursFromNow(84), 30, false),
      ],
    },
    {
      id: 'offer-12',
      mentorId: 'm-aarav',
      title: 'System Design Interview Prep',
      category: 'Programming',
      level: 'Advanced',
      duration: 60,
      creditCost: 5,
      ratings: [5, 4, 5],
      slots: [
        buildSlot('slot-12-a', 'offer-12', hoursFromNow(24), 60, false),
        buildSlot('slot-12-b', 'offer-12', hoursFromNow(90), 60, false),
        buildSlot('slot-12-c', 'offer-12', hoursFromNow(150), 60, false),
      ],
    },
    {
      id: 'offer-13',
      mentorId: 'm-meera',
      title: 'UI/UX Rapid Wireframing Sprint',
      category: 'Design',
      level: 'Advanced',
      duration: 60,
      creditCost: 3,
      ratings: [5, 4],
      // Fully booked offer (0 open future slots) to showcase Fully Booked state
      slots: [
        buildSlot('slot-13-a', 'offer-13', hoursFromNow(1), 60, true),
        buildSlot('slot-13-b', 'offer-13', hoursFromNow(26), 60, true),
      ],
    },
  ];

  const seedCreatedAt = minsFromNow(-120);

  const bookings: Booking[] = [
    {
      id: 'SS-2026-SEED1',
      offerId: 'offer-1',
      slotId: 'slot-1-past',
      learnerId: 'm-kabir',
      mentorId: 'm-aarav',
      skillTitle: 'React & TypeScript Fundamentals',
      startTime: offers[0].slots[0].startTime,
      endTime: offers[0].slots[0].endTime,
      creditCost: 2,
      status: 'Booked',
      createdAt: seedCreatedAt,
    },
    {
      id: 'SS-2026-SEED2',
      offerId: 'offer-13',
      slotId: 'slot-13-a',
      learnerId: 'm-rohan',
      mentorId: 'm-meera',
      skillTitle: 'UI/UX Rapid Wireframing Sprint',
      startTime: offers[12].slots[0].startTime,
      endTime: offers[12].slots[0].endTime,
      creditCost: 3,
      status: 'Booked',
      createdAt: seedCreatedAt,
    },
    {
      id: 'SS-2026-SEED3',
      offerId: 'offer-13',
      slotId: 'slot-13-b',
      learnerId: 'm-priya',
      mentorId: 'm-meera',
      skillTitle: 'UI/UX Rapid Wireframing Sprint',
      startTime: offers[12].slots[1].startTime,
      endTime: offers[12].slots[1].endTime,
      creditCost: 3,
      status: 'Booked',
      createdAt: seedCreatedAt,
    },
  ];

  const ledger: LedgerEntry[] = [
    {
      id: 'led-seed-1',
      memberId: 'm-kabir',
      type: 'BOOKING_DEBIT',
      amount: -2,
      date: seedCreatedAt,
      bookingId: 'SS-2026-SEED1',
      note: 'Booked: React & TypeScript Fundamentals',
    },
    {
      id: 'led-seed-2',
      memberId: 'm-rohan',
      type: 'BOOKING_DEBIT',
      amount: -3,
      date: seedCreatedAt,
      bookingId: 'SS-2026-SEED2',
      note: 'Booked: UI/UX Rapid Wireframing Sprint',
    },
    {
      id: 'led-seed-3',
      memberId: 'm-priya',
      type: 'BOOKING_DEBIT',
      amount: -3,
      date: seedCreatedAt,
      bookingId: 'SS-2026-SEED3',
      note: 'Booked: UI/UX Rapid Wireframing Sprint',
    },
  ];

  return {
    members,
    offers,
    bookings,
    ledger,
    activeMemberId: members[0].id,
  };
}
