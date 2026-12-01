import test from 'node:test';
import assert from 'node:assert/strict';
import { CATEGORIES } from '../data/morphologyData';
import {
  buildMixedQuizPool,
  calculateCategoryMastery,
  calculateXpGain,
  evaluateBadges,
  formatHighlightedSentenceParts,
  getDefaultProgressState,
  getStudentRank,
  loadProgressState,
  parseClickableSentence,
  saveProgressState
} from './morphologyLogic';
import {
  getDayKeyFromDate,
  getDefaultStudyPlan,
  getEncouragementNotification,
  getIsoDateKey,
  getPlannerProgress,
  getWeeklyCompletedCount,
  recordExerciseActivity,
  toggleCategoryForDay
} from './studyPlannerLogic';
import { buildCategoryPdfDocument, getCategoryPdfFilename } from './pdfExport';
import {
  BLUEPRINT_LIMITS,
  createEmptySession,
  createSessionId,
  recordSessionActivity,
  resolveSignedInProgress,
  sanitizeProfileFields,
  sanitizeProgressState,
  sanitizeStudyPlan,
  sanitizeStudySessionForFirestore,
  sortSessionsByRecent
} from './sessionTracking';

test('curriculum completeness: 7 categories with 3 levels of 5 questions each', () => {
  assert.equal(CATEGORIES.length, 7);
  for (const cat of CATEGORIES) {
    assert.ok(cat.definition.length > 20);
    assert.ok(cat.types.length >= 4);
    assert.ok(cat.tips.length >= 2);
    for (const lvl of [1, 2, 3] as const) {
      assert.equal(cat.levels[lvl].length, 5, `${cat.id} level ${lvl} should have 5 questions`);
    }
  }
});

test('parseClickableSentence handles Spanish punctuation and unique [target] markers', () => {
  const exclaim = parseClickableSentence('¡[Cuánta] gente ha venido hoy al concierto!');
  assert.equal(exclaim.targetIdx, 0);
  assert.equal(exclaim.tokens[0].prefix, '¡');
  assert.equal(exclaim.tokens[0].word, 'Cuánta');
  assert.equal(exclaim.tokens[0].isTarget, true);
  assert.equal(exclaim.tokens[6].word, 'concierto');
  assert.equal(exclaim.tokens[6].suffix, '!');

  const comma = parseClickableSentence('Intentó convencerlos, [mas] nadie le hizo caso.');
  assert.equal(comma.targetIdx, 2);
  assert.equal(comma.tokens[1].suffix, ',');
  assert.equal(comma.tokens[2].word, 'mas');
});

test('every sentence_click question in curriculum has exactly one valid target token', () => {
  for (const cat of CATEGORIES) {
    for (const lvl of [1, 2, 3] as const) {
      for (const q of cat.levels[lvl]) {
        if (q.type === 'sentence_click') {
          assert.ok(q.sentence, `${q.id} missing sentence`);
          const parsed = parseClickableSentence(q.sentence);
          const targets = parsed.tokens.filter(t => t.isTarget);
          assert.equal(targets.length, 1, `${q.id} must have exactly 1 target token`);
          assert.notEqual(parsed.targetIdx, -1);
        }
      }
    }
  }
});

test('formatHighlightedSentenceParts splits **word** markers safely', () => {
  const parts = formatHighlightedSentenceParts('La **lluvia** transmite **serenidad**.');
  assert.deepEqual(parts, [
    { text: 'La ', highlighted: false },
    { text: 'lluvia', highlighted: true },
    { text: ' transmite ', highlighted: false },
    { text: 'serenidad', highlighted: true },
    { text: '.', highlighted: false }
  ]);
});

test('calculateXpGain and getStudentRank compute expected progression', () => {
  assert.equal(calculateXpGain('category', 1, false), 0);
  assert.equal(calculateXpGain('category', 1, true), 15);
  assert.equal(calculateXpGain('category', 3, true), 25);
  assert.equal(calculateXpGain('mixed', 1, true), 20);

  assert.equal(getStudentRank(0).title, 'Aprendiz de Primaria');
  assert.equal(getStudentRank(120).title, 'Estudiante Activo');
  assert.equal(getStudentRank(750).title, 'Especialista en Morfología');
});

test('calculateCategoryMastery and evaluateBadges unlock milestones accurately', () => {
  const state = getDefaultProgressState();
  state.bestStreak = 5;
  state.mixedCompleted = 1;
  state.progress.sustantivos.levels[1] = 100;
  state.progress.sustantivos.answered = 5;
  state.progress.sustantivos.correct = 5;

  const mastery = calculateCategoryMastery(state.progress.sustantivos);
  assert.equal(mastery.completedLevels, 1);
  assert.equal(mastery.accuracy, 100);

  const badges = evaluateBadges(state);
  assert.ok(badges.includes('first_win'));
  assert.ok(badges.includes('streak_5'));
  assert.ok(badges.includes('perfect_lvl'));
  assert.ok(badges.includes('mixed_champ'));
  assert.ok(!badges.includes('var_master'));
});

test('buildMixedQuizPool returns requested count without duplicates', () => {
  const pool = buildMixedQuizPool(10, () => 0.42);
  assert.equal(pool.length, 10);
  const ids = new Set(pool.map(q => q.id));
  assert.equal(ids.size, 10);
});

test('loadProgressState and saveProgressState round-trip safely', () => {
  const store = new Map<string, string>();
  const mockStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      store.set(k, v);
    }
  };
  const s = getDefaultProgressState();
  s.xp = 85;
  saveProgressState(mockStorage, s);
  const loaded = loadProgressState(mockStorage);
  assert.equal(loaded.xp, 85);
});

test('studyPlannerLogic tracks daily/weekly goals, schedule toggles, and notifications', () => {
  const wednesday = new Date(2026, 11, 2); // Dec 2, 2026 is a Wednesday
  assert.equal(getDayKeyFromDate(wednesday), 'mie');
  assert.equal(getIsoDateKey(wednesday), '2026-12-02');

  let plan = getDefaultStudyPlan();
  plan = toggleCategoryForDay(plan, 'mie', 'adjetivos');
  assert.ok(plan.scheduleByDay.mie.includes('adjetivos'));
  plan = toggleCategoryForDay(plan, 'mie', 'adjetivos');
  assert.ok(!plan.scheduleByDay.mie.includes('adjetivos'));

  plan = recordExerciseActivity(plan, 3, wednesday);
  plan = recordExerciseActivity(plan, 2, new Date(2026, 11, 1)); // Tuesday same week

  assert.equal(getWeeklyCompletedCount(plan.activityLog, wednesday), 5);

  const dailyProg = getPlannerProgress(plan, wednesday);
  assert.equal(dailyProg.completed, 3);
  assert.equal(dailyProg.target, 5);
  assert.equal(dailyProg.isGoalMet, false);

  const names = Object.fromEntries(CATEGORIES.map(c => [c.id, c.name])) as Record<
    (typeof CATEGORIES)[number]['id'],
    string
  >;
  const notif = getEncouragementNotification(plan, names, wednesday);
  assert.equal(notif.isGoalMet, false);
  assert.ok(notif.message.includes('2 ejercicios'));

  plan = recordExerciseActivity(plan, 2, wednesday);
  const metNotif = getEncouragementNotification(plan, names, wednesday);
  assert.equal(metNotif.isGoalMet, true);
});

test('buildCategoryPdfDocument creates valid PDF output for every grammatical category', () => {
  for (const cat of CATEGORIES) {
    const doc = buildCategoryPdfDocument(cat);
    const out = doc.output('arraybuffer');
    const bytes = new Uint8Array(out);
    const header = String.fromCharCode(...bytes.slice(0, 5));
    assert.equal(header, '%PDF-', `PDF header should be valid for ${cat.id}`);
    assert.ok(bytes.byteLength > 1500, `PDF should contain rich content for ${cat.id}`);
    assert.equal(getCategoryPdfFilename(cat.id), `ficha-${cat.id}-primaria.pdf`);
  }
});

test('sessionTracking creates valid IDs, aggregates activities, and enforces blueprint bounds', () => {
  const id = createSessionId(1700000000000, () => 0.5);
  assert.match(id, BLUEPRINT_LIMITS.ID_PATTERN);
  assert.ok(id.length <= BLUEPRINT_LIMITS.MAX_ID_LEN);

  let sess = createEmptySession(id, 'user_123', '2026-12-01T10:00:00.000Z');
  sess = recordSessionActivity(
    sess,
    {
      mode: 'explore',
      categoryId: 'sustantivos',
      summary: 'Estudió teoría: Sustantivos'
    },
    '2026-12-01T10:01:00.000Z'
  );
  sess = recordSessionActivity(
    sess,
    {
      mode: 'practice',
      categoryId: 'sustantivos',
      summary: 'Práctica: Sustantivos (Nivel 1) · 1/1 acierto (+15 XP)',
      groupPrefix: 'Práctica: Sustantivos (Nivel 1)',
      exercisesDelta: 1,
      correctDelta: 1,
      xpDelta: 15
    },
    '2026-12-01T10:02:00.000Z'
  );
  sess = recordSessionActivity(
    sess,
    {
      mode: 'practice',
      categoryId: 'sustantivos',
      summary: 'Práctica: Sustantivos (Nivel 1) · 2/2 aciertos (+30 XP)',
      groupPrefix: 'Práctica: Sustantivos (Nivel 1)',
      exercisesDelta: 1,
      correctDelta: 1,
      xpDelta: 15
    },
    '2026-12-01T10:03:00.000Z'
  );

  assert.equal(sess.exercisesCompleted, 2);
  assert.equal(sess.correctAnswers, 2);
  assert.equal(sess.xpEarned, 30);
  assert.deepEqual(sess.categoriesPracticed, ['sustantivos']);
  assert.equal(sess.activities.length, 2);
  assert.equal(sess.activities[1], 'Práctica: Sustantivos (Nivel 1) · 2/2 aciertos (+30 XP)');

  const firestorePayload = sanitizeStudySessionForFirestore(sess, 'user_123');
  assert.equal(firestorePayload.id, id);
  assert.equal(firestorePayload.uid, 'user_123');
  assert.ok(firestorePayload.activities.length <= BLUEPRINT_LIMITS.MAX_ACTIVITIES_COUNT);

  const profile = sanitizeProfileFields({ displayName: '', email: '', photoURL: null });
  assert.equal(profile.displayName, 'Estudiante');
  assert.ok(profile.email.length >= 3);
});

test('resolveSignedInProgress preserves unsynced guest work on fresh cloud profile and sorts sessions', () => {
  const local = getDefaultProgressState();
  local.xp = 45;
  local.totalAnswered = 3;
  local.totalCorrect = 3;

  const emptyCloud = getDefaultProgressState();
  const resolved = resolveSignedInProgress(local, emptyCloud);
  assert.equal(resolved.xp, 45);

  const populatedCloud = sanitizeProgressState({
    ...getDefaultProgressState(),
    xp: 200,
    totalAnswered: 15,
    totalCorrect: 12
  });
  const resolvedCloud = resolveSignedInProgress(local, populatedCloud);
  assert.equal(resolvedCloud.xp, 200);

  const cleanPlan = sanitizeStudyPlan(getDefaultStudyPlan());
  assert.equal(cleanPlan.goalFrequency, 'daily');

  const s1 = createEmptySession('sess_1', 'u1', '2026-12-01T08:00:00.000Z');
  const s2 = createEmptySession('sess_2', 'u1', '2026-12-01T12:00:00.000Z');
  const sorted = sortSessionsByRecent([s1, s2]);
  assert.equal(sorted[0].id, 'sess_2');
});
