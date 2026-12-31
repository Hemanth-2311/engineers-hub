import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Award,
  BookOpen,
  Calculator,
  Calendar,
  Check,
  ClipboardList,
  Compass,
  FileText,
  Flame,
  FolderGit2,
  HeartPulse,
  Landmark,
  Layers,
  MessageSquare,
  Newspaper,
  Plus,
  Share2,
  Shield,
  Target,
  Timer,
  Trash2,
  Trophy,
  Wrench,
} from 'lucide-react';
import heroDeskImg from '../assets/images/hero_studio_desk_1798728212698.jpg';
import {
  computeReadiness,
  DAILY_AI_NEWS,
  daysLeft,
  filterTestsByYearAndSubject,
  findSubjectKeyForName,
  TEST_CATALOG,
  todayISO,
  uid,
  YEAR_META,
} from '../lib/data';
import type { AppState, TabKey, TaskItem } from '../types';
import { AutoTrackerCard } from './AutoTrackerCard';
import type { StoryId } from './StoryModal';

interface ToolItem {
  id: StoryId | 'tracker';
  label: string;
  desc: string;
  group: 'Study & Prep' | 'Placement & Career' | 'Utilities';
  keywords: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}

const TOOLS: ToolItem[] = [
  { id: 'tracker', label: 'Progress Tracker', desc: 'Subjects, tests & daily activity', group: 'Study & Prep', keywords: 'tracker activity progress subjects tests log', icon: Activity },
  { id: 'cards', label: 'Flashcards', desc: 'Fast active-recall decks', group: 'Study & Prep', keywords: 'flashcards revision formulas memory recall', icon: Layers },
  { id: 'tests', label: 'Test Arena', desc: `${TEST_CATALOG.length} year & subject-wise tests`, group: 'Study & Prep', keywords: 'mock test quiz subject year aptitude reasoning gate tcs', icon: Trophy },
  { id: 'resources', label: 'Study Links', desc: 'Free textbooks, labs & PYQs', group: 'Study & Prep', keywords: 'study resources textbooks notes labs pyq ostep', icon: BookOpen },
  { id: 'courses', label: 'Free Certs', desc: 'Verified courses & badges', group: 'Study & Prep', keywords: 'free courses certifications badges nptel cs50', icon: Award },
  { id: 'timer', label: 'Focus Timer', desc: '25-min deep work Pomodoro', group: 'Study & Prep', keywords: 'pomodoro focus timer deep work 25 min', icon: Timer },

  { id: 'adviser', label: 'Skill Adviser', desc: 'Role & company readiness', group: 'Placement & Career', keywords: 'role company skillset adviser amazon zoho tcs', icon: Target },
  { id: 'resume', label: 'Resume Builder', desc: 'One-page ATS print layout', group: 'Placement & Career', keywords: 'resume builder pdf cv ats template', icon: FileText },
  { id: 'interviews', label: 'Mock Interviews', desc: 'HR, SQL, OOP & STAR bank', group: 'Placement & Career', keywords: 'mock interview questions hr star sql oop', icon: MessageSquare },
  { id: 'roadmaps', label: 'Role Roadmaps', desc: '12-week guided prep plans', group: 'Placement & Career', keywords: 'roadmap 12 week plan sde data embedded gate', icon: Compass },
  { id: 'projects', label: 'Projects & Git', desc: 'Portfolio ideas & checklists', group: 'Placement & Career', keywords: 'projects github linkedin portfolio checklist', icon: FolderGit2 },
  { id: 'toolkit', label: 'ATS & Career', desc: 'Keyword scanner & student guides', group: 'Placement & Career', keywords: 'ats scanner keyword match earn investing', icon: Wrench },

  { id: 'ainews', label: 'AI News', desc: 'Curated model & dev updates', group: 'Utilities', keywords: 'ai news llm models agents updates', icon: Newspaper },
  { id: 'calculators', label: 'Calculators', desc: 'CGPA, SGPA & 75% attendance', group: 'Utilities', keywords: 'cgpa sgpa attendance percentage calculator', icon: Calculator },
  { id: 'templates', label: 'Templates', desc: 'Cold emails, referrals & letters', group: 'Utilities', keywords: 'templates cold email referral leave letter', icon: ClipboardList },
  { id: 'govt', label: 'Govt & Exams', desc: 'GATE, PSU, NSP & DigiLocker', group: 'Utilities', keywords: 'govt gate isro drdo barc digilocker nsp ssc rrb', icon: Landmark },
  { id: 'events', label: 'Drives & Hackathons', desc: 'SIH, scholarships & calendar', group: 'Utilities', keywords: 'hackathons scholarships placement calendar sih', icon: Calendar },
  { id: 'wellness', label: 'Wellness', desc: 'Steady exam-season habits', group: 'Utilities', keywords: 'stress wellness sleep tips exam', icon: HeartPulse },
  { id: 'share', label: 'Share Hub', desc: 'Send link to classmates', group: 'Utilities', keywords: 'share link study rooms friends', icon: Share2 },
];

export const HomeTab: React.FC<{
  state: AppState;
  query: string;
  onOpenStory: (
    id: StoryId,
    opts?: { quizId?: string; adviserMode?: 'role' | 'company'; adviserId?: string }
  ) => void;
  onSwitchTab: (tab: TabKey) => void;
  onJumpToTracker: () => void;
  onUpdate: (fn: (prev: AppState) => AppState) => void;
  onCompleteTask: (id: string) => void;
}> = ({ state, query, onOpenStory, onSwitchTab, onJumpToTracker, onUpdate, onCompleteTask }) => {
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDate, setTaskDate] = useState(todayISO());
  const [taskKind, setTaskKind] = useState<TaskItem['kind']>('deadline');
  const [slotDay, setSlotDay] = useState('Mon');
  const [slotTime, setSlotTime] = useState('18:00');
  const [slotLabel, setSlotLabel] = useState('');
  const [heroImgError, setHeroImgError] = useState(false);
  const [showAllBranches, setShowAllBranches] = useState(false);

  const readiness = computeReadiness(state);
  const yearMeta = YEAR_META[state.year];

  const trackedSubjectKeys = useMemo(
    () =>
      state.subjects
        .map((s) => findSubjectKeyForName(s.name, state.branch))
        .filter((k): k is string => Boolean(k)),
    [state.subjects, state.branch]
  );

  const yearSubjectTests = useMemo(
    () =>
      filterTestsByYearAndSubject(TEST_CATALOG, state.year, {
        branch: showAllBranches ? 'all' : state.branch,
        trackedSubjectKeys,
      }),
    [state.year, state.branch, showAllBranches, trackedSubjectKeys]
  );

  const bestByQuiz = useMemo(() => {
    const map: Record<string, number> = {};
    for (const h of state.testHistory) {
      if (map[h.quizId] === undefined || h.pct > map[h.quizId]) {
        map[h.quizId] = h.pct;
      }
    }
    return map;
  }, [state.testHistory]);

  const q = query.trim().toLowerCase();
  const filteredTasks = state.tasks.filter((t) => !q || t.title.toLowerCase().includes(q));
  const matchedTools = q
    ? TOOLS.filter(
        (s) =>
          s.label.toLowerCase().includes(q) ||
          s.desc.toLowerCase().includes(q) ||
          s.keywords.includes(q)
      )
    : [];

  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const iso = d.toISOString().slice(0, 10);
    return {
      iso,
      letter: d.toLocaleDateString('en-IN', { weekday: 'narrow' }),
      done: state.streak.weekDots.includes(iso),
    };
  });

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    onUpdate((prev) => ({
      ...prev,
      tasks: [
        {
          id: uid('tsk'),
          title: taskTitle.trim().slice(0, 100),
          dueDate: taskDate,
          kind: taskKind,
          done: false,
        },
        ...prev.tasks,
      ],
    }));
    setTaskTitle('');
  };

  const addSlot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!slotLabel.trim()) return;
    onUpdate((prev) => ({
      ...prev,
      timetable: [
        ...prev.timetable,
        { id: uid('tt'), day: slotDay, time: slotTime, label: slotLabel.trim().slice(0, 50) },
      ],
    }));
    setSlotLabel('');
  };

  const upcomingCount = state.tasks.filter((t) => !t.done && daysLeft(t.dueDate) <= 3).length;
  const topNews = DAILY_AI_NEWS.slice(0, 3);
  const totalTopics = state.subjects.reduce((a, s) => a + s.checklist.length, 0);
  const doneTopics = state.subjects.reduce((a, s) => a + s.checklist.filter((c) => c.done).length, 0);

  return (
    <div className="space-y-8">
      {/* Instant search results banner when searching */}
      {q && (
        <section aria-label="Search results" className="eh-card rounded-xl p-4 space-y-3">
          <p className="text-xs eh-muted">
            {matchedTools.length > 0
              ? `Matching tools for “${query.trim()}”`
              : `No tools match “${query.trim()}” — showing matching tasks below`}
          </p>
          {matchedTools.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {matchedTools.map((tool) => {
                const Icon = tool.icon;
                return (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => (tool.id === 'tracker' ? onJumpToTracker() : onOpenStory(tool.id))}
                    className="h-11 px-3 rounded-lg eh-surface-2 hover:border-[var(--eh-border-strong)] text-left flex items-center gap-2.5 cursor-pointer transition-colors"
                  >
                    <Icon size={15} className="eh-accent-text shrink-0" />
                    <span className="text-xs font-semibold truncate">{tool.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Editorial Hero Split */}
      <section className="eh-card rounded-2xl overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] items-stretch">
          <div className="p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <p className="text-xs eh-muted font-medium">
                {yearMeta.label} · {state.branch}
                {upcomingCount > 0 ? ` · ${upcomingCount} due soon` : ''}
              </p>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight leading-[1.12]">
                Good to see you, {state.name || 'Engineer'}
              </h1>
              <p className="text-sm sm:text-[15px] eh-muted max-w-lg leading-relaxed">
                Focus this stage on {yearMeta.focus.toLowerCase()}. Track your own subjects, take year-wise subject tests, and keep everything private on this device.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onOpenStory('tests')}
                className="h-10 px-4 sm:px-5 rounded-lg eh-accent-bg text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 sm:gap-2 cursor-pointer transition-colors whitespace-nowrap"
              >
                Start Subject Test
                <ArrowRight size={14} />
              </button>
              <button
                type="button"
                onClick={onJumpToTracker}
                className="h-10 px-3.5 sm:px-4 rounded-lg eh-surface-2 hover:border-[var(--eh-border-strong)] text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
              >
                <Activity size={14} className="eh-accent-text" />
                Open Tracker
              </button>
            </div>
          </div>

          <div className="relative min-h-[200px] lg:min-h-[250px] bg-[#14201A] overflow-hidden">
            {!heroImgError ? (
              <img
                src={heroDeskImg}
                alt="Minimalist engineering study desk with notebook and laptop"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgError(true)}
                className="w-full h-full object-cover object-center lg:absolute lg:inset-0"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center gap-2 p-6 text-white/75 bg-gradient-to-br from-[#162920] to-[#0D1612]">
                <BookOpen size={28} />
                <span className="text-xs font-medium">Engineers Hub Studio</span>
              </div>
            )}
          </div>
        </div>

        {/* Full-width 4-column tabular KPI strip directly beneath hero split */}
        <div className="grid grid-cols-2 lg:grid-cols-4 border-t eh-border bg-[var(--eh-surface)]">
          <div className="p-4 sm:p-5 flex flex-col gap-1 border-r border-b lg:border-b-0 eh-border">
            <span className="text-xs eh-muted">Placement readiness</span>
            <span className="text-2xl font-bold font-display tabular-nums">
              {readiness.score}
              <span className="text-sm font-normal eh-muted"> / 100</span>
            </span>
          </div>
          <div className="p-4 sm:p-5 flex flex-col gap-1 border-b lg:border-b-0 lg:border-r eh-border">
            <span className="text-xs eh-muted">Study streak</span>
            <span className="text-2xl font-bold font-display tabular-nums inline-flex items-center gap-1.5">
              <Flame size={19} className="eh-accent-text shrink-0" />
              {state.streak.count}d
            </span>
          </div>
          <div className="p-4 sm:p-5 flex flex-col gap-1 border-r eh-border">
            <span className="text-xs eh-muted">Subjects tracked</span>
            <span className="text-2xl font-bold font-display tabular-nums">
              {state.subjects.length}
              <span className="text-sm font-normal eh-muted">
                {totalTopics > 0 ? ` · ${doneTopics}/${totalTopics} done` : ''}
              </span>
            </span>
          </div>
          <div className="p-4 sm:p-5 flex flex-col gap-1">
            <span className="text-xs eh-muted">Tests taken</span>
            <span className="text-2xl font-bold font-display tabular-nums">{state.testHistory.length}</span>
          </div>
        </div>
      </section>

      {/* Tracker (prominently placed directly below Hero) */}
      <AutoTrackerCard
        state={state}
        onToggleAutoTasks={() =>
          onUpdate((p) => ({ ...p, autoTrackTasks: !p.autoTrackTasks }))
        }
        onClearLog={() => onUpdate((p) => ({ ...p, activityLog: [] }))}
      />

      {/* Year-wise Subject Tests (only subjects for the current year) */}
      <section aria-label={`${yearMeta.label} Subject Tests`} className="eh-card rounded-xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold">
              {yearMeta.label} Subject Tests
            </h2>
            <p className="text-xs eh-muted mt-0.5 tabular-nums">
              Showing {yearSubjectTests.length} tests from {showAllBranches ? 'all branches' : state.branch} subjects in {yearMeta.label}.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setShowAllBranches((v) => !v)}
              className="h-8 px-3 rounded-lg eh-surface-2 text-xs font-medium hover:border-[var(--eh-border-strong)] cursor-pointer whitespace-nowrap"
            >
              {showAllBranches ? `${state.branch} only` : 'All branches'}
            </button>
            <button
              type="button"
              onClick={() => onOpenStory('tests')}
              className="text-xs font-medium eh-accent-text hover:underline cursor-pointer whitespace-nowrap"
            >
              Open Test Arena
            </button>
          </div>
        </div>

        {yearSubjectTests.length === 0 ? (
          <p className="text-xs eh-muted py-4 border-t eh-border">
            No subject tests match this branch for {yearMeta.label}. Try toggling “All branches” or switch your year in Test Arena.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2 border-t eh-border">
            {yearSubjectTests.slice(0, 6).map((quiz) => {
              const best = bestByQuiz[quiz.id];
              const isTracked = quiz.subjectKey ? trackedSubjectKeys.includes(quiz.subjectKey) : false;
              return (
                <div
                  key={quiz.id}
                  className="p-4 rounded-xl eh-surface-2 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1">
                    <p className="text-[11px] font-mono eh-accent-text">
                      {quiz.tag} · {quiz.questions.length} Qs · {quiz.durationMin}m
                      {isTracked ? ' · Tracked' : ''}
                    </p>
                    <h3 className="text-sm font-semibold leading-snug">{quiz.title}</h3>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-2 border-t eh-border">
                    <span className="text-xs font-mono tabular-nums eh-muted">
                      {best !== undefined ? `Best: ${best}%` : 'Not tried'}
                    </span>
                    <button
                      type="button"
                      onClick={() => onOpenStory('tests', { quizId: quiz.id })}
                      className="h-8 px-3 rounded-lg eh-accent-bg text-xs font-semibold cursor-pointer"
                    >
                      Start
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Clean categorized workspace tools directory */}
      <section aria-label="Workspace tools" className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-lg font-semibold tracking-tight">Study &amp; Career Toolkit</h2>
          <button
            type="button"
            onClick={() => onSwitchTab('subjects')}
            className="text-xs font-medium eh-accent-text hover:underline cursor-pointer whitespace-nowrap"
          >
            Browse 49 subject packs
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {TOOLS.slice(0, 12).map((tool) => {
            const Icon = tool.icon;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => (tool.id === 'tracker' ? onJumpToTracker() : onOpenStory(tool.id))}
                className="eh-card eh-card-hover rounded-xl p-4 text-left flex items-start gap-3.5 cursor-pointer group"
              >
                <span className="w-9 h-9 rounded-lg eh-surface-2 flex items-center justify-center shrink-0 group-hover:eh-accent-soft transition-colors">
                  <Icon size={17} className="eh-accent-text" />
                </span>
                <div className="min-w-0 space-y-0.5">
                  <p className="text-sm font-semibold leading-snug">{tool.label}</p>
                  <p className="text-xs eh-muted truncate">{tool.desc}</p>
                </div>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          {TOOLS.slice(12).map((tool) => {
            const Icon = tool.icon;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => (tool.id === 'tracker' ? onJumpToTracker() : onOpenStory(tool.id))}
                className="h-9 px-3 rounded-lg eh-card eh-card-hover inline-flex items-center gap-2 text-xs font-medium cursor-pointer whitespace-nowrap"
              >
                <Icon size={14} className="eh-muted" />
                {tool.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Readiness breakdown + Weekly Streak */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="eh-card rounded-xl p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold">Readiness Breakdown</h2>
              <p className="text-xs eh-muted mt-0.5 tabular-nums">
                {state.subjects.reduce((a, s) => a + s.checklist.filter((c) => c.done).length, 0)} checks ·{' '}
                {state.testHistory.length} tests · {state.jobs.filter((j) => j.status !== 'Saved').length} applied
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenStory('toolkit')}
              className="text-xs font-medium eh-accent-text hover:underline cursor-pointer whitespace-nowrap"
            >
              ATS Scanner
            </button>
          </div>

          <div className="space-y-3 pt-2 border-t eh-border">
            {readiness.breakdown.map((b) => (
              <div key={b.label} className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="eh-muted">{b.label}</span>
                  <span className="font-mono tabular-nums font-medium">{b.pct}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-[var(--eh-surface-2)] overflow-hidden">
                  <div
                    className="h-full eh-accent-bg rounded-full transition-all duration-300"
                    style={{ width: `${b.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="eh-card rounded-xl p-6 flex flex-col justify-between gap-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold">Weekly Momentum</h2>
              <p className="text-xs eh-muted mt-0.5">
                Log a task, mock test, or 25-min Focus session each day.
              </p>
            </div>
            <div className="inline-flex items-center gap-1.5 text-xs eh-muted whitespace-nowrap">
              <Shield size={14} className="eh-accent-text" />
              <span className="font-mono tabular-nums">{state.streak.freezes}/2 freezes</span>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-2 py-2">
            {last7.map((d) => (
              <div key={d.iso} className="flex flex-col items-center gap-1.5">
                <span
                  className={`w-9 h-9 rounded-lg flex items-center justify-center text-xs font-semibold ${
                    d.done
                      ? 'eh-accent-bg'
                      : 'eh-surface-2 eh-muted'
                  }`}
                >
                  {d.done ? <Check size={14} /> : d.letter}
                </span>
                <span className="text-[11px] eh-muted">{d.letter}</span>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between pt-3 border-t eh-border text-xs">
            <span className="eh-muted tabular-nums">
              Focus today: {state.streak.focusMinutesToday} min
            </span>
            <button
              type="button"
              onClick={() => onOpenStory('timer')}
              className="font-medium eh-accent-text hover:underline cursor-pointer"
            >
              Start Focus Timer
            </button>
          </div>
        </section>
      </div>

      {/* Tasks & Deadlines + Year Priorities */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-5">
        <section className="eh-card rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold">Tasks &amp; Deadlines</h2>
            <span className="text-xs font-mono tabular-nums eh-muted">
              {state.tasks.filter((t) => !t.done).length} open
            </span>
          </div>

          <form onSubmit={addTask} className="flex flex-col sm:flex-row gap-2">
            <input
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              placeholder="Add exam, lab, or deadline…"
              maxLength={100}
              className="flex-1 h-10 rounded-lg eh-surface-2 px-3 text-sm outline-none focus:border-[var(--eh-accent)]"
            />
            <div className="flex gap-2">
              <input
                type="date"
                value={taskDate}
                onChange={(e) => setTaskDate(e.target.value)}
                aria-label="Due date"
                className="h-10 rounded-lg eh-surface-2 px-2.5 text-xs outline-none"
              />
              <select
                value={taskKind}
                onChange={(e) => setTaskKind(e.target.value as TaskItem['kind'])}
                aria-label="Task type"
                className="h-10 rounded-lg eh-surface-2 px-2.5 text-xs outline-none"
              >
                <option value="deadline">Deadline</option>
                <option value="exam">Exam</option>
                <option value="study">Study</option>
                <option value="application">App</option>
              </select>
              <button
                type="submit"
                aria-label="Add task"
                className="h-10 w-10 rounded-lg eh-accent-bg flex items-center justify-center cursor-pointer shrink-0"
              >
                <Plus size={16} />
              </button>
            </div>
          </form>

          <div className="divide-y eh-border max-h-72 overflow-y-auto pr-1">
            {filteredTasks.length === 0 && (
              <p className="text-xs eh-muted py-6 text-center">
                No tasks yet. Add your next exam or application deadline above.
              </p>
            )}
            {filteredTasks.map((t) => {
              const dl = daysLeft(t.dueDate);
              const urgent = !t.done && dl <= 2;
              return (
                <div key={t.id} className="flex items-center justify-between gap-2 py-3">
                  <button
                    type="button"
                    onClick={() => onCompleteTask(t.id)}
                    className="flex items-center gap-3 text-left min-w-0 cursor-pointer flex-1"
                  >
                    <span
                      className={`w-4.5 h-4.5 rounded border flex items-center justify-center shrink-0 transition-colors ${
                        t.done
                          ? 'eh-accent-bg border-transparent'
                          : 'border-[var(--eh-border-strong)]'
                      }`}
                    >
                      {t.done && <Check size={11} />}
                    </span>
                    <div className="min-w-0">
                      <p className={`text-sm truncate ${t.done ? 'line-through eh-muted' : 'font-medium'}`}>
                        {t.title}
                      </p>
                      <p
                        className={`text-xs tabular-nums ${
                          urgent ? 'text-amber-700 dark:text-amber-400 font-medium' : 'eh-muted'
                        }`}
                      >
                        {t.kind} · {t.dueDate} ·{' '}
                        {dl < 0 ? `${Math.abs(dl)}d overdue` : dl === 0 ? 'Due today' : `${dl}d left`}
                        {t.done && t.autoCompleted ? ' · Auto-tracked' : ''}
                      </p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdate((p) => ({ ...p, tasks: p.tasks.filter((x) => x.id !== t.id) }))
                    }
                    aria-label={`Delete task ${t.title}`}
                    className="eh-muted hover:text-red-600 p-1.5 cursor-pointer shrink-0"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        <section className="eh-card rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold">{yearMeta.label} Priorities</h2>
            <button
              type="button"
              onClick={() => onOpenStory('roadmaps')}
              className="text-xs font-medium eh-accent-text hover:underline cursor-pointer whitespace-nowrap"
            >
              Roadmaps
            </button>
          </div>
          <ol className="divide-y eh-border text-sm">
            {yearMeta.milestones.map((m, i) => (
              <li key={m} className="py-3 flex items-start gap-3">
                <span className="font-mono text-xs eh-accent-text tabular-nums pt-0.5 shrink-0">
                  0{i + 1}
                </span>
                <span className="leading-snug">{m}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>

      {/* Daily AI News strip (clean hairline list, zero card sandwiches) */}
      <section className="eh-card rounded-xl p-6 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-semibold">AI &amp; Dev Briefing</h2>
          <button
            type="button"
            onClick={() => onOpenStory('ainews')}
            className="text-xs font-medium eh-accent-text hover:underline cursor-pointer whitespace-nowrap"
          >
            All updates ({DAILY_AI_NEWS.length})
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[var(--eh-border)]">
          {topNews.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onOpenStory('ainews')}
              className={`text-left py-3 md:py-1 cursor-pointer group space-y-1.5 ${
                idx === 0 ? 'md:pr-5' : idx === 1 ? 'md:px-5' : 'md:pl-5'
              }`}
            >
              <p className="text-xs font-mono tabular-nums eh-muted">
                {item.date} · {item.source}
              </p>
              <p className="text-sm font-medium leading-snug group-hover:eh-accent-text transition-colors">
                {item.title}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* Weekly Timetable & Quick Notes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="eh-card rounded-xl p-6 space-y-4">
          <h2 className="text-base font-semibold">Weekly Timetable</h2>
          <form onSubmit={addSlot} className="flex flex-wrap gap-2">
            <select
              value={slotDay}
              onChange={(e) => setSlotDay(e.target.value)}
              aria-label="Day of week"
              className="h-9 rounded-lg eh-surface-2 px-2.5 text-xs outline-none"
            >
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
            <input
              type="time"
              value={slotTime}
              onChange={(e) => setSlotTime(e.target.value)}
              aria-label="Time"
              className="h-9 rounded-lg eh-surface-2 px-2.5 text-xs outline-none"
            />
            <input
              value={slotLabel}
              onChange={(e) => setSlotLabel(e.target.value)}
              placeholder="Class or study block"
              maxLength={50}
              className="flex-1 min-w-[120px] h-9 rounded-lg eh-surface-2 px-3 text-xs outline-none"
            />
            <button
              type="submit"
              className="h-9 px-3.5 rounded-lg eh-accent-bg text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              Add slot
            </button>
          </form>
          <div className="divide-y eh-border">
            {state.timetable.length === 0 && (
              <p className="text-xs eh-muted py-5 text-center">
                No timetable slots yet. Add your first class or study block above.
              </p>
            )}
            {state.timetable.map((slot) => (
              <div key={slot.id} className="flex items-center justify-between py-2.5 text-sm gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="font-mono text-xs tabular-nums eh-accent-text shrink-0 w-20">
                    {slot.day} {slot.time}
                  </span>
                  <span className="truncate">{slot.label}</span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onUpdate((p) => ({
                      ...p,
                      timetable: p.timetable.filter((s) => s.id !== slot.id),
                    }))
                  }
                  aria-label={`Remove slot ${slot.label}`}
                  className="eh-muted hover:text-red-600 p-1 cursor-pointer"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="eh-card rounded-xl p-6 space-y-3">
          <h2 className="text-base font-semibold">Scratchpad</h2>
          <textarea
            rows={7}
            value={state.quickNotes}
            onChange={(e) => onUpdate((p) => ({ ...p, quickNotes: e.target.value }))}
            placeholder="Exam hints, formulas, interview reminders…"
            className="w-full rounded-lg eh-surface-2 p-3 text-sm leading-relaxed outline-none focus:border-[var(--eh-accent)] resize-y"
          />
        </section>
      </div>
    </div>
  );
};
