import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, Clock, ExternalLink, RotateCcw, XCircle } from 'lucide-react';
import type { AutoTrackOptions } from '../lib/autoTrack';
import {
  filterTestsByYearAndSubject,
  findSubjectKeyForName,
  getResourcesForSubject,
  TEST_CATALOG,
  todayISO,
  uid,
  YEAR_META,
  type QuizDefinition,
  type TestTrack,
} from '../lib/data';
import { safeExternalUrl } from '../lib/safeUrl';
import type { AppState, YearKey } from '../types';
import { ProgressActionButton, TabPillGlide } from './Interactions';

const TRACKS: TestTrack[] = ['Subject-wise', 'Aptitude & Reasoning', 'Drive Mocks'];
const YEAR_KEYS: YearKey[] = ['1', '2', '3', '4', 'grad'];

export const TestArenaTool: React.FC<{
  state: AppState;
  initialQuizId?: string;
  onUpdate: (fn: (prev: AppState) => AppState) => void;
  onLogActivity: (opts: AutoTrackOptions, extra?: { silent?: boolean }) => void;
}> = ({ state, initialQuizId, onUpdate, onLogActivity }) => {
  const initialQuiz = initialQuizId ? TEST_CATALOG.find((q) => q.id === initialQuizId) || null : null;
  const [track, setTrack] = useState<TestTrack>(
    initialQuiz
      ? initialQuiz.track === 'Skill-wise'
        ? 'Subject-wise'
        : initialQuiz.track
      : 'Subject-wise'
  );
  const [selectedYear, setSelectedYear] = useState<YearKey>(state.year);
  const [branchFilter, setBranchFilter] = useState<'my' | 'all'>('my');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [activeQuiz, setActiveQuiz] = useState<QuizDefinition | null>(initialQuiz);
  const [timed, setTimed] = useState(true);
  const [secsLeft, setSecsLeft] = useState(initialQuiz ? initialQuiz.durationMin * 60 : 0);
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const trackedSubjectKeys = useMemo(
    () =>
      state.subjects
        .map((s) => findSubjectKeyForName(s.name, state.branch))
        .filter((k): k is string => Boolean(k)),
    [state.subjects, state.branch]
  );

  // Tests available strictly for the selected year (and optional branch)
  const yearPool = useMemo(
    () =>
      filterTestsByYearAndSubject(TEST_CATALOG, selectedYear, {
        branch: branchFilter === 'all' ? 'all' : state.branch,
        trackedSubjectKeys,
      }),
    [selectedYear, branchFilter, state.branch, trackedSubjectKeys]
  );

  // Reset subject dropdown if switching year/branch removes the selected subject
  useEffect(() => {
    if (subjectFilter !== 'all' && !yearPool.some((q) => q.subjectKey === subjectFilter)) {
      setSubjectFilter('all');
    }
  }, [yearPool, subjectFilter]);

  const startQuiz = (quiz: QuizDefinition) => {
    setActiveQuiz(quiz);
    setIdx(0);
    setAnswers({});
    setSubmitted(false);
    setSecsLeft(quiz.durationMin * 60);
  };

  const finishQuiz = useCallback(() => {
    if (!activeQuiz || submitted) return;
    const score = activeQuiz.questions.reduce(
      (acc, q, i) => acc + (answers[i] === q.answer ? 1 : 0),
      0
    );
    const total = activeQuiz.questions.length;
    const pct = Math.round((score / total) * 100);
    setSubmitted(true);
    onUpdate((prev) => ({
      ...prev,
      testHistory: [
        {
          id: uid('tst'),
          quizId: activeQuiz.id,
          title: activeQuiz.title,
          track: activeQuiz.track,
          score,
          total,
          pct,
          date: todayISO(),
        },
        ...prev.testHistory.slice(0, 29),
      ],
    }));
    onLogActivity({
      category:
        activeQuiz.track === 'Drive Mocks'
          ? 'placement'
          : activeQuiz.track === 'Subject-wise'
            ? 'study'
            : 'prep',
      label: `Test: ${activeQuiz.title} (${pct}%)`,
      detail: `${score}/${total} correct`,
      matchKeywords: [
        activeQuiz.tag,
        activeQuiz.subjectName || '',
        activeQuiz.title,
        activeQuiz.track === 'Aptitude & Reasoning' ? 'aptitude' : 'test',
      ].filter(Boolean),
    });
  }, [activeQuiz, answers, onLogActivity, onUpdate, submitted]);

  // Pure countdown tick (no side effects inside state updater)
  useEffect(() => {
    if (!activeQuiz || !timed || submitted || secsLeft <= 0) return;
    const t = window.setInterval(() => {
      setSecsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(t);
  }, [activeQuiz, timed, submitted, secsLeft > 0]);

  // Auto-submit safely outside the interval updater when timer hits 0
  useEffect(() => {
    if (activeQuiz && timed && !submitted && secsLeft === 0) {
      finishQuiz();
    }
  }, [activeQuiz, timed, submitted, secsLeft, finishQuiz]);

  const bestByQuiz = useMemo(() => {
    const map: Record<string, number> = {};
    for (const h of state.testHistory) {
      if (map[h.quizId] === undefined || h.pct > map[h.quizId]) {
        map[h.quizId] = h.pct;
      }
    }
    return map;
  }, [state.testHistory]);

  // Catalog view
  if (!activeQuiz) {
    const visibleQuizzes =
      track === 'Subject-wise'
        ? subjectFilter === 'all'
          ? yearPool
          : yearPool.filter((q) => q.subjectKey === subjectFilter)
        : TEST_CATALOG.filter((q) => q.track === track);

    return (
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <p className="text-xs eh-muted tabular-nums">
            {track === 'Subject-wise'
              ? `${YEAR_META[selectedYear].label} · ${visibleQuizzes.length} subject test${visibleQuizzes.length === 1 ? '' : 's'} visible · Attempts saved: ${state.testHistory.length}`
              : `${visibleQuizzes.length} tests available · Attempts saved: ${state.testHistory.length}`}
          </p>
          <label className="inline-flex items-center gap-2 text-xs cursor-pointer select-none">
            <input
              type="checkbox"
              checked={timed}
              onChange={(e) => setTimed(e.target.checked)}
              className="accent-[var(--eh-accent)]"
            />
            <span>Countdown timer</span>
          </label>
        </div>

        <TabPillGlide
          value={track}
          onChange={setTrack}
          options={TRACKS.map((t) => ({
            id: t,
            label:
              t === 'Subject-wise'
                ? 'Subject Tests'
                : t === 'Aptitude & Reasoning'
                  ? 'Aptitude'
                  : t,
          }))}
        />

        {/* Year-wise & Subject-wise controls */}
        {track === 'Subject-wise' && (
          <div className="space-y-3 p-4 rounded-xl eh-surface-2 border eh-border">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-medium eh-muted">Year</span>
              <button
                type="button"
                onClick={() => setBranchFilter((b) => (b === 'my' ? 'all' : 'my'))}
                className="h-7 px-2.5 rounded-md eh-surface border eh-border text-[11px] font-medium hover:border-[var(--eh-border-strong)] cursor-pointer"
              >
                {branchFilter === 'my' ? `Showing ${state.branch} (+ tracked)` : 'Showing all branches'}
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Select year">
              {YEAR_KEYS.map((yk) => {
                const active = selectedYear === yk;
                return (
                  <button
                    key={yk}
                    type="button"
                    onClick={() => setSelectedYear(yk)}
                    className={`h-8 px-3 rounded-lg text-xs font-medium border cursor-pointer transition-colors ${
                      active
                        ? 'eh-accent-bg border-transparent'
                        : 'eh-surface eh-border eh-muted hover:text-[var(--eh-text)]'
                    }`}
                  >
                    {yk === 'grad' ? 'Graduate' : YEAR_META[yk].label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-1">
              <label htmlFor="subject-test-filter" className="text-xs font-medium eh-muted shrink-0">
                Subject in {YEAR_META[selectedYear].short}:
              </label>
              <select
                id="subject-test-filter"
                value={subjectFilter}
                onChange={(e) => setSubjectFilter(e.target.value)}
                className="flex-1 h-9 rounded-lg eh-surface border eh-border px-3 text-xs outline-none focus:border-[var(--eh-accent)]"
              >
                <option value="all">
                  All {YEAR_META[selectedYear].label} subjects ({yearPool.length})
                </option>
                {yearPool.map((q) => (
                  <option key={q.id} value={q.subjectKey || q.id}>
                    {q.subjectName || q.title}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {visibleQuizzes.length === 0 ? (
          <div className="p-8 rounded-xl eh-surface-2 border eh-border text-center space-y-2">
            <p className="text-sm font-semibold">No subject tests match this filter</p>
            <p className="text-xs eh-muted">
              Switch to “Showing all branches” or pick another year to practice other subjects.
            </p>
            {branchFilter === 'my' && (
              <button
                type="button"
                onClick={() => setBranchFilter('all')}
                className="mt-1 h-8 px-3.5 rounded-lg eh-accent-bg text-xs font-semibold cursor-pointer"
              >
                Show all branches in {YEAR_META[selectedYear].label}
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {visibleQuizzes.map((quiz) => {
              const best = bestByQuiz[quiz.id];
              const isTracked = quiz.subjectKey ? trackedSubjectKeys.includes(quiz.subjectKey) : false;
              return (
                <div
                  key={quiz.id}
                  className="p-4 rounded-xl eh-surface-2 flex flex-col justify-between gap-3 border eh-border"
                >
                  <div className="space-y-1">
                    <p className="text-[11px] eh-accent-text font-mono">
                      {quiz.tag} · {quiz.questions.length} Qs · {quiz.durationMin} min
                      {isTracked ? ' · Tracked' : ''}
                    </p>
                    <h3 className="text-sm font-semibold">{quiz.title}</h3>
                    {quiz.track === 'Subject-wise' && quiz.years && (
                      <p className="text-[11px] eh-muted">
                        {quiz.subjectName} · {quiz.years.map((y) => YEAR_META[y].short).join(', ')}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-2 border-t eh-border">
                    <span className="text-xs eh-muted font-mono tabular-nums">
                      {best !== undefined ? `Best: ${best}%` : 'Not tried'}
                    </span>
                    <button
                      type="button"
                      onClick={() => startQuiz(quiz)}
                      className="min-h-[34px] px-3.5 rounded-lg eh-accent-bg text-xs font-semibold cursor-pointer"
                    >
                      Start
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {state.testHistory.length > 0 && (
          <div className="space-y-2 pt-2">
            <h4 className="text-xs font-semibold eh-muted">Recent Attempts</h4>
            <div className="divide-y eh-border rounded-xl eh-surface-2 border eh-border overflow-hidden">
              {state.testHistory.slice(0, 6).map((h) => (
                <div key={h.id} className="px-4 py-2.5 flex items-center justify-between gap-3 text-xs">
                  <span className="truncate font-medium">{h.title}</span>
                  <span className="font-mono tabular-nums shrink-0 eh-muted">
                    {h.score}/{h.total} · {h.pct}% · {h.date}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // Review screen
  if (submitted) {
    const score = activeQuiz.questions.reduce(
      (acc, q, i) => acc + (answers[i] === q.answer ? 1 : 0),
      0
    );
    const total = activeQuiz.questions.length;
    const pct = Math.round((score / total) * 100);

    return (
      <div className="space-y-4">
        <div className="p-5 rounded-2xl eh-surface-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-xs eh-muted">{activeQuiz.title}</p>
            <h3 className="text-2xl font-bold font-display tabular-nums eh-accent-text mt-0.5">
              {score} / {total} ({pct}%)
            </h3>
            <p className="text-xs eh-muted mt-1">
              {pct >= 80
                ? 'Strong accuracy — ready for timed campus rounds.'
                : pct >= 50
                ? 'Solid start — review explanations below and retry.'
                : 'Keep practicing — focus on the missed concepts below.'}
            </p>
          </div>
          <div className="flex gap-2 shrink-0">
            <button
              type="button"
              onClick={() => startQuiz(activeQuiz)}
              className="min-h-[38px] px-3.5 rounded-xl eh-surface text-xs font-medium flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw size={14} /> Retry
            </button>
            <button
              type="button"
              onClick={() => setActiveQuiz(null)}
              className="min-h-[38px] px-3.5 rounded-xl eh-accent-bg text-xs font-semibold cursor-pointer"
            >
              All Tests
            </button>
          </div>
        </div>

        <div className="space-y-2.5">
          {activeQuiz.questions.map((q, i) => {
            const picked = answers[i];
            const ok = picked === q.answer;
            return (
              <div key={q.q} className="p-4 rounded-2xl eh-surface-2 space-y-1.5">
                <div className="flex items-start gap-2">
                  {ok ? (
                    <CheckCircle2 size={16} className="eh-accent-text shrink-0 mt-0.5" />
                  ) : (
                    <XCircle size={16} className="text-red-500 shrink-0 mt-0.5" />
                  )}
                  <p className="text-sm font-medium">{q.q}</p>
                </div>
                <p className="text-xs eh-muted pl-6">
                  Answer: <span className="text-[var(--eh-text)] font-medium">{q.options[q.answer]}</span>
                  {picked !== undefined && !ok ? ` · Your pick: ${q.options[picked]}` : ''}
                </p>
                <p className="text-xs eh-muted pl-6 leading-relaxed">{q.explain}</p>
              </div>
            );
          })}
        </div>

        {/* Free Study Resources for Reviewing This Test */}
        <div className="p-4 rounded-2xl eh-surface-2 space-y-2">
          <p className="text-xs font-semibold">Revise this topic for free</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {getResourcesForSubject(`${activeQuiz.tag} ${activeQuiz.title}`, state.branch)
              .resources.slice(0, 3)
              .map((res) => (
                <a
                  key={res.title}
                  href={safeExternalUrl(res.url) || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    onLogActivity(
                      {
                        category: 'study',
                        label: `Revised after test: ${res.title}`,
                        detail: activeQuiz.tag,
                      },
                      { silent: true }
                    )
                  }
                  className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl eh-surface border eh-border hover:border-[var(--eh-accent)]/50 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-medium truncate">{res.source}</p>
                    <p className="text-[11px] eh-muted truncate">{res.type}</p>
                  </div>
                  <ExternalLink size={12} className="eh-muted shrink-0" />
                </a>
              ))}
          </div>
        </div>
      </div>
    );
  }

  // Active quiz runner
  const q = activeQuiz.questions[idx];
  const answeredCount = Object.keys(answers).length;
  const mins = String(Math.floor(secsLeft / 60)).padStart(2, '0');
  const rem = String(secsLeft % 60).padStart(2, '0');

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setActiveQuiz(null)}
          className="inline-flex items-center gap-1.5 text-xs eh-muted hover:text-[var(--eh-text)] cursor-pointer"
        >
          <ArrowLeft size={14} /> Exit test
        </button>
        <div className="flex items-center gap-3 text-xs font-mono tabular-nums">
          <span className="eh-muted">
            Q {idx + 1}/{activeQuiz.questions.length}
          </span>
          {timed && (
            <span className={`inline-flex items-center gap-1 ${secsLeft <= 60 ? 'text-amber-500' : 'eh-accent-text'}`}>
              <Clock size={13} /> {mins}:{rem}
            </span>
          )}
        </div>
      </div>

      <div className="h-1.5 rounded-full eh-surface-2 overflow-hidden">
        <div
          className="h-full eh-accent-bg rounded-full transition-all duration-200"
          style={{ width: `${((idx + 1) / activeQuiz.questions.length) * 100}%` }}
        />
      </div>

      <div className="p-5 rounded-2xl eh-surface-2 space-y-4">
        <p className="text-xs eh-muted">{activeQuiz.title}</p>
        <h3 className="text-base font-semibold leading-snug">{q.q}</h3>

        <div className="space-y-2">
          {q.options.map((opt, optIdx) => {
            const selected = answers[idx] === optIdx;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => setAnswers((prev) => ({ ...prev, [idx]: optIdx }))}
                className={`w-full text-left p-3.5 rounded-xl text-sm border transition-colors cursor-pointer ${
                  selected
                    ? 'eh-accent-soft border-[var(--eh-accent)]/50 font-medium'
                    : 'eh-surface eh-border hover:border-[var(--eh-accent)]/40'
                }`}
              >
                <span className="font-mono text-xs mr-2 opacity-70">
                  {String.fromCharCode(65 + optIdx)}.
                </span>
                {opt}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          disabled={idx === 0}
          onClick={() => setIdx((i) => Math.max(0, i - 1))}
          className="min-h-[40px] px-4 rounded-xl eh-surface-2 text-xs font-medium disabled:opacity-40 cursor-pointer"
        >
          Previous
        </button>

        {idx < activeQuiz.questions.length - 1 ? (
          <button
            type="button"
            onClick={() => setIdx((i) => Math.min(activeQuiz.questions.length - 1, i + 1))}
            className="min-h-[40px] px-5 rounded-xl eh-accent-bg text-xs font-semibold cursor-pointer"
          >
            Next Question
          </button>
        ) : (
          <ProgressActionButton
            label={`Submit Test (${answeredCount}/${activeQuiz.questions.length})`}
            workingLabel="Grading…"
            doneLabel="Graded"
            onAction={finishQuiz}
          />
        )}
      </div>
    </div>
  );
};
