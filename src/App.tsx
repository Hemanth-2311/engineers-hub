import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Activity,
  BookOpen,
  Briefcase,
  FileText,
  Home,
  Layers,
  Newspaper,
  Share2,
  Tag,
  Target,
  Trophy,
  User,
} from 'lucide-react';
import { HomeTab } from './components/HomeTab';
import { SkeletonHandoff, ThemeToggleSquash } from './components/Interactions';
import { JobsTab } from './components/JobsTab';
import { OffersTab } from './components/OffersTab';
import { OnboardingModal } from './components/OnboardingModal';
import { ProfileTab } from './components/ProfileTab';
import { StoryModal, type StoryId } from './components/StoryModal';
import { SubjectsTab } from './components/SubjectsTab';
import { applyAutoTrack, type AutoTrackOptions } from './lib/autoTrack';
import { createDefaultState, todayISO, YEAR_META } from './lib/data';
import { shouldAutostart } from './lib/shareUrl';
import { sanitizeAppState } from './lib/stateSanitizer';
import type { AppState, BranchKey, TabKey, YearKey } from './types';

const STORAGE_KEY = 'eh_app_state_v1';

const NAV_ITEMS: { id: TabKey; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'Overview', icon: Home },
  { id: 'subjects', label: 'Subjects', icon: BookOpen },
  { id: 'offers', label: 'Offers', icon: Tag },
  { id: 'jobs', label: 'Jobs', icon: Briefcase },
  { id: 'profile', label: 'Profile', icon: User },
];

const QUICK_TOOLS: { id: StoryId | 'tracker'; label: string; icon: typeof Activity }[] = [
  { id: 'tracker', label: 'Tracker', icon: Activity },
  { id: 'cards', label: 'Flashcards', icon: Layers },
  { id: 'tests', label: 'Test Arena', icon: Trophy },
  { id: 'adviser', label: 'Skill Adviser', icon: Target },
  { id: 'resume', label: 'Resume Builder', icon: FileText },
  { id: 'ainews', label: 'AI News', icon: Newspaper },
];

const TAB_TITLE: Record<TabKey, string> = {
  home: 'Overview',
  subjects: 'Subjects & Study',
  offers: 'Student Offers',
  jobs: 'Jobs & Internships',
  profile: 'Profile & Data',
};

function loadInitialState(): AppState {
  const base = createDefaultState();
  // Default new redesign visitors to calm studio light mode unless they chose dark
  base.theme = 'light';
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = sanitizeAppState(JSON.parse(raw), base);
      if (typeof window !== 'undefined' && shouldAutostart(window.location.search)) {
        return { ...parsed, onboarded: true };
      }
      return parsed;
    }
  } catch {
    // ignore corrupt localStorage
  }
  if (typeof window !== 'undefined' && shouldAutostart(window.location.search)) {
    return { ...base, onboarded: true };
  }
  return base;
}

export default function App() {
  const [state, setState] = useState<AppState>(loadInitialState);
  const [tab, setTab] = useState<TabKey>('home');
  const [story, setStory] = useState<StoryId | null>(null);
  const [storyOpts, setStoryOpts] = useState<{
    quizId?: string;
    adviserMode?: 'role' | 'company';
    adviserId?: string;
  }>({});
  const [toast, setToast] = useState<string | null>(null);

  const toastTimer = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  const openStory = useCallback(
    (
      id: StoryId,
      opts?: { quizId?: string; adviserMode?: 'role' | 'company'; adviserId?: string }
    ) => {
      setStoryOpts(opts || {});
      setStory(id);
    },
    []
  );

  // Sync light/dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', '#0B0F0D');
    } else {
      root.classList.remove('dark');
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', '#F6F7F4');
    }
  }, [state.theme]);

  // Keep canonical and OpenGraph URL aligned with the live origin/subpath
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const url = `${window.location.origin}${window.location.pathname}`;
    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = url;

    let ogUrl = document.querySelector<HTMLMetaElement>('meta[property="og:url"]');
    if (!ogUrl) {
      ogUrl = document.createElement('meta');
      ogUrl.setAttribute('property', 'og:url');
      document.head.appendChild(ogUrl);
    }
    ogUrl.content = url;
  }, []);

  // Persist local state
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  const updateState = useCallback((fn: (prev: AppState) => AppState) => {
    setState((prev) => fn(prev));
  }, []);

  const recordStreakActivity = useCallback((extraFocusMins = 0) => {
    setState((prev) => {
      const today = todayISO();
      const alreadyDone =
        prev.streak.lastActiveDate === today && prev.streak.weekDots.includes(today);
      if (alreadyDone && extraFocusMins === 0) return prev;

      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yIso = yesterday.toISOString().slice(0, 10);

      let nextCount = prev.streak.count;
      let nextFreezes = prev.streak.freezes;

      if (!alreadyDone) {
        if (prev.streak.lastActiveDate === yIso) {
          nextCount += 1;
        } else if (prev.streak.lastActiveDate !== today) {
          if (nextFreezes > 0) {
            nextFreezes -= 1;
            nextCount += 1;
          } else {
            nextCount = 1;
          }
        }
        if (nextCount > 0 && nextCount % 7 === 0 && nextFreezes < 2) {
          nextFreezes += 1;
        }
      }

      const weekDots = prev.streak.weekDots.includes(today)
        ? prev.streak.weekDots
        : [...prev.streak.weekDots.slice(-6), today];

      return {
        ...prev,
        streak: {
          count: nextCount,
          freezes: nextFreezes,
          lastActiveDate: today,
          weekDots,
          focusMinutesToday: prev.streak.focusMinutesToday + extraFocusMins,
        },
      };
    });
  }, []);

  const logAutoActivity = useCallback(
    (opts: AutoTrackOptions, optsExtra?: { extraFocusMins?: number; silent?: boolean }) => {
      let autoDoneTitle: string | null = null;
      setState((prev) => {
        const res = applyAutoTrack(prev, opts);
        autoDoneTitle = res.autoCompletedTitle;
        return res.next;
      });
      recordStreakActivity(optsExtra?.extraFocusMins || 0);
      if (autoDoneTitle) {
        showToast(`Completed task: ${autoDoneTitle}`);
      } else if (!optsExtra?.silent) {
        showToast(`Logged: ${opts.label}`);
      }
    },
    [recordStreakActivity, showToast]
  );

  const handleCompleteTask = useCallback(
    (taskId: string) => {
      let completedTitle = '';
      let completedKind = 'study';
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => {
          if (t.id !== taskId) return t;
          if (!t.done) {
            completedTitle = t.title;
            completedKind = t.kind;
          }
          return { ...t, done: !t.done, autoCompleted: false };
        }),
      }));
      if (completedTitle) {
        logAutoActivity({
          category:
            completedKind === 'application'
              ? 'placement'
              : completedKind === 'exam'
                ? 'study'
                : 'prep',
          label: `Completed task: ${completedTitle}`,
          detail: completedKind,
        });
      }
    },
    [logAutoActivity]
  );

  const handleSwitchTab = (next: TabKey) => {
    setTab(next);
    if (next === 'offers' && state.seenDots.offers) {
      updateState((p) => ({ ...p, seenDots: { ...p.seenDots, offers: false } }));
    }
    if (next === 'jobs' && state.seenDots.jobs) {
      updateState((p) => ({ ...p, seenDots: { ...p.seenDots, jobs: false } }));
    }
  };

  const jumpToTracker = useCallback(() => {
    setTab('home');
    window.setTimeout(() => {
      document.getElementById('eh-tracker')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  }, []);

  const resetAll = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem('eh_student_calcs_v1');
    } catch {
      // ignore storage errors
    }
    const fresh = createDefaultState();
    fresh.theme = state.theme;
    fresh.onboarded = true;
    setState(fresh);
    showToast('All local data cleared');
  };

  const activeIdx = Math.max(
    0,
    NAV_ITEMS.findIndex((n) => n.id === tab)
  );

  return (
    <div className="min-h-[100dvh] w-full flex flex-col min-[900px]:flex-row bg-[var(--eh-bg)] text-[var(--eh-text)] overflow-x-clip">
      {/* Desktop Sidebar (>=900px) */}
      <aside className="hidden min-[900px]:flex flex-col w-[248px] shrink-0 sticky top-0 h-[100dvh] overflow-y-auto border-r eh-border bg-[var(--eh-surface)] px-4 py-5 eh-no-print">
        {/* Clean single-line brand wordmark */}
        <button
          type="button"
          onClick={() => handleSwitchTab('home')}
          className="flex items-center gap-2.5 px-2.5 mb-7 text-left cursor-pointer"
        >
          <span className="w-7 h-7 rounded-md eh-accent-bg flex items-center justify-center font-display font-bold text-xs tracking-tight shrink-0">
            E
          </span>
          <span className="font-display font-semibold text-[15px] tracking-tight whitespace-nowrap">
            Engineers Hub
          </span>
        </button>

        {/* Primary workspace navigation */}
        <nav aria-label="Primary navigation" className="flex flex-col gap-0.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSwitchTab(item.id)}
                className={`h-9 px-2.5 rounded-lg flex items-center gap-2.5 text-[13px] cursor-pointer transition-colors ${
                  active
                    ? 'eh-accent-soft font-semibold'
                    : 'eh-muted hover:text-[var(--eh-text)] hover:bg-[var(--eh-surface-2)] font-medium'
                }`}
              >
                <Icon size={16} className="shrink-0" />
                <span className="whitespace-nowrap">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Quick tool shortcuts */}
        <div className="mt-7 pt-5 border-t eh-border">
          <p className="px-2.5 mb-2 text-[11px] font-medium eh-muted">Prep tools</p>
          <div className="flex flex-col gap-0.5">
            {QUICK_TOOLS.map((tool) => {
              const Icon = tool.icon;
              return (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => (tool.id === 'tracker' ? jumpToTracker() : openStory(tool.id))}
                  className="h-8.5 px-2.5 rounded-lg flex items-center gap-2.5 text-[13px] font-medium eh-muted hover:text-[var(--eh-text)] hover:bg-[var(--eh-surface-2)] cursor-pointer transition-colors"
                >
                  <Icon size={15} className="shrink-0" />
                  <span className="whitespace-nowrap truncate">{tool.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer student metadata */}
        <div className="mt-auto pt-4 border-t eh-border px-2.5 space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-medium truncate">{state.name || 'Student'}</span>
            <span className="font-mono text-[11px] eh-muted shrink-0">
              {YEAR_META[state.year].short} · {state.branch}
            </span>
          </div>
          <button
            type="button"
            onClick={() => openStory('share')}
            className="w-full h-8 px-2.5 rounded-lg eh-surface-2 text-xs font-medium eh-muted hover:text-[var(--eh-text)] flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
          >
            <Share2 size={13} /> Share hub
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Clean single-row top bar */}
        <header className="sticky top-0 z-30 h-13 min-[900px]:h-14 px-4 min-[900px]:px-8 flex items-center justify-between gap-4 border-b eh-border bg-[var(--eh-bg)]/92 backdrop-blur-md eh-no-print">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="min-[900px]:hidden w-7 h-7 rounded-md eh-accent-bg flex items-center justify-center font-display font-bold text-xs shrink-0">
              E
            </span>
            <span className="font-display font-semibold text-sm whitespace-nowrap truncate min-[900px]:hidden">
              Engineers Hub
            </span>
            <span className="hidden min-[900px]:inline font-display font-semibold text-sm whitespace-nowrap">
              {TAB_TITLE[tab]}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <ThemeToggleSquash
              dark={state.theme === 'dark'}
              onToggle={() =>
                updateState((p) => ({
                  ...p,
                  theme: p.theme === 'dark' ? 'light' : 'dark',
                }))
              }
            />
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 w-full mx-auto max-w-[1180px] px-4 min-[900px]:px-8 py-6 min-[900px]:py-8 pb-24 min-[900px]:pb-12 eh-no-print">
          <SkeletonHandoff triggerKey={tab}>
            {tab === 'home' && (
              <HomeTab
                state={state}
                onOpenStory={openStory}
                onSwitchTab={handleSwitchTab}
                onJumpToTracker={jumpToTracker}
                onUpdate={updateState}
                onCompleteTask={handleCompleteTask}
              />
            )}
            {tab === 'subjects' && (
              <SubjectsTab
                state={state}
                onUpdate={updateState}
                onLogActivity={logAutoActivity}
                onOpenStory={openStory}
              />
            )}
            {tab === 'offers' && (
              <OffersTab
                state={state}
                onToggleSave={(id) =>
                  updateState((prev) => ({
                    ...prev,
                    savedOffers: prev.savedOffers.includes(id)
                      ? prev.savedOffers.filter((x) => x !== id)
                      : [...prev.savedOffers, id],
                  }))
                }
                onLogActivity={logAutoActivity}
              />
            )}
            {tab === 'jobs' && (
              <JobsTab
                state={state}
                onUpdate={updateState}
                onOpenCompanyAdviser={(companyId) =>
                  openStory('adviser', { adviserMode: 'company', adviserId: companyId })
                }
                onOpenQuiz={(quizId) => openStory('tests', { quizId })}
                onLogActivity={logAutoActivity}
                onToast={showToast}
              />
            )}
            {tab === 'profile' && (
              <ProfileTab
                state={state}
                onUpdate={updateState}
                onResetAll={resetAll}
                onToast={showToast}
              />
            )}
          </SkeletonHandoff>

          <footer className="mt-12 pt-5 border-t eh-border flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs eh-muted">
            <p>Engineers Hub · Saved privately on your device · Free for BTech students</p>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => handleSwitchTab('profile')}
                className="hover:text-[var(--eh-text)] cursor-pointer whitespace-nowrap"
              >
                Backup data
              </button>
              <button
                type="button"
                onClick={() => openStory('share')}
                className="hover:text-[var(--eh-text)] cursor-pointer whitespace-nowrap"
              >
                Share link
              </button>
            </div>
          </footer>
        </main>
      </div>

      {/* Mobile Bottom Navigation (<900px) */}
      <nav
        aria-label="Mobile navigation"
        className="min-[900px]:hidden fixed bottom-0 left-0 right-0 z-40 border-t eh-border bg-[var(--eh-surface)]/95 backdrop-blur-md eh-pb-safe eh-no-print"
      >
        <div className="relative grid grid-cols-5 h-14 max-w-[640px] mx-auto">
          <div
            aria-hidden="true"
            className="absolute top-0 h-[2px] w-1/5 flex justify-center transition-transform duration-180 ease-out pointer-events-none"
            style={{ transform: `translateX(${activeIdx * 100}%)` }}
          >
            <span className="w-8 h-full eh-accent-bg" />
          </div>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSwitchTab(item.id)}
                className={`flex flex-col items-center justify-center gap-0.5 cursor-pointer min-h-[44px] ${
                  active ? 'eh-accent-text font-semibold' : 'eh-muted'
                }`}
              >
                <Icon size={19} />
                <span className="text-[10px] leading-none">
                  {item.id === 'home' ? 'Home' : item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* First-use Onboarding */}
      {!state.onboarded && (
        <OnboardingModal
          initialName={state.name}
          initialYear={state.year}
          initialBranch={state.branch}
          onSave={(name: string, year: YearKey, branch: BranchKey) =>
            updateState((p) => ({
              ...p,
              onboarded: true,
              name,
              year,
              branch,
              resume: { ...p.resume, fullName: p.resume.fullName || name },
            }))
          }
        />
      )}

      {/* Tool Dialog */}
      {story && (
        <StoryModal
          story={story}
          state={state}
          initialQuizId={storyOpts.quizId}
          initialAdviserMode={storyOpts.adviserMode}
          initialAdviserId={storyOpts.adviserId}
          onClose={() => setStory(null)}
          onSwitchStory={openStory}
          onUpdate={updateState}
          onLogActivity={logAutoActivity}
          onToast={showToast}
        />
      )}

      {/* Lightweight toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-18 min-[900px]:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-lg eh-card shadow-lg text-xs font-medium whitespace-nowrap eh-animate-fade eh-no-print"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
