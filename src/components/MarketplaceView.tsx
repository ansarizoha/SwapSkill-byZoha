import { useMemo, useState } from 'react';
import {
  getAverageRating,
  getOpenFutureSlots,
} from '../services/skillSwapEngine';
import type { Level, Member, SkillOffer } from '../types/skillSwap';
import {
  EditorialButton,
  EditorialCard,
  EditorialInput,
  EditorialSelect,
} from './ui/EditorialPrimitives';

type SortOption = 'cost-asc' | 'cost-desc' | 'rating-desc';

interface MarketplaceViewProps {
  offers: SkillOffer[];
  members: Member[];
  activeMemberId: string;
  onSelectOffer: (offer: SkillOffer) => void;
  onSelfBookAttempt: () => void;
}

export function MarketplaceView({
  offers,
  members,
  activeMemberId,
  onSelectOffer,
  onSelfBookAttempt,
}: MarketplaceViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [levelFilter, setLevelFilter] = useState<'All' | Level>('All');
  const [sortBy, setSortBy] = useState<SortOption>('cost-asc');

  const memberMap = useMemo(() => {
    const map = new Map<string, Member>();
    members.forEach((m) => map.set(m.id, m));
    return map;
  }, [members]);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(offers.map((o) => o.category))).sort();
    return ['All', ...unique];
  }, [offers]);

  const filteredOffers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return offers
      .filter((offer) => {
        const mentorName =
          memberMap.get(offer.mentorId)?.name.toLowerCase() ?? '';
        const matchesSearch =
          !q ||
          offer.title.toLowerCase().includes(q) ||
          mentorName.includes(q);
        const matchesCategory =
          categoryFilter === 'All' || offer.category === categoryFilter;
        const matchesLevel =
          levelFilter === 'All' || offer.level === levelFilter;
        return matchesSearch && matchesCategory && matchesLevel;
      })
      .sort((a, b) => {
        if (sortBy === 'cost-asc') return a.creditCost - b.creditCost;
        if (sortBy === 'cost-desc') return b.creditCost - a.creditCost;
        const avgA = getAverageRating(a.ratings) ?? 0;
        const avgB = getAverageRating(b.ratings) ?? 0;
        return avgB - avgA;
      });
  }, [offers, memberMap, searchQuery, categoryFilter, levelFilter, sortBy]);

  const clearFilters = () => {
    setSearchQuery('');
    setCategoryFilter('All');
    setLevelFilter('All');
    setSortBy('cost-asc');
  };

  return (
    <section aria-labelledby="marketplace-heading" className="space-y-16">
      {/* Asymmetric Editorial Hero Header */}
      <div className="grid grid-cols-1 gap-8 border-b border-[#1A1A1A]/15 pb-12 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <div className="flex items-center gap-4">
            <span className="h-px w-8 bg-[#1A1A1A] md:w-12" />
            <span className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#6C6863]">
              Peer Exchange · Curated Catalogue
            </span>
          </div>
          <h1
            id="marketplace-heading"
            className="mt-6 font-editorial text-5xl font-light leading-[0.95] tracking-tight text-[#1A1A1A] sm:text-6xl lg:text-7xl"
          >
            Skill <span className="italic text-[#D4AF37]">Marketplace</span>
          </h1>
        </div>

        <div className="lg:col-span-5 lg:pl-8">
          <p className="text-base leading-relaxed text-[#6C6863]">
            <span className="float-left mr-3 font-editorial text-5xl leading-[0.8] text-[#1A1A1A]">
              E
            </span>
            xchange knowledge without currency. Every session is settled
            strictly through your time-credit ledger—teach what you master,
            reserve what you seek.
          </p>
          <p className="mt-4 text-[10px] font-medium uppercase tracking-[0.25em] text-[#1A1A1A]">
            Showing {filteredOffers.length} of {offers.length} Curated Offers
          </p>
        </div>
      </div>

      {/* Underline-Only Search, Filter, and Sort Controls */}
      <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label
            htmlFor="marketplace-search"
            className="block text-[10px] font-medium uppercase tracking-[0.3em] text-[#6C6863]"
          >
            Search
          </label>
          <EditorialInput
            id="marketplace-search"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Skill or mentor name..."
          />
        </div>

        <div>
          <label
            htmlFor="filter-category"
            className="block text-[10px] font-medium uppercase tracking-[0.3em] text-[#6C6863]"
          >
            Category
          </label>
          <EditorialSelect
            id="filter-category"
            aria-label="Filter by Category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </EditorialSelect>
        </div>

        <div>
          <label
            htmlFor="filter-level"
            className="block text-[10px] font-medium uppercase tracking-[0.3em] text-[#6C6863]"
          >
            Level
          </label>
          <EditorialSelect
            id="filter-level"
            aria-label="Filter by Level"
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value as 'All' | Level)}
          >
            <option value="All">All Levels</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </EditorialSelect>
        </div>

        <div>
          <label
            htmlFor="sort-offers"
            className="block text-[10px] font-medium uppercase tracking-[0.3em] text-[#6C6863]"
          >
            Sort By
          </label>
          <EditorialSelect
            id="sort-offers"
            aria-label="Sort Offers"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
          >
            <option value="cost-asc">Credit Cost: Low to High</option>
            <option value="cost-desc">Credit Cost: High to Low</option>
            <option value="rating-desc">Average Rating: High to Low</option>
          </EditorialSelect>
        </div>
      </div>

      {/* Offer Grid */}
      {filteredOffers.length === 0 ? (
        <div className="border-t border-[#1A1A1A] py-16 text-left">
          <p className="font-editorial text-2xl text-[#1A1A1A]">
            No matching skill offers found.
          </p>
          <p className="mt-2 text-sm text-[#6C6863]">
            Adjust your search criteria or reset all filters to view the full
            catalogue.
          </p>
          <div className="mt-6">
            <EditorialButton variant="secondary" size="sm" onClick={clearFilters}>
              Clear All Filters
            </EditorialButton>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-3">
          {filteredOffers.map((offer) => {
            const mentor = memberMap.get(offer.mentorId);
            const openSlots = getOpenFutureSlots(offer);
            const isFullyBooked = openSlots.length === 0;
            const isOwnOffer = offer.mentorId === activeMemberId;
            const avgRating = getAverageRating(offer.ratings);

            return (
              <EditorialCard
                key={offer.id}
                featured={isOwnOffer}
                className="flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-[10px] font-medium uppercase tracking-[0.25em] text-[#6C6863]">
                    <span>{offer.category}</span>
                    <span>{offer.level}</span>
                  </div>

                  <h2 className="mt-4 font-editorial text-2xl font-normal leading-snug text-[#1A1A1A]">
                    {offer.title}
                  </h2>

                  <div className="mt-3 flex items-center gap-3 text-sm text-[#6C6863]">
                    <span>{mentor?.name ?? 'Unknown Mentor'}</span>
                    {isOwnOffer && (
                      <span className="border-b border-[#D4AF37] text-[10px] font-medium uppercase tracking-[0.2em] text-[#1A1A1A]">
                        Your Offer
                      </span>
                    )}
                  </div>

                  <div className="mt-8 grid grid-cols-3 gap-4 border-t border-[#1A1A1A]/15 pt-5 text-xs">
                    <div>
                      <span className="block text-[10px] uppercase tracking-[0.2em] text-[#6C6863]">
                        Duration
                      </span>
                      <span className="mt-1 block font-medium text-[#1A1A1A]">
                        {offer.duration} min
                      </span>
                    </div>

                    <div>
                      <span className="block text-[10px] uppercase tracking-[0.2em] text-[#6C6863]">
                        Cost
                      </span>
                      <span className="mt-1 block font-medium text-[#1A1A1A]">
                        {offer.creditCost} cr
                      </span>
                    </div>

                    <div>
                      <span className="block text-[10px] uppercase tracking-[0.2em] text-[#6C6863]">
                        Rating
                      </span>
                      <span className="mt-1 block font-medium text-[#1A1A1A]">
                        {avgRating !== null
                          ? `${avgRating} (${offer.ratings.length})`
                          : 'New'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-8 flex items-center justify-between border-t border-[#1A1A1A]/15 pt-5">
                  <span
                    className={`text-[10px] font-medium uppercase tracking-[0.25em] ${
                      isFullyBooked ? 'text-[#6C6863]' : 'text-[#1A1A1A]'
                    }`}
                  >
                    {isFullyBooked
                      ? 'Fully Booked'
                      : `${openSlots.length} open ${openSlots.length === 1 ? 'slot' : 'slots'}`}
                  </span>

                  {isOwnOffer ? (
                    <EditorialButton
                      variant="secondary"
                      size="sm"
                      onClick={onSelfBookAttempt}
                    >
                      Your Offer
                    </EditorialButton>
                  ) : (
                    <EditorialButton
                      variant="primary"
                      size="sm"
                      disabled={isFullyBooked}
                      onClick={() => onSelectOffer(offer)}
                    >
                      {isFullyBooked ? 'Fully Booked' : 'Book Session'}
                    </EditorialButton>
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
