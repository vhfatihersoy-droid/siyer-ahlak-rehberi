import test from 'node:test';
import assert from 'node:assert/strict';
import { buildReadingCatalog, readerRoute } from '../src/data/readingCatalog.js';
import { parsePortalRoute, portalRouteHash } from '../src/data/portalNavigation.js';
import { localDayKey, dailySelection, readingPlans, resolvePlan, recentDays, sanitizeJournal, readingMinutes } from '../src/data/dailyJourney.js';

const catalog = buildReadingCatalog();
test('every plan resolves to seven unique existing readings and valid deep links in both languages', () => {
  for (const language of ['tr', 'en']) for (const definition of readingPlans) {
    const plan = resolvePlan(buildReadingCatalog(language), definition.id);
    assert.equal(plan.items.length, 7);
    assert.equal(new Set(plan.items.map(item => item.id)).size, 7);
    assert.equal(plan.count, 0);
    for (const item of plan.items) {
      const route = readerRoute(item.collection, item.id);
      assert.deepEqual(parsePortalRoute(portalRouteHash(route)), route);
      assert.ok(item.title && item.body.length);
      assert.ok(readingMinutes(item) >= 1);
    }
  }
});
test('plan completion resumes at the first unread item and honours undo and old data', () => {
  const plan = resolvePlan(catalog, 'kindness');
  assert.equal(resolvePlan(catalog, 'kindness', [plan.items[0].id, plan.items[2].id, 'old-id']).next.id, plan.items[1].id);
  const all = plan.items.map(item => item.id);
  assert.equal(resolvePlan(catalog, 'kindness', all).next, undefined);
  assert.equal(resolvePlan(catalog, 'kindness', [...all, all[0]]).count, 7);
  assert.equal(resolvePlan(catalog, 'kindness', all.slice(1)).next.id, all[0]);
  assert.equal(resolvePlan(catalog, 'retired-plan').id, 'kindness');
});
test('a daily selection stays stable all day and across languages, and rotates at local midnight', () => {
  const morning = new Date(2026, 10, 27, 0, 1);
  const evening = new Date(2026, 10, 27, 23, 59);
  assert.equal(localDayKey(morning), '2026-11-27');
  assert.equal(localDayKey(evening), '2026-11-27');
  const first = dailySelection(catalog, morning);
  assert.equal(first.reading.id, dailySelection(catalog, evening).reading.id);
  assert.equal(first.reading.id, dailySelection(buildReadingCatalog('en'), morning).reading.id);
  assert.notEqual(first.reading.id, dailySelection(catalog, new Date(2026, 10, 28)).reading.id);
  assert.equal(first.practice.length, 2);
});
test('recent days cross month, year, leap day and daylight saving boundaries without gaps', () => {
  for (const date of [new Date(2026, 0, 2), new Date(2024, 2, 2), new Date(2026, 2, 10), new Date(2026, 10, 3)]) {
    const days = recentDays(date);
    assert.equal(new Set(days.map(day => day.key)).size, 7);
    assert.equal(days.at(-1).key, localDayKey(date));
    for (let i = 1; i < days.length; i++) assert.equal((Date.parse(days[i].key) - Date.parse(days[i - 1].key)) / 86400000, 1);
  }
});
test('journal backups retain notes and undo while rejecting malformed imported data', () => {
  const original = { '2026-11-27': { goodActionDone:true, reflection:'Bugün güzel bir sohbet ettim.\nŞükür.' } };
  assert.deepEqual(sanitizeJournal(JSON.parse(JSON.stringify(original))), original);
  assert.deepEqual(sanitizeJournal(null), {});
  assert.deepEqual(sanitizeJournal([]), {});
  assert.deepEqual(sanitizeJournal({ random:{}, '2026-11-27':{ goodActionDone:'yes', reflection:42 } }), { '2026-11-27':{ goodActionDone:false, reflection:'' } });
  assert.equal(sanitizeJournal({ '2026-11-27':{ reflection:'a'.repeat(2000) } })['2026-11-27'].reflection.length, 1000);
  assert.equal(sanitizeJournal({ '2026-11-27':{ goodActionDone:false, reflection:'Kept' } })['2026-11-27'].reflection, 'Kept');
});
