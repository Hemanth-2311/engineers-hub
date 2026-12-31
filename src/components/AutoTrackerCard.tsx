import React, { useMemo, useState } from 'react';
import { computeAutoTrackStats } from '../lib/autoTrack';
import type { ActivityCategory, AppState } from '../types';
import { TabPillGlide } from './Interactions';

const CATEGORY_LABEL: Record<ActivityCategory, string> = {
  study: 'Study',
  prep: 'Prep',
  placement: 'Placement',
};

export const AutoTrackerCard: React.FC<{
  state: AppState;
  onToggleAutoTasks: () => void;
  onClearLog: () => void;
}> = ({ state, onToggleAutoTasks, onClearLog }) => {
  const [filter, setFilter] = useState<'all' | ActivityCategory>('all');
  const stats = useMemo(() => computeAutoTrackStats(state.activityLog), [state.activityLog]);

  const rows = useMemo(
    () =>
      state.activityLog
        .filter((item) => filter === 'all' || item.category === filter)
        .slice(0, 8),
    [state.activityLog, filter]
  );

  return (
    <section id="eh-tracker" className="eh-card rounded-xl p-6 space-y-5 scroll-mt-20">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold">Tracker</h2>
          <p className="text-xs eh-muted mt-0.5">
            Track your study sessions, subject tests, and placement progress automatically.
          </p>
        </div>
        <label className="inline-flex items-center gap-2 text-xs cursor-pointer select-none shrink-0">
          <input
            type="checkbox"
            checked={state.autoTrackTasks}
            onChange={onToggleAutoTasks}
            className="accent-[var(--eh-accent)]"
          />
          <span className="eh-muted">Auto-complete matching tasks</span>
        </label>
      </div>

      {/* Flat divided 3-column rollup (no nested cards inside cards) */}
      <div className="grid grid-cols-3 divide-x divide-[var(--eh-border)] border-y eh-border py-3.5">
        {(
          [
            ['Study', stats.today.study, stats.week.study],
            ['Tests & Prep', stats.today.prep, stats.week.prep],
            ['Placements', stats.today.placement, stats.week.placement],
          ] as const
        ).map(([label, todayCount, weekCount], i) => (
          <div
            key={label}
            className={i === 0 ? 'pr-4' : i === 1 ? 'px-4' : 'pl-4'}
          >
            <p className="text-xs eh-muted">{label}</p>
            <p className="text-xl font-bold font-display tabular-nums mt-0.5">
              {todayCount}
              <span className="text-xs font-sans font-normal eh-muted"> today</span>
            </p>
            <p className="text-xs font-mono tabular-nums eh-muted">{weekCount} in 7d</p>
          </div>
        ))}
      </div>

      <TabPillGlide
        value={filter}
        onChange={setFilter}
        className="max-w-md"
        options={[
          { id: 'all', label: `All (${stats.week.total})` },
          { id: 'study', label: 'Study' },
          { id: 'prep', label: 'Tests & Prep' },
          { id: 'placement', label: 'Placements' },
        ]}
      />

      {rows.length === 0 ? (
        <p className="text-xs eh-muted py-4">
          No tracked activity yet. Add a subject, check off a topic, take a subject test, or log a job application to see it here.
        </p>
      ) : (
        <div className="space-y-2">
          <div className="divide-y eh-border max-h-56 overflow-y-auto pr-1">
            {rows.map((item) => (
              <div key={item.id} className="py-2.5 flex items-baseline justify-between gap-4">
                <p className="text-sm truncate min-w-0">{item.label}</p>
                <p className="text-xs font-mono tabular-nums eh-muted shrink-0 whitespace-nowrap">
                  {CATEGORY_LABEL[item.category]} · {item.time}
                </p>
              </div>
            ))}
          </div>
          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={onClearLog}
              className="text-xs eh-muted hover:text-red-600 cursor-pointer"
            >
              Clear activity log
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
