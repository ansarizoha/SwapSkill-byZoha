import { Download } from 'lucide-react';
import { getMemberBalance } from '../services/skillSwapEngine';
import type { LedgerEntry, LedgerType, Member } from '../types/skillSwap';
import { formatDateTime } from '../utils/formatters';
import { EditorialButton, EditorialCard } from './ui/EditorialPrimitives';

interface WalletViewProps {
  member: Member;
  ledger: LedgerEntry[];
}

const LEDGER_LABELS: Record<LedgerType, string> = {
  STARTING_BALANCE: 'Starting Balance',
  BOOKING_DEBIT: 'Booking',
  CANCELLATION_REFUND: 'Refund',
  MENTOR_EARNING: 'Earning',
};

export function WalletView({ member, ledger }: WalletViewProps) {
  const memberEntries = ledger
    .filter((entry) => entry.memberId === member.id)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const ledgerNet = memberEntries.reduce((sum, e) => sum + e.amount, 0);
  const liveBalance = getMemberBalance(ledger, member.id);

  const totalEarned = memberEntries
    .filter((e) => e.type === 'MENTOR_EARNING')
    .reduce((sum, e) => sum + e.amount, 0);

  const totalSpent = memberEntries
    .filter((e) => e.type === 'BOOKING_DEBIT')
    .reduce((sum, e) => sum + Math.abs(e.amount), 0);

  const handleExportCsv = () => {
    const header = ['Date', 'Type', 'Amount', 'Booking ID', 'Note'];
    const rows = memberEntries.map((e) => [
      e.date,
      LEDGER_LABELS[e.type],
      String(e.amount),
      e.bookingId ?? '',
      `"${e.note.replace(/"/g, '""')}"`,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `skillswap-ledger-${member.id}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section aria-labelledby="wallet-heading" className="space-y-16">
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-[#1A1A1A]/15 pb-12">
        <div>
          <div className="flex items-center gap-4">
            <span className="h-px w-8 bg-[#1A1A1A] md:w-12" />
            <span className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#6C6863]">
              Ledger Reconciliation · {member.name}
            </span>
          </div>
          <h1
            id="wallet-heading"
            className="mt-6 font-editorial text-5xl font-light leading-[0.95] tracking-tight text-[#1A1A1A] sm:text-6xl"
          >
            Credit <span className="italic text-[#D4AF37]">Wallet</span>
          </h1>
        </div>

        <EditorialButton
          variant="secondary"
          size="sm"
          onClick={handleExportCsv}
          disabled={memberEntries.length === 0}
        >
          <Download className="h-3.5 w-3.5" strokeWidth={1.5} />
          Export CSV
        </EditorialButton>
      </div>

      {/* Inverted Dark Editorial Summary + Light Cards */}
      <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
        <div className="bg-[#1A1A1A] p-8 text-[#F9F8F6] shadow-[0_8px_32px_rgba(0,0,0,0.12)] md:col-span-6 md:p-10">
          <span className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#EBE5DE]/70">
            Live Balance
          </span>
          <p className="mt-4 font-editorial text-5xl font-light text-[#F9F8F6]">
            {liveBalance}{' '}
            <span className="text-2xl italic text-[#D4AF37]">credits</span>
          </p>
          <p className="mt-4 text-xs text-[#EBE5DE]/70">
            10 credits + ({ledgerNet >= 0 ? `+${ledgerNet}` : ledgerNet} ledger
            sum) = {liveBalance} credits
          </p>
        </div>

        <EditorialCard className="md:col-span-3">
          <span className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#6C6863]">
            Mentor Earnings
          </span>
          <p className="mt-4 font-editorial text-4xl font-light text-[#1A1A1A]">
            +{totalEarned} <span className="text-lg text-[#6C6863]">cr</span>
          </p>
          <p className="mt-4 text-xs text-[#6C6863]">
            Credited upon session completion
          </p>
        </EditorialCard>

        <EditorialCard className="md:col-span-3">
          <span className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#6C6863]">
            Total Booked Spend
          </span>
          <p className="mt-4 font-editorial text-4xl font-light text-[#1A1A1A]">
            -{totalSpent} <span className="text-lg text-[#6C6863]">cr</span>
          </p>
          <p className="mt-4 text-xs text-[#6C6863]">
            Debited when booking a session
          </p>
        </EditorialCard>
      </div>

      {/* Transaction Ledger Table */}
      <div className="border-t border-[#1A1A1A] pt-8">
        <h2 className="font-editorial text-2xl font-normal text-[#1A1A1A]">
          Transaction <span className="italic text-[#D4AF37]">Ledger</span>
        </h2>

        {memberEntries.length === 0 ? (
          <p className="mt-6 text-sm italic text-[#6C6863]">
            Starting balance: 10 credits. No transactions recorded yet.
          </p>
        ) : (
          <div className="mt-6 overflow-x-auto">
            <table className="min-w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#1A1A1A] text-[10px] font-medium uppercase tracking-[0.25em] text-[#6C6863]">
                  <th className="py-4 pr-6">Date / Time</th>
                  <th className="py-4 pr-6">Type</th>
                  <th className="py-4 pr-6">Amount</th>
                  <th className="py-4 pr-6">Booking ID</th>
                  <th className="py-4">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1A1A1A]/10">
                {memberEntries.map((entry) => {
                  const isPositive = entry.amount >= 0;
                  return (
                    <tr
                      key={entry.id}
                      className="transition-colors duration-500 hover:bg-[#EBE5DE]/40"
                    >
                      <td className="whitespace-nowrap py-4 pr-6 text-xs text-[#6C6863]">
                        {formatDateTime(entry.date)}
                      </td>
                      <td className="whitespace-nowrap py-4 pr-6 text-[10px] font-medium uppercase tracking-[0.2em] text-[#1A1A1A]">
                        {LEDGER_LABELS[entry.type]}
                      </td>
                      <td
                        className={`whitespace-nowrap py-4 pr-6 font-medium ${
                          isPositive ? 'text-emerald-800' : 'text-rose-800'
                        }`}
                      >
                        {isPositive ? `+${entry.amount}` : entry.amount} cr
                      </td>
                      <td className="whitespace-nowrap py-4 pr-6 font-mono text-xs text-[#6C6863]">
                        {entry.bookingId ?? '—'}
                      </td>
                      <td className="py-4 text-[#1A1A1A]">{entry.note}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
