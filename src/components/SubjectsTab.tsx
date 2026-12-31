import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  Check,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  MoreVertical,
  Plus,
  Square,
  Timer,
  Trash2,
  Trophy,
} from 'lucide-react';
import libraryBannerImg from '../assets/images/study_banner_library_1798728211254.jpg';
import type { AutoTrackOptions } from '../lib/autoTrack';
import {
  BRANCHES,
  getResourcesForSubject,
  SUBJECT_SUGGESTIONS,
  uid,
} from '../lib/data';
import { safeExternalUrl } from '../lib/safeUrl';
import type { AppState, BranchKey } from '../types';
import { OriginMenu, TabPillGlide } from './Interactions';
import type { StoryId } from './StoryModal';

export const SubjectsTab: React.FC<{
  state: AppState;
  query: string;
  onUpdate: (fn: (prev: AppState) => AppState) => void;
  onLogActivity: (opts: AutoTrackOptions, extra?: { silent?: boolean }) => void;
  onOpenStory: (
    id: StoryId,
    opts?: { quizId?: string; adviserMode?: 'role' | 'company'; adviserId?: string }
  ) => void;
}> = ({ state, query, onUpdate, onLogActivity, onOpenStory }) => {
  const [view, setView] = useState<'my' | 'library'>('my');
  const [libBranch, setLibBranch] = useState<BranchKey>(state.branch);
  const [openRes, setOpenRes] = useState<Record<string, boolean>>({});
  const [libSearch, setLibSearch] = useState('');
  const [name, setName] = useState('');
  const [newItemMap, setNewItemMap] = useState<Record<string, string>>({});
  const [bannerError, setBannerError] = useState(false);

  const suggestions = SUBJECT_SUGGESTIONS[state.branch].filter(
    (s) => !state.subjects.some((sub) => sub.name.toLowerCase() === s.toLowerCase())
  );

  const addSubject = (title: string) => {
    const clean = title.trim().slice(0, 70);
    if (!clean) return;
    if (state.subjects.some((sub) => sub.name.toLowerCase() === clean.toLowerCase())) return;
    onUpdate((prev) => ({
      ...prev,
      subjects: [
        ...prev.subjects,
        {
          id: uid('sub'),
          name: clean,
          notes: '',
          checklist: [
            { id: uid('ck'), text: 'Complete syllabus notes', done: false },
            { id: uid('ck'), text: 'Watch core lectures / lab', done: false },
            { id: uid('ck'), text: 'Solve previous year paper', done: false },
          ],
        },
      ],
    }));
    setName('');
  };

  const q = query.trim().toLowerCase();
  const visible = state.subjects.filter(
    (s) => !q || s.name.toLowerCase().includes(q) || s.notes.toLowerCase().includes(q)
  );

  const libQuery = (libSearch || query).trim().toLowerCase();
  const librarySubjects = SUBJECT_SUGGESTIONS[libBranch].filter((s) => {
    if (!libQuery) return true;
    const pack = getResourcesForSubject(s, libBranch);
    return (
      s.toLowerCase().includes(libQuery) ||
      pack.keyTopics.some((t) => t.toLowerCase().includes(libQuery)) ||
      pack.resources.some((r) => `${r.title} ${r.source} ${r.type}`.toLowerCase().includes(libQuery))
    );
  });

  const addKeyTopicsToChecklist = (subId: string, topics: string[]) => {
    onUpdate((prev) => ({
      ...prev,
      subjects: prev.subjects.map((x) => {
        if (x.id !== subId) return x;
        const existing = new Set(x.checklist.map((c) => c.text.toLowerCase()));
        const additions = topics
          .filter((t) => !existing.has(t.toLowerCase()))
          .map((t) => ({ id: uid('ck'), text: t, done: false }));
        if (additions.length === 0) return x;
        return { ...x, checklist: [...x.checklist, ...additions] };
      }),
    }));
  };

  return (
    <div className="space-y-6">
      {/* Clean editorial banner header */}
      <section className="eh-card rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-[1.25fr_0.75fr] items-stretch">
        <div className="p-6 flex flex-col justify-between gap-4">
          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Subjects &amp; Study</h1>
            <p className="text-sm eh-muted max-w-lg leading-relaxed">
              Track your semester syllabus with built-in free lectures, notes, virtual labs, previous year papers, and matching quizzes.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onOpenStory('courses')}
              className="h-9 px-3.5 rounded-lg eh-accent-bg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Award size={14} /> Free Certs
            </button>
            <button
              type="button"
              onClick={() => onOpenStory('resources')}
              className="h-9 px-3.5 rounded-lg eh-surface-2 hover:border-[var(--eh-border-strong)] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <BookOpen size={14} /> All Links
            </button>
            <button
              type="button"
              onClick={() => onOpenStory('timer')}
              className="h-9 px-3.5 rounded-lg eh-surface-2 hover:border-[var(--eh-border-strong)] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Timer size={14} /> Focus Timer
            </button>
          </div>
        </div>
        <div className="hidden md:block relative min-h-[160px] bg-[#16221C]">
          {!bannerError && (
            <img
              src={libraryBannerImg}
              alt="Quiet contemporary engineering library reading space"
              referrerPolicy="no-referrer"
              onError={() => setBannerError(true)}
              className="w-full h-full object-cover absolute inset-0"
            />
          )}
        </div>
      </section>

      <TabPillGlide
        value={view}
        onChange={setView}
        className="max-w-sm"
        options={[
          { id: 'my', label: `My Subjects (${state.subjects.length})` },
          { id: 'library', label: 'Subject Library' },
        ]}
      />

      {view === 'my' && (
        <>
          <div className="eh-card rounded-xl p-5 space-y-3">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                addSubject(name);
              }}
              className="flex gap-2"
            >
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Add a subject (e.g. Operating Systems)…"
                maxLength={70}
                className="flex-1 h-10 rounded-lg eh-surface-2 px-3.5 text-sm outline-none focus:border-[var(--eh-accent)]"
              />
              <button
                type="submit"
                className="h-10 px-4 rounded-lg eh-accent-bg text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
              >
                <Plus size={15} /> Add
              </button>
            </form>

            {suggestions.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {suggestions.slice(0, 6).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => addSubject(s)}
                    className="h-8 px-2.5 rounded-md eh-surface-2 text-xs eh-muted hover:text-[var(--eh-accent)] cursor-pointer transition-colors"
                  >
                    + {s}
                  </button>
                ))}
              </div>
            )}
          </div>

          {visible.length === 0 ? (
            <div className="eh-card rounded-xl p-10 text-center space-y-1.5">
              <p className="text-sm font-semibold">No subjects added yet</p>
              <p className="text-xs eh-muted">
                Pick a suggestion above or browse the Subject Library for curated free links.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {visible.map((sub) => {
                const total = sub.checklist.length;
                const done = sub.checklist.filter((c) => c.done).length;
                const pct = total ? Math.round((done / total) * 100) : 0;
                const itemVal = newItemMap[sub.id] || '';
                const matched = getResourcesForSubject(sub.name, state.branch);
                const isResExpanded = openRes[sub.id] ?? true;

                return (
                  <article key={sub.id} className="eh-card rounded-xl p-5 space-y-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h2 className="text-base font-semibold truncate">{sub.name}</h2>
                        <p className="text-xs eh-muted tabular-nums mt-0.5">
                          {done}/{total} done · {pct}%
                        </p>
                      </div>
                      <OriginMenu
                        ariaLabel={`Options for ${sub.name}`}
                        trigger={<MoreVertical size={16} className="eh-muted" />}
                        items={[
                          {
                            label: 'Practice quiz',
                            onClick: () => onOpenStory('tests', { quizId: matched.quizId }),
                          },
                          {
                            label: 'Mark all complete',
                            onClick: () => {
                              onUpdate((prev) => ({
                                ...prev,
                                subjects: prev.subjects.map((x) =>
                                  x.id === sub.id
                                    ? {
                                        ...x,
                                        checklist: x.checklist.map((c) => ({ ...c, done: true })),
                                      }
                                    : x
                                ),
                              }));
                              onLogActivity({
                                category: 'study',
                                label: `Finished subject: ${sub.name}`,
                                detail: `${sub.checklist.length} topics`,
                                matchKeywords: [sub.name, 'revision', 'exam'],
                              });
                            },
                          },
                          {
                            label: 'Delete subject',
                            danger: true,
                            onClick: () =>
                              onUpdate((prev) => ({
                                ...prev,
                                subjects: prev.subjects.filter((x) => x.id !== sub.id),
                              })),
                          },
                        ]}
                      />
                    </div>

                    <div className="h-1.5 rounded-full bg-[var(--eh-surface-2)] overflow-hidden">
                      <div
                        className="h-full eh-accent-bg rounded-full transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>

                    <textarea
                      rows={2}
                      value={sub.notes}
                      onChange={(e) =>
                        onUpdate((prev) => ({
                          ...prev,
                          subjects: prev.subjects.map((x) =>
                            x.id === sub.id ? { ...x, notes: e.target.value } : x
                          ),
                        }))
                      }
                      placeholder="Unit notes, important questions, exam weightage…"
                      className="w-full rounded-lg eh-surface-2 p-2.5 text-xs outline-none focus:border-[var(--eh-accent)] resize-y"
                    />

                    <div className="divide-y eh-border">
                      {sub.checklist.map((ck) => (
                        <div key={ck.id} className="flex items-center justify-between gap-2 py-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              const turningDone = !ck.done;
                              onUpdate((prev) => ({
                                ...prev,
                                subjects: prev.subjects.map((x) =>
                                  x.id === sub.id
                                    ? {
                                        ...x,
                                        checklist: x.checklist.map((c) =>
                                          c.id === ck.id ? { ...c, done: !c.done } : c
                                        ),
                                      }
                                    : x
                                ),
                              }));
                              if (turningDone) {
                                onLogActivity({
                                  category: 'study',
                                  label: `Studied: ${ck.text}`,
                                  detail: sub.name,
                                  matchKeywords: [ck.text, sub.name],
                                });
                              }
                            }}
                            className="flex items-center gap-2 text-left text-xs min-w-0 cursor-pointer py-0.5 flex-1"
                          >
                            {ck.done ? (
                              <CheckSquare size={15} className="eh-accent-text shrink-0" />
                            ) : (
                              <Square size={15} className="eh-muted shrink-0" />
                            )}
                            <span className={ck.done ? 'line-through eh-muted truncate' : 'truncate'}>
                              {ck.text}
                            </span>
                          </button>
                          <button
                            type="button"
                            aria-label={`Remove ${ck.text}`}
                            onClick={() =>
                              onUpdate((prev) => ({
                                ...prev,
                                subjects: prev.subjects.map((x) =>
                                  x.id === sub.id
                                    ? { ...x, checklist: x.checklist.filter((c) => c.id !== ck.id) }
                                    : x
                                ),
                              }))
                            }
                            className="eh-muted hover:text-red-600 p-1 cursor-pointer"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      ))}
                    </div>

                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!itemVal.trim()) return;
                        onUpdate((prev) => ({
                          ...prev,
                          subjects: prev.subjects.map((x) =>
                            x.id === sub.id
                              ? {
                                  ...x,
                                  checklist: [
                                    ...x.checklist,
                                    { id: uid('ck'), text: itemVal.trim().slice(0, 80), done: false },
                                  ],
                                }
                              : x
                          ),
                        }));
                        setNewItemMap((m) => ({ ...m, [sub.id]: '' }));
                      }}
                      className="flex gap-2"
                    >
                      <input
                        value={itemVal}
                        onChange={(e) => setNewItemMap((m) => ({ ...m, [sub.id]: e.target.value }))}
                        placeholder="Add syllabus topic…"
                        maxLength={80}
                        className="flex-1 h-9 rounded-lg eh-surface-2 px-3 text-xs outline-none"
                      />
                      <button
                        type="submit"
                        className="h-9 px-3 rounded-lg eh-surface-2 text-xs font-medium hover:text-[var(--eh-accent)] cursor-pointer whitespace-nowrap"
                      >
                        Add topic
                      </button>
                    </form>

                    {/* Free study links (flat hairline divider, zero nested cards) */}
                    <div className="pt-3 border-t eh-border space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setOpenRes((m) => ({ ...m, [sub.id]: !isResExpanded }))}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold eh-accent-text cursor-pointer"
                        >
                          <BookOpen size={13} />
                          Resources ({matched.resources.length})
                          {isResExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenStory('tests', { quizId: matched.quizId })}
                          className="inline-flex items-center gap-1 text-xs eh-muted hover:text-[var(--eh-accent)] cursor-pointer"
                        >
                          <Trophy size={12} /> Take Quiz
                        </button>
                      </div>

                      {isResExpanded && (
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2 text-[11px] eh-muted">
                            <span className="truncate">{matched.matchedTitle}</span>
                            <button
                              type="button"
                              onClick={() => addKeyTopicsToChecklist(sub.id, matched.keyTopics)}
                              className="eh-accent-text hover:underline cursor-pointer whitespace-nowrap shrink-0"
                            >
                              + Import topics
                            </button>
                          </div>
                          <div className="divide-y eh-border">
                            {matched.resources.map((res) => (
                              <a
                                key={`${sub.id}-${res.title}`}
                                href={safeExternalUrl(res.url) || '#'}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() =>
                                  onLogActivity(
                                    {
                                      category: 'study',
                                      label: `Studied: ${res.title}`,
                                      detail: `${sub.name} · ${res.type}`,
                                      matchKeywords: [sub.name, 'notes', 'study'],
                                    },
                                    { silent: true }
                                  )
                                }
                                className="flex items-center justify-between gap-2 py-2 text-xs hover:eh-accent-text transition-colors"
                              >
                                <div className="min-w-0">
                                  <p className="font-medium truncate">{res.title}</p>
                                  <p className="text-[11px] eh-muted">
                                    {res.source} · {res.type}
                                  </p>
                                </div>
                                <ExternalLink size={12} className="eh-muted shrink-0" />
                              </a>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}

              {visible.length === 1 && !q && suggestions.length > 0 && (
                <aside className="eh-card rounded-xl p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-xs eh-muted">{state.branch} starter pack</p>
                    <h2 className="text-base font-semibold">Add your next core subjects</h2>
                    <p className="text-xs eh-muted leading-relaxed">
                      Each subject automatically attaches curated lectures, notes, labs, PYQs, and a matching quiz.
                    </p>
                  </div>
                  <div className="divide-y eh-border">
                    {suggestions.slice(0, 5).map((s) => (
                      <div key={s} className="py-2.5 flex items-center justify-between gap-3">
                        <span className="text-sm truncate">{s}</span>
                        <button
                          type="button"
                          onClick={() => addSubject(s)}
                          className="h-7 px-2.5 rounded-md eh-surface-2 hover:eh-accent-soft text-xs font-medium inline-flex items-center gap-1 cursor-pointer shrink-0 transition-colors"
                        >
                          <Plus size={12} /> Track
                        </button>
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setView('library')}
                    className="h-9 px-3.5 rounded-lg eh-surface-2 hover:border-[var(--eh-border-strong)] text-xs font-medium cursor-pointer self-start"
                  >
                    Browse full library
                  </button>
                </aside>
              )}
            </div>
          )}
        </>
      )}

      {view === 'library' && (
        <div className="space-y-4">
          <div className="flex gap-1.5 overflow-x-auto eh-no-scrollbar pb-1">
            {BRANCHES.map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => setLibBranch(b)}
                className={`h-8 px-3 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer border transition-colors ${
                  libBranch === b
                    ? 'eh-accent-bg border-transparent'
                    : 'eh-card eh-muted hover:text-[var(--eh-text)]'
                }`}
              >
                {b}
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <input
              value={libSearch}
              onChange={(e) => setLibSearch(e.target.value)}
              placeholder={`Search ${libBranch} subjects, textbooks, labs…`}
              className="flex-1 h-10 rounded-lg eh-card px-3.5 text-sm outline-none focus:border-[var(--eh-accent)]"
            />
            <span className="text-xs eh-muted whitespace-nowrap shrink-0 tabular-nums px-1">
              {librarySubjects.length} subjects ·{' '}
              {librarySubjects.reduce(
                (acc, s) => acc + getResourcesForSubject(s, libBranch).resources.length,
                0
              )}{' '}
              free links
            </span>
          </div>

          {librarySubjects.length === 0 ? (
            <div className="eh-card rounded-xl p-10 text-center text-sm eh-muted">
              No subjects match “{libSearch}” in {libBranch}.
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {librarySubjects.map((subj) => {
                const matched = getResourcesForSubject(subj, libBranch);
                const added = state.subjects.some(
                  (x) => x.name.toLowerCase() === subj.toLowerCase()
                );

                return (
                  <article key={`${libBranch}-${subj}`} className="eh-card rounded-xl p-5 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs eh-muted">
                          {libBranch} · {matched.resources.length} free resources
                        </p>
                        <h2 className="text-base font-semibold leading-snug">{subj}</h2>
                      </div>
                      <button
                        type="button"
                        disabled={added}
                        onClick={() => addSubject(subj)}
                        className={`shrink-0 h-8 px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1 cursor-pointer ${
                          added ? 'eh-surface-2 eh-muted cursor-default' : 'eh-accent-bg'
                        }`}
                      >
                        {added ? <Check size={13} /> : <Plus size={13} />}
                        {added ? 'Tracked' : 'Track'}
                      </button>
                    </div>

                    <p className="text-xs eh-muted leading-relaxed">
                      {matched.keyTopics.join(' · ')}
                    </p>

                    <div className="divide-y eh-border pt-1">
                      {matched.resources.map((res) => (
                        <a
                          key={`${subj}-${res.title}`}
                          href={safeExternalUrl(res.url) || '#'}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() =>
                            onLogActivity(
                              {
                                category: 'study',
                                label: `Opened resource: ${res.title}`,
                                detail: `${subj} · ${res.source}`,
                              },
                              { silent: true }
                            )
                          }
                          className="flex items-center justify-between gap-2 py-2 text-xs hover:eh-accent-text transition-colors"
                        >
                          <div className="min-w-0">
                            <p className="font-medium truncate">{res.title}</p>
                            <p className="text-[11px] eh-muted">
                              {res.source} · {res.type}
                            </p>
                          </div>
                          <ExternalLink size={12} className="eh-muted shrink-0" />
                        </a>
                      ))}
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t eh-border text-xs">
                      <button
                        type="button"
                        onClick={() => onOpenStory('tests', { quizId: matched.quizId })}
                        className="eh-accent-text font-medium hover:underline cursor-pointer"
                      >
                        Practice matching quiz
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenStory('courses')}
                        className="eh-muted hover:text-[var(--eh-text)] cursor-pointer"
                      >
                        Free certs
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
