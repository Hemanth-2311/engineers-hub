import React, { useMemo, useState } from 'react';
import { ExternalLink, ShieldCheck } from 'lucide-react';
import type { AutoTrackOptions } from '../lib/autoTrack';
import {
  isOfferExpired,
  OFFER_CATEGORIES,
  OFFER_PRO_TIPS,
  OFFERS_LIST,
  type OfferCategory,
} from '../lib/data';
import { safeExternalUrl } from '../lib/safeUrl';
import type { AppState } from '../types';
import { LiquidHeartButton, TabPillGlide } from './Interactions';

export const OffersTab: React.FC<{
  state: AppState;
  query: string;
  onToggleSave: (offerId: string) => void;
  onLogActivity?: (opts: AutoTrackOptions, extra?: { silent?: boolean }) => void;
}> = ({ state, query, onToggleSave, onLogActivity }) => {
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'saved' | 'expired'>('active');
  const [category, setCategory] = useState<'All' | OfferCategory>('All');
  const q = query.trim().toLowerCase();

  const { activeCount, expiredCount, categoryCounts } = useMemo(() => {
    let active = 0;
    let expired = 0;
    const counts: Record<string, number> = {};
    for (const o of OFFERS_LIST) {
      if (isOfferExpired(o.validTill)) expired += 1;
      else active += 1;
      counts[o.category] = (counts[o.category] || 0) + 1;
    }
    return { activeCount: active, expiredCount: expired, categoryCounts: counts };
  }, []);

  const items = useMemo(() => {
    return OFFERS_LIST.filter((o) => {
      const expired = isOfferExpired(o.validTill);
      if (statusFilter === 'active' && expired) return false;
      if (statusFilter === 'expired' && !expired) return false;
      if (statusFilter === 'saved' && !state.savedOffers.includes(o.id)) return false;
      if (category !== 'All' && o.category !== category) return false;
      if (q) {
        const hay = `${o.title} ${o.provider} ${o.perk} ${o.category} ${o.verify} ${o.tip || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [statusFilter, category, state.savedOffers, q]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">India Student Offers</h1>
          <p className="text-sm eh-muted">
            {activeCount} active programs across {OFFER_CATEGORIES.length} categories — software, AI, cloud, CAD, travel, laptops &amp; scholarships.
          </p>
        </div>
        <span className="text-xs font-mono tabular-nums eh-muted whitespace-nowrap">
          {items.length} shown · {expiredCount} expired
        </span>
      </div>

      <TabPillGlide
        value={statusFilter}
        onChange={setStatusFilter}
        className="max-w-md"
        options={[
          { id: 'active', label: 'Active' },
          { id: 'all', label: 'All' },
          { id: 'saved', label: `Saved (${state.savedOffers.length})` },
          { id: 'expired', label: 'Expired' },
        ]}
      />

      <div
        role="tablist"
        aria-label="Filter offers by category"
        className="flex items-center gap-1.5 overflow-x-auto sm:flex-wrap pb-1 eh-no-scrollbar"
      >
        <button
          type="button"
          role="tab"
          aria-selected={category === 'All'}
          onClick={() => setCategory('All')}
          className={`shrink-0 h-8 px-3 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer transition-colors border ${
            category === 'All'
              ? 'eh-accent-bg border-transparent'
              : 'eh-card eh-muted hover:text-[var(--eh-text)]'
          }`}
        >
          All · {OFFERS_LIST.length}
        </button>
        {OFFER_CATEGORIES.map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setCategory(cat)}
              className={`shrink-0 h-8 px-3 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer transition-colors border ${
                active
                  ? 'eh-accent-bg border-transparent'
                  : 'eh-card eh-muted hover:text-[var(--eh-text)]'
              }`}
            >
              {cat} · {categoryCounts[cat] || 0}
            </button>
          );
        })}
      </div>

      {items.length === 0 ? (
        <div className="eh-card rounded-xl p-10 text-center space-y-2">
          <p className="text-sm eh-muted">No student offers match this filter.</p>
          <button
            type="button"
            onClick={() => {
              setStatusFilter('active');
              setCategory('All');
            }}
            className="text-xs font-semibold eh-accent-text hover:underline cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {items.map((o) => {
            const expired = isOfferExpired(o.validTill);
            const isOngoing = o.validTill.toLowerCase() === 'ongoing';
            const saved = state.savedOffers.includes(o.id);
            const href = safeExternalUrl(o.link) || '#';

            return (
              <article
                key={o.id}
                className={`eh-card eh-card-hover rounded-xl p-5 flex flex-col justify-between gap-4 ${
                  expired ? 'opacity-55' : ''
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 space-y-0.5">
                      <p className="text-xs eh-muted">
                        {o.provider} · {o.category}
                      </p>
                      <h2 className="text-base font-semibold leading-snug">{o.title}</h2>
                    </div>
                    <LiquidHeartButton
                      saved={saved}
                      label={o.title}
                      onToggle={() => {
                        onToggleSave(o.id);
                        if (!saved && onLogActivity) {
                          onLogActivity(
                            {
                              category: 'prep',
                              label: `Saved offer: ${o.title}`,
                              detail: `${o.provider} · ${o.category}`,
                            },
                            { silent: true }
                          );
                        }
                      }}
                    />
                  </div>

                  <p className="text-sm eh-muted leading-relaxed">{o.perk}</p>

                  <div className="space-y-1 pt-0.5 text-xs eh-muted">
                    <p className="flex items-center gap-1.5">
                      <ShieldCheck size={13} className="shrink-0 eh-accent-text" />
                      <span>Verify: {o.verify}</span>
                    </p>
                    {o.tip && <p className="pl-[19px] leading-relaxed">Tip: {o.tip}</p>}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t eh-border gap-3">
                  <span
                    className={`text-xs font-mono tabular-nums ${
                      expired ? 'text-red-700 dark:text-red-400' : 'eh-muted'
                    }`}
                  >
                    {expired
                      ? `Expired · ${o.validTill}`
                      : isOngoing
                        ? 'Ongoing'
                        : `Valid till ${o.validTill}`}
                  </span>
                  {expired ? (
                    <span className="text-xs eh-muted">Closed</span>
                  ) : (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        onLogActivity?.(
                          {
                            category: 'prep',
                            label: `Checked offer: ${o.title}`,
                            detail: `${o.provider} · ${o.category}`,
                          },
                          { silent: true }
                        )
                      }
                      className="inline-flex items-center gap-1.5 text-xs font-semibold eh-accent-text hover:underline whitespace-nowrap"
                    >
                      Claim <ExternalLink size={12} />
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <section className="eh-card rounded-xl p-6 space-y-3">
        <div>
          <h2 className="text-base font-semibold">Student Claim Checklist</h2>
          <p className="text-xs eh-muted mt-0.5">
            Tips to verify eligibility across Indian colleges.
          </p>
        </div>
        <ol className="divide-y eh-border text-sm">
          {OFFER_PRO_TIPS.map((tip, idx) => (
            <li key={idx} className="py-2.5 flex gap-3 items-start leading-relaxed">
              <span className="font-mono text-xs eh-accent-text tabular-nums pt-0.5 shrink-0">
                0{idx + 1}
              </span>
              <span className="eh-muted">{tip}</span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
};
