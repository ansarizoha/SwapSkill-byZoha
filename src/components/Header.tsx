import { RotateCcw } from 'lucide-react';
import { APP_CONFIG } from '../config';
import { getMemberBalance } from '../services/skillSwapEngine';
import type { LedgerEntry, Member } from '../types/skillSwap';

export type NavTab = 'marketplace' | 'wallet' | 'sessions' | 'booking' | 'mentor';

interface HeaderProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  members: Member[];
  activeMemberId: string;
  onMemberChange: (memberId: string) => void;
  ledger: LedgerEntry[];
  activeBookingsCount: number;
  incomingBookingsCount: number;
  onResetDemo: () => void;
}

export function Header({
  activeTab,
  onTabChange,
  members,
  activeMemberId,
  onMemberChange,
  ledger,
  activeBookingsCount,
  incomingBookingsCount,
  onResetDemo,
}: HeaderProps) {
  const activeBalance = getMemberBalance(ledger, activeMemberId);

  const navItems: {
    id: NavTab;
    label: string;
    badge?: number;
  }[] = [
    { id: 'marketplace', label: 'Marketplace' },
    { id: 'wallet', label: 'Credit Wallet' },
    {
      id: 'sessions',
      label: 'My Sessions',
      badge: activeBookingsCount > 0 ? activeBookingsCount : undefined,
    },
    { id: 'booking', label: 'Session Booking' },
    {
      id: 'mentor',
      label: 'Mentor Desk',
      badge: incomingBookingsCount > 0 ? incomingBookingsCount : undefined,
    },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-[#1A1A1A]/15 bg-[#F9F8F6]/95 backdrop-blur-xs">
      <div className="mx-auto max-w-[1600px] px-8 md:px-16">
        {/* Top Editorial Masthead Row */}
        <div className="flex flex-wrap items-center justify-between gap-6 border-b border-[#1A1A1A]/10 py-5">
          <div className="flex flex-wrap items-baseline gap-4">
            <span className="font-editorial text-2xl font-normal tracking-tight text-[#1A1A1A] sm:text-3xl">
              {APP_CONFIG.appName}
            </span>
            <span className="hidden h-px w-8 bg-[#1A1A1A]/40 sm:inline-block" />
            <span className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#6C6863]">
              Enrollment Number: {APP_CONFIG.rollNumber}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            {/* Live Ledger Balance */}
            <div
              className="flex items-center gap-2 border-b border-[#D4AF37] pb-1 text-xs uppercase tracking-[0.2em] text-[#1A1A1A]"
              title="Live balance computed from ledger"
            >
              <span className="text-[#6C6863]">Balance</span>
              <span className="font-semibold text-[#1A1A1A]">
                {activeBalance} credits
              </span>
            </div>

            {/* Demo Member Switcher (Underline Only) */}
            <label className="flex items-center gap-2 border-b border-[#1A1A1A] pb-1 text-xs">
              <span className="text-[10px] uppercase tracking-[0.25em] text-[#6C6863]">
                Member
              </span>
              <select
                aria-label="Switch Demo Member"
                value={activeMemberId}
                onChange={(e) => onMemberChange(e.target.value)}
                className="bg-transparent pr-2 font-medium text-[#1A1A1A] transition-colors duration-500 focus-visible:text-[#D4AF37] focus-visible:outline-none"
              >
                {members.map((m) => {
                  const bal = getMemberBalance(ledger, m.id);
                  return (
                    <option key={m.id} value={m.id}>
                      {m.name} ({bal} cr)
                    </option>
                  );
                })}
              </select>
            </label>

            {/* Reset Demo Data */}
            <button
              type="button"
              onClick={onResetDemo}
              className="inline-flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.25em] text-[#6C6863] transition-colors duration-500 hover:text-[#D4AF37] focus-visible:ring-1 focus-visible:ring-[#1A1A1A] focus-visible:outline-none"
              title="Restore initial seeded data"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Reset Demo</span>
            </button>
          </div>
        </div>

        {/* Navigation Row */}
        <nav
          aria-label="Primary Navigation"
          className="-mb-px flex gap-8 overflow-x-auto py-1"
        >
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`inline-flex shrink-0 items-center gap-2 border-b-2 py-3.5 text-xs font-medium uppercase tracking-[0.22em] transition-colors duration-500 focus-visible:outline-none ${
                  isActive
                    ? 'border-[#D4AF37] text-[#1A1A1A]'
                    : 'border-transparent text-[#6C6863] hover:text-[#D4AF37]'
                }`}
              >
                <span>{item.label}</span>
                {item.badge !== undefined && (
                  <span className="bg-[#1A1A1A] px-1.5 py-0.5 text-[10px] font-medium tracking-normal text-[#F9F8F6]">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
