import test from 'node:test';
import assert from 'node:assert/strict';
import { applyAutoTrack, computeAutoTrackStats } from './autoTrack';
import {
  computeReadiness,
  createDefaultState,
  filterTestsByYearAndSubject,
  findSubjectKeyForName,
  isOfferExpired,
  SUBJECT_RESOURCE_PACKS,
  SUBJECT_TEST_BANK,
  TEST_CATALOG,
  todayISO,
} from './data';
import { safeExternalUrl } from './safeUrl';
import { buildShareUrl, shouldAutostart } from './shareUrl';
import { sanitizeAppState } from './stateSanitizer';

test('buildShareUrl preserves GitHub Pages repository subpaths and strips hash/query', () => {
  assert.equal(
    buildShareUrl('https://alice.github.io/engineers-hub/?foo=1#top'),
    'https://alice.github.io/engineers-hub/'
  );
  assert.equal(
    buildShareUrl('https://alice.github.io/engineers-hub/index.html?tab=jobs'),
    'https://alice.github.io/engineers-hub/'
  );
  assert.equal(
    buildShareUrl('https://example.com/'),
    'https://example.com/'
  );
});

test('shouldAutostart detects ?autostart=1 cleanly', () => {
  assert.equal(shouldAutostart('?autostart=1'), true);
  assert.equal(shouldAutostart('?foo=bar&autostart=1'), true);
  assert.equal(shouldAutostart('?autostart=0'), false);
  assert.equal(shouldAutostart(''), false);
});

test('safeExternalUrl allows safe web protocols and blocks dangerous schemes', () => {
  assert.equal(safeExternalUrl('https://github.com/student'), 'https://github.com/student');
  assert.equal(safeExternalUrl('mailto:hi@example.com'), 'mailto:hi@example.com');
  assert.equal(safeExternalUrl('javascript:alert(1)'), null);
  assert.equal(safeExternalUrl('data:text/html,<script>alert(1)</script>'), null);
  assert.equal(safeExternalUrl('/relative/path'), null);
  assert.equal(safeExternalUrl(''), null);
});

test('sanitizeAppState guards against invalid fields and clamps streak values', () => {
  const base = createDefaultState();
  const dirty = {
    name: 'A'.repeat(120),
    year: '99',
    branch: 'INVALID',
    theme: 'dark',
    streak: { count: -5, freezes: 9, lastActiveDate: '2026-12-30', weekDots: 'bad', focusMinutesToday: -10 },
    flashcardStatus: { fc1: 'known', fc2: 'invalid' },
  };
  const clean = sanitizeAppState(dirty, base);
  assert.equal(clean.name.length, 60);
  assert.equal(clean.year, base.year);
  assert.equal(clean.branch, base.branch);
  assert.equal(clean.theme, 'dark');
  assert.equal(clean.streak.count, 0);
  assert.equal(clean.streak.freezes, 2);
  assert.equal(clean.streak.focusMinutesToday, 0);
  assert.deepEqual(clean.flashcardStatus, base.flashcardStatus);
});

test('createDefaultState starts completely clean with zero sample user data', () => {
  const base = createDefaultState();
  assert.equal(base.name, '');
  assert.equal(base.subjects.length, 0);
  assert.equal(base.tasks.length, 0);
  assert.equal(base.timetable.length, 0);
  assert.equal(base.quickNotes, '');
  assert.equal(base.jobs.length, 0);
  assert.equal(base.savedOffers.length, 0);
  assert.equal(base.savedNews.length, 0);
  assert.equal(base.checkedResume.length, 0);
  assert.equal(base.testHistory.length, 0);
  assert.equal(base.activityLog.length, 0);
  assert.equal(base.streak.count, 0);
  assert.equal(base.streak.freezes, 0);
  assert.equal(base.streak.weekDots.length, 0);
  assert.equal(base.resume.summary, '');
  assert.equal(base.resume.education, '');
  assert.equal(base.resume.skills, '');
  assert.equal(base.resume.projects, '');
});

test('every subject pack has a valid dedicated subject-wise quiz in TEST_CATALOG', () => {
  assert.equal(SUBJECT_TEST_BANK.length, SUBJECT_RESOURCE_PACKS.length);
  const byId = new Map(TEST_CATALOG.map((q) => [q.id, q]));

  for (const pack of SUBJECT_RESOURCE_PACKS) {
    const quiz = byId.get(pack.quizId);
    assert.ok(quiz, `Missing quiz ${pack.quizId} for subject ${pack.displayName}`);
    assert.equal(quiz.track, 'Subject-wise');
    assert.equal(quiz.subjectKey, pack.key);
    assert.ok((quiz.years?.length || 0) > 0, `Quiz ${quiz.id} must have year tags`);
    assert.ok(quiz.questions.length >= 4, `Quiz ${quiz.id} should have at least 4 questions`);
    for (const q of quiz.questions) {
      assert.ok(q.answer >= 0 && q.answer < q.options.length, `Invalid answer index in ${quiz.id}`);
    }
  }
});

test('filterTestsByYearAndSubject returns only tests for the selected year and respects filters', () => {
  const y1 = filterTestsByYearAndSubject(TEST_CATALOG, '1', { branch: 'CSE' });
  assert.ok(y1.length > 0);
  assert.ok(y1.every((q) => q.years?.includes('1')));
  assert.ok(!y1.some((q) => q.subjectKey === 'vlsi'));
  assert.ok(y1.some((q) => q.subjectKey === 'engg-math'));

  const y4Ece = filterTestsByYearAndSubject(TEST_CATALOG, '4', { branch: 'ECE' });
  assert.ok(y4Ece.some((q) => q.subjectKey === 'vlsi'));
  assert.ok(!y4Ece.some((q) => q.subjectKey === 'engg-physics'));

  const onlyDbms = filterTestsByYearAndSubject(TEST_CATALOG, '2', {
    branch: 'CSE',
    subjectKey: 'dbms',
  });
  assert.equal(onlyDbms.length, 1);
  assert.equal(onlyDbms[0].id, 'sub-dbms');

  assert.equal(findSubjectKeyForName('Operating Systems Lab', 'CSE'), 'os');
  assert.equal(findSubjectKeyForName('DBMS', 'IT'), 'dbms');
});

test('applyAutoTrack logs event, deduplicates same-minute dupes, and auto-completes matching task', () => {
  const base = createDefaultState();
  base.autoTrackTasks = true;
  base.tasks = [
    { id: 't1', title: 'Revise OS deadlock notes', dueDate: todayISO(), kind: 'study', done: false },
  ];

  const first = applyAutoTrack(base, {
    category: 'study',
    label: 'Studied: Deadlock avoidance',
    matchKeywords: ['deadlock'],
  });
  assert.equal(first.autoCompletedTitle, 'Revise OS deadlock notes');
  assert.equal(first.next.tasks[0].done, true);
  assert.equal(first.next.tasks[0].autoCompleted, true);
  assert.equal(first.next.activityLog.length, base.activityLog.length + 1);

  const dup = applyAutoTrack(first.next, {
    category: 'study',
    label: 'Studied: Deadlock avoidance',
  });
  assert.equal(dup.next.activityLog.length, first.next.activityLog.length);

  const stats = computeAutoTrackStats(first.next.activityLog);
  assert.ok(stats.today.study >= 1);
  assert.ok(stats.week.total >= stats.today.total);
});

test('computeReadiness returns valid bounded 0-100 score and breakdown', () => {
  const base = createDefaultState();
  const r = computeReadiness(base);
  assert.equal(r.score, 0);
  assert.ok(r.breakdown.length > 0);
});

test('isOfferExpired handles ongoing and past dates accurately', () => {
  assert.equal(isOfferExpired('Ongoing'), false);
  assert.equal(isOfferExpired('2020-01-01'), true);
});
