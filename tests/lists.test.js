import test from 'node:test';
import assert from 'node:assert/strict';
import { LISTS, DEFAULT_LIST_ID } from '../src/lists.js';
import { validateCatalog } from '../src/list-schema.js';
import { choices, emptyProgress, gapChoices, gapParts, gapInputMethod, makeQueue, recordAnswer, totals } from '../src/engine.js';
import { createProgressStore, progressKey, readProgress, writeProgress, readSettings, writeSettings, SETTINGS_KEY } from '../src/storage.js';
import sample from './fixtures/sample-list.js';

const week7 = LISTS.find(list => list.id === 'industrial-revolution-week-7');
const week8 = LISTS.find(list => list.id === 'number-the-stars-week-8');
const week9 = LISTS.find(list => list.id === 'number-the-stars-part-2-week-9');
const memoryStorage = () => {
  const data = new Map();
  return { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) };
};

test('Week 8 matches the supplied words in order and has the annihilate bonus', () => {
  assert.deepEqual(week8.words.filter(word => !word.bonus).map(entry => entry.word), 'occupation resistance refugee soldier uniform curfew rescue courage danger disguise betrayal loyalty friendship journey escape secret suspicious protect sacrifice truth deceive neighbor bravery hardship freedom'.split(' '));
  assert.deepEqual(week8.words.filter(word => word.bonus).map(entry => entry.word), ['annihilate']);
  assert.equal(week8.title, 'Week 8 · Number the Stars');
});

test('Week 9 matches the supplied words in order and has the handkerchief bonus', () => {
  assert.deepEqual(week9.words.filter(word => !word.bonus).map(entry => entry.word), 'funeral casket mourner wharf harbor fjord thicket lantern packet pouch scent patrol apprehend tremble exhausted panic determined insist comfort reunion moonlight weave complicated dizzy memorial'.split(' '));
  assert.deepEqual(week9.words.filter(word => word.bonus).map(entry => entry.word), ['handkerchief']);
  assert.equal(week9.title, 'Week 9 · Number the Stars — Part 2');
  const withoutBonus = makeQueue(week9.words, emptyProgress(), { count: 40, includeBonus: false });
  assert.equal(withoutBonus.length, 25);
  assert.ok(!withoutBonus.includes('handkerchief'));
  assert.equal(makeQueue(week9.words, emptyProgress(), { count: 40 }).length, 26);
});

test('all lists validate and every exercise has three distinct choices', () => {
  const catalog = [...LISTS, sample];
  validateCatalog(catalog);
  for (const list of catalog) for (const entry of list.words) {
    const { before, missing, after } = gapParts(entry);
    assert.equal(before + missing + after, entry.word);
    for (const mode of ['meaning', 'choice']) {
      const options = choices(list.words, entry, mode);
      assert.equal(new Set(options).size, 3);
      assert.equal(options.filter(word => word === entry.word).length, 1);
      if (mode === 'meaning') assert.ok(options.every(word => list.words.some(entry => entry.word === word)));
    }
    assert.equal(new Set(gapChoices(entry)).size, 3);
    assert.equal(gapChoices(entry).filter(value => value === missing).length, 1);
  }
  const pizza = sample.words.find(entry => entry.word === 'pizza');
  assert.deepEqual(gapChoices(pizza).sort(), ['z', 'zs', 'zz']);
  for (const word of ['bravery', 'courage']) {
    const options = choices(week8.words, week8.words.find(entry => entry.word === word), 'meaning');
    assert.ok(!options.includes(word === 'bravery' ? 'courage' : 'bravery'));
  }
});

test('invalid catalogs fail with actionable errors before publication', () => {
  assert.throws(() => validateCatalog([]), /at least one/);
  assert.throws(() => validateCatalog([week7, week7]), /unique/);
  for (const mutate of [
    list => { list.words = []; },
    list => { list.words[0].word = 'Uppercase'; },
    list => { list.words[0].word = list.words[1].word; },
    list => { list.words[0].pattern = 'un[related]'; },
    list => { list.words[0].gapDistractors = ['cc', 'c']; },
    list => { list.words[0].misspellings = ['occupation', 'ocupation']; },
    list => { list.words[0].meaningDistractors = ['factory', 'machine']; },
    list => { list.words[0].hint = ''; },
    list => { list.words.forEach(word => { word.bonus = true; }); },
  ]) {
    const list = structuredClone(week8); mutate(list);
    assert.throws(() => validateCatalog([list]), /List number-the-stars-week-8:/);
  }
});

test('queues, retries, and totals use only the selected list', () => {
  let progress = recordAnswer(emptyProgress(), 'machine', 'spell', 'mashine');
  progress = recordAnswer(progress, 'courage', 'spell', 'corage');
  assert.deepEqual(makeQueue(week8.words, progress, { review: true }), ['courage']);
  assert.deepEqual(makeQueue(week7.words, progress, { review: true }), ['machine']);
  assert.equal(totals(week8.words, progress).attempts, 1);
  assert.equal(makeQueue(sample.words, emptyProgress()).length, 3);
  assert.ok(!makeQueue(week8.words, emptyProgress(), { count: 40, includeBonus: false }).includes('annihilate'));
  assert.equal(makeQueue(week8.words, emptyProgress(), { count: 40 }).length, 26);
});

test('Week 7 keeps its exact old key and all existing achievements', () => {
  const storage = memoryStorage();
  const progress = recordAnswer(emptyProgress(), 'machine', 'gaps', 'machine', 123);
  progress.sessions = 8;
  storage.setItem('word-workshop:industrial-revolution-week-7:v1', JSON.stringify(progress));
  assert.equal(progressKey(week7), 'word-workshop:industrial-revolution-week-7:v1');
  assert.deepEqual(readProgress(storage, week7).progress, progress);
  assert.equal(gapInputMethod(readProgress(storage, week7).progress.words.machine), 'type');
  assert.deepEqual(readProgress(storage, week8).progress, emptyProgress());
});

test('overlapping words, refreshes, and resets stay isolated by list', () => {
  const storage = memoryStorage();
  const store = createProgressStore(storage);
  const learned = recordAnswer(emptyProgress(), 'machine', 'gaps', 'machine');
  store.save(week7, learned);
  assert.deepEqual(store.load(sample).progress, emptyProgress());
  const missed = recordAnswer(emptyProgress(), 'machine', 'choice', 'mashine');
  store.save(sample, missed);
  assert.deepEqual(store.load(week7).progress, learned);
  // Simulate another tab writing the sample list, then reselect it.
  const updated = recordAnswer(missed, 'pizza', 'spell', 'pizza');
  writeProgress(storage, sample, updated);
  assert.deepEqual(store.load(sample).progress, updated);
  store.save(sample, emptyProgress());
  assert.deepEqual(readProgress(storage, sample).progress, emptyProgress());
  assert.deepEqual(readProgress(storage, week7).progress, learned);
});

test('failed writes and malformed data do not discard unsaved work on switches', () => {
  const original = memoryStorage();
  let blocked = true;
  const storage = { getItem: original.getItem, setItem(key, value) { if (blocked) throw new Error('quota'); original.setItem(key, value); } };
  const store = createProgressStore(storage);
  const learned = recordAnswer(emptyProgress(), 'machine', 'gaps', 'machine');
  assert.equal(store.save(week7, learned), false);
  store.load(sample);
  assert.deepEqual(store.load(week7).progress, learned);
  assert.ok(store.load(week7).error);
  blocked = false;
  assert.equal(store.save(week7, learned), true);
  original.setItem(progressKey(week7), 'broken');
  assert.deepEqual(store.load(week7).progress, learned);
  assert.ok(store.load(week7).error);
  const unavailable = createProgressStore(undefined);
  assert.equal(unavailable.save(sample, emptyProgress()), false);
  assert.deepEqual(unavailable.load(sample).progress, emptyProgress());
});

test('settings default to the newest list without losing per-list or legacy preferences', () => {
  const storage = memoryStorage();
  storage.setItem(SETTINGS_KEY, JSON.stringify({ voice: 'device-voice', rate: 0.7, bonus: false }));
  const settings = readSettings(storage, LISTS, DEFAULT_LIST_ID);
  assert.equal(settings.voice, 'device-voice');
  assert.equal(settings.rate, 0.7);
  assert.equal(settings.autoReadClue, false);
  assert.equal(settings.autoAdvance, true);
  assert.equal(settings.selectedListId, DEFAULT_LIST_ID);
  assert.equal(settings.bonusByList[week7.id], false);
  assert.equal(settings.bonusByList[week8.id], true);
  assert.equal(settings.bonusByList[week9.id], true);
  settings.selectedListId = DEFAULT_LIST_ID;
  settings.bonusByList[week8.id] = false;
  settings.autoAdvance = false;
  settings.autoReadClue = true;
  assert.equal(writeSettings(storage, settings), true);
  assert.deepEqual(readSettings(storage, LISTS), settings);
  settings.selectedListId = week7.id;
  writeSettings(storage, settings);
  const reopened = readSettings(storage, LISTS);
  assert.equal(reopened.selectedListId, DEFAULT_LIST_ID);
  assert.deepEqual(reopened.bonusByList, settings.bonusByList);
  assert.equal(reopened.voice, 'device-voice');
  assert.equal(reopened.autoAdvance, false);
  assert.equal(reopened.autoReadClue, true);
  // A newly added non-weekly list becomes the default just like a new week.
  assert.equal(readSettings(storage, [sample, ...LISTS]).selectedListId, sample.id);
  storage.setItem(SETTINGS_KEY, JSON.stringify({ autoAdvance: false }));
  assert.equal(readSettings(storage, LISTS).autoAdvance, true);
  assert.equal(readSettings(storage, LISTS).autoReadClue, false);
  storage.setItem(SETTINGS_KEY, 'broken');
  assert.equal(readSettings(storage, LISTS).rate, 0.85);
  assert.equal(readSettings(storage, LISTS).autoAdvance, true);
  assert.equal(writeSettings(undefined, settings), false);
});

test('Week 10 preserves the supplied order and bonus', () => {
  const list = LISTS.find(list => list.id === 'world-war-i-week-10');
  assert.equal(list.title, 'Week 10 · World War I');
  assert.deepEqual(list.words.filter(entry => !entry.bonus).map(entry => entry.word), 'alliance assassination battle nationalism invade archduke empire mobilize neutral declaration conflict trench artillery submarine propaganda casualty draft rationing treaty airplane surrender victory veteran consequence peace'.split(' '));
  assert.deepEqual(list.words.filter(entry => entry.bonus).map(entry => entry.word), ['survivor']);
  const queue = makeQueue(list.words, emptyProgress(), { count: 40, includeBonus: false });
  assert.equal(queue.length, 25);
  assert.ok(!queue.includes('survivor'));
  assert.equal(makeQueue(list.words, emptyProgress(), { count: 40 }).length, 26);
});

test('Week 11 preserves all 26 numbered words', () => {
  const list = LISTS.find(list => list.id === 'roaring-twenties-week-11');
  assert.equal(list.title, 'Week 11 · The Roaring Twenties');
  assert.deepEqual(list.words.map(entry => entry.word), 'automobile assembly radio jazz flapper prohibition speakeasy skyscraper prosperity entertainment celebrity amendment suffrage migration fashion aviation invention consumer advertisement credit stock market crash decade culture renaissance'.split(' '));
  assert.ok(list.words.every(entry => !entry.bonus));
  assert.equal(makeQueue(list.words, emptyProgress(), { count: 40, includeBonus: false }).length, 26);
});

test('Week 12 preserves the supplied words and cornucopia bonus', () => {
  const list = LISTS.find(list => list.id === 'thanksgiving-and-november-week-12');
  assert.equal(list.title, 'Week 12 · Thanksgiving and November');
  assert.deepEqual(list.words.filter(entry => !entry.bonus).map(entry => entry.word), 'thanksgiving gratitude harvest pilgrim voyage settlement feast celebrate tradition blessing generous thankful autumn november cranberry pumpkin turkey stuffing together kindness appreciate community mayflower plentiful share'.split(' '));
  assert.deepEqual(list.words.filter(entry => entry.bonus).map(entry => entry.word), ['cornucopia']);
  assert.equal(makeQueue(list.words, emptyProgress(), { count: 40, includeBonus: false }).length, 25);
  assert.equal(makeQueue(list.words, emptyProgress(), { count: 40 }).length, 26);
});

test('Week 13 preserves the supplied words and Roosevelt bonus', () => {
  const list = LISTS.find(list => list.id === 'great-depression-and-dust-bowl-week-13');
  assert.equal(list.title, 'Week 13 · The Great Depression and the Dust Bowl');
  assert.deepEqual(list.words.filter(entry => !entry.bonus).map(entry => entry.word), 'depression economy unemployed mortgage poverty hunger shelter drought desperate devastation prairie farmer livestock conservation erosion migrate hardship relief charity struggle survive plains tractor debt recovery'.split(' '));
  assert.deepEqual(list.words.filter(entry => entry.bonus).map(entry => entry.word), ['roosevelt']);
  assert.equal(makeQueue(list.words, emptyProgress(), { count: 40, includeBonus: false }).length, 25);
  assert.equal(makeQueue(list.words, emptyProgress(), { count: 40 }).length, 26);
});

test('Week 13 meaning choices keep overlapping meanings apart', () => {
  const { words } = LISTS.find(list => list.id === 'great-depression-and-dust-bowl-week-13');
  for (const [word, other] of [['prairie', 'plains'], ['plains', 'prairie'], ['relief', 'charity'], ['charity', 'relief']]) {
    assert.ok(!choices(words, words.find(entry => entry.word === word), 'meaning').includes(other));
  }
});

test('Week 14 preserves the supplied words and hydroelectric bonus', () => {
  const list = LISTS.find(list => list.id === 'new-deal-week-14');
  assert.equal(list.title, 'Week 14 · The New Deal');
  assert.deepEqual(list.words.filter(entry => !entry.bonus).map(entry => entry.word), 'reform federal government program president election administration security insurance legislation agency employment project construction electricity irrigation pension retirement benefits optimism confidence broadcast campaign investment bankrupt'.split(' '));
  assert.deepEqual(list.words.filter(entry => entry.bonus).map(entry => entry.word), ['hydroelectric']);
  const withoutBonus = makeQueue(list.words, emptyProgress(), { count: 40, includeBonus: false });
  assert.equal(withoutBonus.length, 25);
  assert.ok(!withoutBonus.includes('hydroelectric'));
  assert.equal(makeQueue(list.words, emptyProgress(), { count: 40 }).length, 26);
});

test('Week 14 meaning choices keep related terms from competing', () => {
  const { words } = LISTS.find(list => list.id === 'new-deal-week-14');
  for (const word of ['government', 'administration', 'agency', 'program', 'project', 'pension', 'benefits', 'insurance', 'security', 'optimism', 'confidence']) {
    const options = choices(words, words.find(entry => entry.word === word), 'meaning');
    assert.deepEqual(options.sort(), [word, 'irrigation', 'broadcast'].sort());
  }
});

test('Week 15 preserves the supplied words, frankincense bonus, and newest default', () => {
  const list = LISTS.find(list => list.id === 'best-christmas-pageant-ever-week-15');
  assert.equal(list.title, 'Week 15 · The Best Christmas Pageant Ever');
  assert.deepEqual(list.words.filter(entry => !entry.bonus).map(entry => entry.word), 'pageant christmas nativity manger shepherd angel innkeeper rehearsal costume audience director narrator congregation bethlehem reputation mischief outrageous astonished furious behavior miracle compassion welcome glory surprise'.split(' '));
  assert.deepEqual(list.words.filter(entry => entry.bonus).map(entry => entry.word), ['frankincense']);
  assert.equal(DEFAULT_LIST_ID, list.id);
  assert.equal(LISTS[0], list);
  const withoutBonus = makeQueue(list.words, emptyProgress(), { count: 40, includeBonus: false });
  assert.equal(withoutBonus.length, 25);
  assert.ok(!withoutBonus.includes('frankincense'));
  assert.equal(makeQueue(list.words, emptyProgress(), { count: 40 }).length, 26);
});
