import React, { useEffect, useState } from 'react';
import heroDeskImg from '../assets/images/hero_studio_desk_1798728212698.jpg';
import { BRANCHES, TEST_CATALOG, YEAR_META } from '../lib/data';
import type { BranchKey, YearKey } from '../types';
import { MagneticButton } from './Interactions';

export const OnboardingModal: React.FC<{
  initialName?: string;
  initialYear?: YearKey;
  initialBranch?: BranchKey;
  onSave: (name: string, year: YearKey, branch: BranchKey) => void;
}> = ({ initialName = '', initialYear = '2', initialBranch = 'CSE', onSave }) => {
  const [name, setName] = useState(initialName);
  const [year, setYear] = useState<YearKey>(initialYear);
  const [branch, setBranch] = useState<BranchKey>(initialBranch);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = name.trim() || 'Engineer';
    onSave(clean.slice(0, 60), year, branch);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Personalize Engineers Hub"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs overflow-y-auto overscroll-contain"
    >
      <div className="w-full max-w-3xl max-h-[92dvh] overflow-y-auto my-auto eh-card rounded-2xl shadow-2xl grid grid-cols-1 md:grid-cols-[0.9fr_1.1fr] eh-animate-fade overflow-hidden">
        {/* Left editorial visual panel */}
        <div className="hidden md:block relative bg-[#121C17] min-h-[420px]">
          <img
            src={heroDeskImg}
            alt="Minimalist engineering student desk with technical notebook and laptop"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A110E]/90 via-[#0A110E]/25 to-transparent p-7 flex flex-col justify-end text-white">
            <p className="font-display font-semibold text-lg leading-snug">
              Your semester study desk and placement prep in one place.
            </p>
            <p className="text-xs text-white/75 mt-2 leading-relaxed">
              49 subject packs, {TEST_CATALOG.length} subject &amp; mock tests, flashcards, and resume builder — stored privately in your browser.
            </p>
          </div>
        </div>

        {/* Right setup form */}
        <form onSubmit={submit} className="p-6 sm:p-8 flex flex-col justify-center space-y-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2 mb-2">
              <span className="w-7 h-7 rounded-md eh-accent-bg flex items-center justify-center font-display font-bold text-xs shrink-0">
                E
              </span>
              <span className="font-display font-semibold text-sm">Engineers Hub</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight">Set up your workspace</h1>
            <p className="text-sm eh-muted">
              Personalize your roadmap, syllabus suggestions, and reminders.
            </p>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium eh-muted">Your name</span>
            <input
              type="text"
              required
              maxLength={60}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              className="w-full h-11 rounded-lg eh-surface-2 px-3.5 text-sm outline-none focus:border-[var(--eh-accent)]"
            />
          </label>

          <div className="space-y-2">
            <span className="text-xs font-medium eh-muted block">Current stage</span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {(Object.keys(YEAR_META) as YearKey[]).map((k) => {
                const active = year === k;
                return (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setYear(k)}
                    className={`h-10 px-3 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap truncate ${
                      active
                        ? 'eh-accent-bg border-transparent'
                        : 'eh-surface-2 eh-border hover:border-[var(--eh-border-strong)]'
                    }`}
                  >
                    {k === 'grad' ? 'Graduate' : YEAR_META[k].label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-medium eh-muted block">Branch</span>
            <div className="grid grid-cols-4 gap-2">
              {BRANCHES.map((b) => {
                const active = branch === b;
                return (
                  <button
                    key={b}
                    type="button"
                    onClick={() => setBranch(b)}
                    className={`h-9 px-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                      active
                        ? 'eh-accent-bg border-transparent'
                        : 'eh-surface-2 eh-border hover:border-[var(--eh-border-strong)]'
                    }`}
                  >
                    {b}
                  </button>
                );
              })}
            </div>
          </div>

          <MagneticButton
            type="submit"
            className="w-full h-11 rounded-lg eh-accent-bg font-semibold text-sm"
          >
            Open My Hub
          </MagneticButton>
        </form>
      </div>
    </div>
  );
};
