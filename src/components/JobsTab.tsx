import React, { useMemo, useState } from 'react';
import { ExternalLink, Mail, Plus, ShieldAlert, Target, Trash2, Trophy } from 'lucide-react';
import type { AutoTrackOptions } from '../lib/autoTrack';
import {
  COMPANY_ADVISER,
  INTERNSHIP_SAFETY_TIPS,
  JOB_PORTALS,
  todayISO,
  uid,
  YEAR_META,
  type JobPortalItem,
  type OpportunityTrack,
} from '../lib/data';
import { safeExternalUrl } from '../lib/safeUrl';
import type { AppState, JobStatus } from '../types';
import { LiquidHeartButton, ProgressActionButton, TabPillGlide } from './Interactions';

const STATUSES: JobStatus[] = ['Saved', 'Applied', 'Interview', 'Offer'];

function matchCompanyAdviserId(companyName: string): string | undefined {
  const lower = companyName.toLowerCase();
  const match = COMPANY_ADVISER.find((c) =>
    c.name
      .toLowerCase()
      .split(/[\s/]+/)
      .some((token) => token.length >= 3 && lower.includes(token))
  );
  return match?.id;
}

export const JobsTab: React.FC<{
  state: AppState;
  query: string;
  onUpdate: (fn: (prev: AppState) => AppState) => void;
  onOpenCompanyAdviser: (companyId?: string) => void;
  onOpenQuiz?: (quizId: string) => void;
  onLogActivity: (opts: AutoTrackOptions, extra?: { silent?: boolean }) => void;
  onToast: (msg: string) => void;
}> = ({ state, query, onUpdate, onOpenCompanyAdviser, onOpenQuiz, onLogActivity, onToast }) => {
  const [section, setSection] = useState<'explore' | 'tracker'>('explore');
  const [trackFilter, setTrackFilter] = useState<'All' | OpportunityTrack>('All');
  const [filter, setFilter] = useState<'All' | JobStatus>('All');
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [link, setLink] = useState('');

  const [helperRole, setHelperRole] = useState('');
  const [helperEmail, setHelperEmail] = useState('');
  const [helperNote, setHelperNote] = useState('');

  const addJob = (e: React.FormEvent) => {
    e.preventDefault();
    if (!company.trim() || !role.trim()) return;
    const validLink = safeExternalUrl(link) || '';
    const savedCompany = company.trim().slice(0, 60);
    const savedRole = role.trim().slice(0, 70);
    onUpdate((prev) => ({
      ...prev,
      jobs: [
        {
          id: uid('job'),
          company: savedCompany,
          role: savedRole,
          link: validLink,
          status: 'Saved',
          notes: '',
          saved: true,
          updatedAt: todayISO(),
        },
        ...prev.jobs,
      ],
    }));
    setCompany('');
    setRole('');
    setLink('');
    onLogActivity({
      category: 'placement',
      label: `Tracked role: ${savedRole}`,
      detail: savedCompany,
    });
  };

  const generateDraft = () => {
    const target = helperRole.trim() || 'Engineering Intern';
    const studentName = state.name || 'BTech Student';
    const skillsLine = state.resume.skills
      ? state.resume.skills.split(',').slice(0, 5).join(', ')
      : state.branch;
    const draft = [
      'Hi Hiring Team,',
      '',
      `I am ${studentName}, a ${YEAR_META[state.year].label} ${state.branch} student applying for the ${target} opportunity.`,
      `I have hands-on experience with ${skillsLine} and have built practical projects listed in my resume.`,
      '',
      'I would appreciate the chance to contribute and learn with your team. Happy to share my GitHub and resume PDF.',
      '',
      'Best regards,',
      studentName,
      state.resume.phone || '',
    ]
      .filter((line, i, arr) => !(line === '' && arr[i - 1] === ''))
      .join('\n');
    setHelperNote(draft);
    onLogActivity({
      category: 'placement',
      label: `Drafted cover note: ${target}`,
      detail: 'Manual email draft',
      matchKeywords: [target, 'cover', 'apply'],
    });
  };

  const openMailDraft = () => {
    const subject = encodeURIComponent(
      `Application: ${helperRole.trim() || 'Engineering Role'} — ${state.name || 'Student'}`
    );
    const body = encodeURIComponent(helperNote);
    const to = encodeURIComponent(helperEmail.trim());
    const a = document.createElement('a');
    a.href = `mailto:${to}?subject=${subject}&body=${body}`;
    a.click();
    onToast('Opened email draft — review and send');
  };

  const q = query.trim().toLowerCase();
  const visible = state.jobs.filter((j) => {
    if (filter !== 'All' && j.status !== filter) return false;
    if (q && !`${j.company} ${j.role} ${j.status}`.toLowerCase().includes(q)) return false;
    return true;
  });

  const trackCounts = useMemo(() => {
    const counts = { noInterview: 0, assessment: 0, freelancing: 0 };
    for (const p of JOB_PORTALS) {
      if (p.track === 'No Interview') counts.noInterview += 1;
      else if (p.track === 'Assessment / Test') counts.assessment += 1;
      else counts.freelancing += 1;
    }
    return counts;
  }, []);

  const filteredPortals = useMemo(() => {
    return JOB_PORTALS.filter((p) => {
      if (trackFilter !== 'All' && p.track !== trackFilter) return false;
      if (q && !`${p.name} ${p.track} ${p.payModel} ${p.howToEnter} ${p.desc}`.toLowerCase().includes(q))
        return false;
      return true;
    });
  }, [trackFilter, q]);

  const trackOpportunity = (portal: JobPortalItem) => {
    const already = state.jobs.some((j) => j.company.toLowerCase() === portal.name.toLowerCase());
    if (already) {
      onToast(`${portal.name} is already in your tracker`);
      return;
    }
    onUpdate((prev) => ({
      ...prev,
      jobs: [
        {
          id: uid('job'),
          company: portal.name.slice(0, 60),
          role: `${portal.track} Opportunity`.slice(0, 70),
          link: safeExternalUrl(portal.url) || '',
          status: 'Saved',
          notes: portal.howToEnter,
          saved: true,
          updatedAt: todayISO(),
        },
        ...prev.jobs,
      ],
    }));
    onLogActivity({
      category: 'placement',
      label: `Saved opportunity: ${portal.name}`,
      detail: portal.track,
    });
    onToast(`Added ${portal.name} to Tracker`);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Jobs, Internships &amp; Gigs</h1>
        <p className="text-sm eh-muted">
          {JOB_PORTALS.length} verified platforms — {trackCounts.noInterview} direct, {trackCounts.assessment} test-based, and {trackCounts.freelancing} freelancing.
        </p>
      </div>

      <TabPillGlide
        value={section}
        onChange={setSection}
        className="max-w-md"
        options={[
          { id: 'explore', label: `Portals (${JOB_PORTALS.length})` },
          { id: 'tracker', label: `My Tracker (${state.jobs.length})` },
        ]}
      />

      {section === 'explore' && (
        <div className="space-y-5">
          <div className="flex gap-1.5 overflow-x-auto eh-no-scrollbar pb-1">
            {(
              [
                { id: 'All', label: `All · ${JOB_PORTALS.length}` },
                { id: 'No Interview', label: `No Interview · ${trackCounts.noInterview}` },
                { id: 'Assessment / Test', label: `Test / Assessment · ${trackCounts.assessment}` },
                { id: 'Freelancing', label: `Freelancing · ${trackCounts.freelancing}` },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTrackFilter(opt.id)}
                className={`shrink-0 h-8 px-3 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer border transition-colors ${
                  trackFilter === opt.id
                    ? 'eh-accent-bg border-transparent'
                    : 'eh-card eh-muted hover:text-[var(--eh-text)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {filteredPortals.length === 0 ? (
            <div className="eh-card rounded-xl p-10 text-center text-sm eh-muted">
              No platforms match this filter.
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {filteredPortals.map((portal) => {
                const tracked = state.jobs.some(
                  (j) => j.company.toLowerCase() === portal.name.toLowerCase()
                );
                const trackColor =
                  portal.track === 'No Interview'
                    ? 'eh-accent-text'
                    : portal.track === 'Assessment / Test'
                      ? 'text-amber-700 dark:text-amber-400'
                      : 'text-sky-700 dark:text-sky-400';
                return (
                  <article
                    key={portal.id}
                    className="eh-card eh-card-hover rounded-xl p-5 flex flex-col justify-between gap-3.5"
                  >
                    <div className="space-y-1.5">
                      <p className="text-xs eh-muted">
                        <span className={`font-semibold ${trackColor}`}>{portal.track}</span> ·{' '}
                        {portal.payModel}
                      </p>
                      <h2 className="text-base font-semibold leading-snug">{portal.name}</h2>
                      <p className="text-xs eh-muted leading-relaxed">{portal.desc}</p>
                      <p className="text-xs pt-0.5">
                        <span className="eh-muted">How to enter:</span> {portal.howToEnter}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t eh-border">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => trackOpportunity(portal)}
                          disabled={tracked}
                          className={`text-xs font-medium cursor-pointer ${
                            tracked ? 'eh-muted cursor-default' : 'hover:eh-accent-text'
                          }`}
                        >
                          {tracked ? 'Tracked' : '+ Track'}
                        </button>
                        {portal.quizId && onOpenQuiz && (
                          <button
                            type="button"
                            onClick={() => onOpenQuiz(portal.quizId!)}
                            className="inline-flex items-center gap-1 text-xs eh-muted hover:eh-accent-text cursor-pointer"
                          >
                            <Trophy size={12} /> Prep test
                          </button>
                        )}
                      </div>
                      <a
                        href={safeExternalUrl(portal.url) || '#'}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() =>
                          onLogActivity(
                            {
                              category: 'placement',
                              label: `Opened portal: ${portal.name}`,
                              detail: portal.track,
                            },
                            { silent: true }
                          )
                        }
                        className="inline-flex items-center gap-1.5 text-xs font-semibold eh-accent-text hover:underline whitespace-nowrap"
                      >
                        Open <ExternalLink size={12} />
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          <section className="eh-card rounded-xl p-6 space-y-3">
            <div className="flex items-center gap-2">
              <ShieldAlert size={16} className="eh-accent-text shrink-0" />
              <h2 className="text-base font-semibold">Safety Checklist</h2>
            </div>
            <ol className="divide-y eh-border text-sm">
              {INTERNSHIP_SAFETY_TIPS.map((tip, idx) => (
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
      )}

      {section === 'tracker' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <section className="eh-card rounded-xl p-5 space-y-3">
              <h2 className="text-base font-semibold">Add Application</h2>
              <form onSubmit={addJob} className="space-y-2.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Company name"
                    maxLength={60}
                    className="h-10 rounded-lg eh-surface-2 px-3 text-sm outline-none focus:border-[var(--eh-accent)]"
                  />
                  <input
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    placeholder="Role (e.g. Frontend Intern)"
                    maxLength={70}
                    className="h-10 rounded-lg eh-surface-2 px-3 text-sm outline-none focus:border-[var(--eh-accent)]"
                  />
                </div>
                <div className="flex gap-2">
                  <input
                    value={link}
                    onChange={(e) => setLink(e.target.value)}
                    placeholder="https:// job link (optional)"
                    className="flex-1 h-10 rounded-lg eh-surface-2 px-3 text-sm outline-none focus:border-[var(--eh-accent)]"
                  />
                  <button
                    type="submit"
                    className="h-10 px-4 rounded-lg eh-accent-bg text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    <Plus size={15} /> Track
                  </button>
                </div>
              </form>
            </section>

            <section className="eh-card rounded-xl p-5 space-y-3">
              <h2 className="text-base font-semibold">Cover Note Draft</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  value={helperRole}
                  onChange={(e) => setHelperRole(e.target.value)}
                  placeholder="Role or job link"
                  className="h-10 rounded-lg eh-surface-2 px-3 text-sm outline-none focus:border-[var(--eh-accent)]"
                />
                <input
                  type="email"
                  value={helperEmail}
                  onChange={(e) => setHelperEmail(e.target.value)}
                  placeholder="Recruiter email (optional)"
                  className="h-10 rounded-lg eh-surface-2 px-3 text-sm outline-none focus:border-[var(--eh-accent)]"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <ProgressActionButton
                  label="Draft note"
                  workingLabel="Drafting…"
                  doneLabel="Ready"
                  onAction={generateDraft}
                />
                {helperNote && (
                  <button
                    type="button"
                    onClick={openMailDraft}
                    className="h-10 px-4 rounded-lg eh-surface-2 text-sm font-medium inline-flex items-center gap-2 hover:border-[var(--eh-border-strong)] cursor-pointer whitespace-nowrap"
                  >
                    <Mail size={14} className="eh-accent-text" /> Open Email Draft
                  </button>
                )}
              </div>
              {helperNote && (
                <textarea
                  rows={5}
                  value={helperNote}
                  onChange={(e) => setHelperNote(e.target.value)}
                  className="w-full rounded-lg eh-surface-2 p-3 text-xs leading-relaxed outline-none"
                />
              )}
            </section>
          </div>

          <div className="space-y-4">
            <TabPillGlide
              value={filter}
              onChange={setFilter}
              options={[
                { id: 'All', label: 'All' },
                ...STATUSES.map((s) => ({ id: s, label: s })),
              ]}
            />

            {visible.length === 0 ? (
              <div className="eh-card rounded-xl p-10 text-center text-sm eh-muted">
                No applications in this stage yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {visible.map((j) => {
                  const href = safeExternalUrl(j.link);
                  const matchedCoId = matchCompanyAdviserId(j.company);
                  return (
                    <article key={j.id} className="eh-card rounded-xl p-4 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-base font-semibold truncate">{j.role}</p>
                          <p className="text-xs eh-muted font-mono tabular-nums">
                            {j.company} · Updated {j.updatedAt}
                          </p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <LiquidHeartButton
                            saved={j.saved}
                            label={j.role}
                            onToggle={() =>
                              onUpdate((p) => ({
                                ...p,
                                jobs: p.jobs.map((x) =>
                                  x.id === j.id ? { ...x, saved: !x.saved } : x
                                ),
                              }))
                            }
                          />
                          <button
                            type="button"
                            aria-label={`Delete ${j.role}`}
                            onClick={() =>
                              onUpdate((p) => ({
                                ...p,
                                jobs: p.jobs.filter((x) => x.id !== j.id),
                              }))
                            }
                            className="eh-muted hover:text-red-600 p-1.5 cursor-pointer"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t eh-border">
                        <select
                          value={j.status}
                          aria-label={`Status for ${j.role}`}
                          onChange={(e) => {
                            const next = e.target.value as JobStatus;
                            onUpdate((p) => ({
                              ...p,
                              jobs: p.jobs.map((x) =>
                                x.id === j.id
                                  ? { ...x, status: next, updatedAt: todayISO() }
                                  : x
                              ),
                            }));
                            if (next !== 'Saved') {
                              onLogActivity({
                                category: 'placement',
                                label: `${next}: ${j.role}`,
                                detail: j.company,
                                matchKeywords: [j.company, j.role, 'apply', 'application'],
                              });
                            }
                          }}
                          className="h-8 rounded-lg eh-surface-2 px-2.5 text-xs font-medium outline-none"
                        >
                          {STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => onOpenCompanyAdviser(matchedCoId)}
                            className="inline-flex items-center gap-1 text-xs eh-muted hover:eh-accent-text cursor-pointer"
                          >
                            <Target size={12} /> Skill prep
                          </button>
                          {href && (
                            <a
                              href={href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs eh-accent-text hover:underline"
                            >
                              Open link <ExternalLink size={12} />
                            </a>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
