/* Model tests for the Bubble-App scoring.
 *
 * Run with:  node tests/model-tests.cjs
 *
 * The scoring lives inside index.html. This file reads the scoring block
 * (from `const QUESTIONS = [` up to the `app state` comment) straight out of
 * index.html and runs it in a Node vm context, so no code is moved or copied.
 * Expected totals below were worked out by hand from the option table in
 * index.html, not by re-running the scoring arithmetic.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const START = 'const QUESTIONS = [';
const END = '/* ===== app state ===== */';
const s = html.indexOf(START);
const e = html.indexOf(END);
if (s < 0 || e < 0 || e < s) {
  console.error('Could not find the scoring block in index.html (markers: ' +
    JSON.stringify(START) + ' ... ' + JSON.stringify(END) + ').');
  process.exit(1);
}
const ctx = {};
vm.createContext(ctx);
vm.runInContext(html.slice(s, e) +
  ';this.QUESTIONS=QUESTIONS;this.compute=compute;this.band=band;', ctx);
const { QUESTIONS, compute, band } = ctx;

let passed = 0;
let failed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log('ok   ' + name); }
  catch (err) { failed++; console.log('FAIL ' + name + '\n     ' + err.message); }
}
const eq = (a, b, msg) => assert.deepStrictEqual(a, b, msg);

// Build a full answer sheet: pick(q) returns the option index for each question.
function allAt(pick) {
  const a = {};
  for (const q of QUESTIONS) a[q.id] = pick(q);
  return a;
}
// Option total on one track: Track 1 is o.b, Track 2 is the sum of o.r.
const t1 = (o) => o.b || 0;
const t2 = (o) => Object.values(o.r || {}).reduce((x, y) => x + y, 0);
function argBy(q, f, better) {
  let k = 0;
  q.opts.forEach((o, i) => { if (better(f(o), f(q.opts[k]))) k = i; });
  return k;
}
function inRange(r, label) {
  for (const [name, v] of [['bubble', r.bubble], ['refined', r.refined]]) {
    assert.ok(Number.isInteger(v), `${label}: ${name} ${v} is not an integer`);
    assert.ok(v >= 0 && v <= 100, `${label}: ${name} ${v} is outside 0-100`);
  }
  for (const k of 'ABCDE') {
    assert.ok(r.ax[k] >= 0 && r.ax[k] <= 20, `${label}: axis ${k} ${r.ax[k]} is outside 0-20`);
  }
}

test('the quiz has the 38 questions the README describes, with unique ids', () => {
  eq(QUESTIONS.length, 38);
  eq(new Set(QUESTIONS.map((q) => q.id)).size, 38);
});

test('every option has a non-negative Track 1 weight and only A-E axis weights', () => {
  for (const q of QUESTIONS) for (const o of q.opts) {
    assert.ok(t1(o) >= 0, `${q.id}: negative b`);
    for (const [k, v] of Object.entries(o.r || {})) {
      assert.ok('ABCDE'.includes(k), `${q.id}: unknown axis ${k}`);
      assert.ok(v >= 0, `${q.id}: negative ${k}`);
    }
  }
});

test('an empty answer sheet scores 0 on both scores', () => {
  const r = compute({});
  eq([r.bubble, r.refined], [0, 0]);
  eq({ ...r.ax }, { A: 0, B: 0, C: 0, D: 0, E: 0 });
});

test('the thickest-bubble answer on every question scores 0 on both scores', () => {
  const r1 = compute(allAt((q) => argBy(q, t1, (a, b) => a < b)));
  const r2 = compute(allAt((q) => argBy(q, t2, (a, b) => a < b)));
  eq(r1.bubble, 0);
  eq(r2.refined, 0);
});

test('the thinnest-bubble answer on every question reaches exactly 100 on both scores', () => {
  const r1 = compute(allAt((q) => argBy(q, t1, (a, b) => a > b)));
  const r2 = compute(allAt((q) => argBy(q, t2, (a, b) => a > b)));
  eq(r1.bubble, 100, 'Updated score maximum');
  eq(r2.refined, 100, 'Refined score maximum');
});

test('each refined dimension reaches exactly 20 at its maximum', () => {
  for (const k of 'ABCDE') {
    const r = compute(allAt((q) => argBy(q, (o) => (o.r && o.r[k]) || 0, (a, b) => a > b)));
    eq(r.ax[k], 20, `axis ${k}`);
  }
});

test('the refined score is the sum of its five dimensions', () => {
  const r = compute(allAt(() => 0));
  eq(r.refined, r.ax.A + r.ax.B + r.ax.C + r.ax.D + r.ax.E);
});

// Hand-worked mixed answer sets.
test('mixed: working-class roots only (5 Roots answers) gives Updated 26, Refined 20', () => {
  // breadwinner manual (7, A5), neither parent graduated (0, A5),
  // assistance yes (7, A5), poor-neighbors yes (7, A5), small town yes (5).
  const r = compute({ breadwinner: 2, parented: 3, assistance: 0, neighbors: 0, smalltown: 0 });
  eq([r.bubble, r.refined], [26, 20]);
  eq({ ...r.ax }, { A: 20, B: 0, C: 0, D: 0, E: 0 });
});

test('mixed: first option on every question gives Updated 93, Refined 54', () => {
  const r = compute(allAt(() => 0));
  eq([r.bubble, r.refined], [93, 54]);
  eq({ ...r.ax }, { A: 10, B: 0, C: 4, D: 20, E: 20 });
});

test('mixed: last option on every question gives Updated 8, Refined 43', () => {
  const r = compute(allAt((q) => q.opts.length - 1));
  eq([r.bubble, r.refined], [8, 43]);
  eq({ ...r.ax }, { A: 10, B: 20, C: 13, D: 0, E: 0 });
});

test('5,000 random full and partial answer sheets all stay on the 0-100 scale', () => {
  let seed = 20261215;
  const rand = () => { // mulberry32, deterministic
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let n = 0; n < 5000; n++) {
    const a = {};
    const skip = n % 2 ? 0.3 : 0;
    for (const q of QUESTIONS) if (rand() >= skip) a[q.id] = Math.floor(rand() * q.opts.length);
    inRange(compute(a), `sheet ${n}`);
  }
});

test('bands split the 0-100 scale at 20, 40, 60 and 80', () => {
  eq(band(0), 'Very thick bubble');
  eq(band(20), 'Very thick bubble');
  eq(band(21), 'Thick bubble');
  eq(band(40), 'Thick bubble');
  eq(band(41), 'Middle of the pack');
  eq(band(60), 'Middle of the pack');
  eq(band(61), 'Thin bubble');
  eq(band(80), 'Thin bubble');
  eq(band(81), 'Very thin bubble');
  eq(band(100), 'Very thin bubble');
});

// Presses on a stand-in page: the real start(), choose(), next(), back() and number keys,
// with a clock we control.
function quiz() {
  const cut = (a, b) => {
    const from = html.indexOf(a), to = html.indexOf(b, from);
    assert.ok(from > 0 && to > from, 'could not find the answer buttons code in index.html');
    return html.slice(from, to);
  };
  let now = 1000, id = 0;
  const timers = new Map();
  const c = vm.createContext({
    QUESTIONS, TOTAL: QUESTIONS.length, state: { screen: 'quiz', i: 0, answers: {} },
    app: { querySelectorAll: () => [] },
    document: {
      getElementById: () => null,
      activeElement: { closest: () => true }, // focus is on the question
      addEventListener: (type, fn) => { c[type] = fn; },
    },
    render() {}, focusHeading() {}, window: { scrollTo() {} }, performance: { now: () => now },
    setTimeout: (fn, ms) => { timers.set(++id, { fn, due: now + ms }); return id; },
    clearTimeout: (t) => timers.delete(t),
  });
  vm.runInContext(cut('function start(){', 'function renderQuiz(){') +
    cut('let advance=null', 'function deltaText('), c);
  c.wait = (ms) => {
    now += ms;
    for (const [t, { fn, due }] of [...timers]) if (due <= now && timers.delete(t)) fn();
  };
  return c;
}

test('a double tap answers one question and moves on by one', () => {
  for (const gap of [50, 200, 270, 400]) {
    const q = quiz();
    q.choose(0); q.wait(gap); q.choose(0); q.wait(1000);
    eq(q.state.i, 1, `presses ${gap} ms apart`);
    eq(Object.keys(q.state.answers).length, 1);
  }
});

test('a quick correction keeps the second answer, and Back or Skip cancels the pending move', () => {
  let q = quiz();
  q.choose(0); q.wait(150); q.choose(1); q.wait(1000);
  eq([q.state.i, q.state.answers[QUESTIONS[0].id]], [1, 1]);
  q.choose(0); q.wait(100); q.next(); q.wait(1000);
  eq(q.state.i, 2);
  q.choose(0); q.wait(100); q.back(); q.wait(1000);
  eq(q.state.i, 1);
  q.choose(0); q.wait(1000);
  eq(q.state.i, 2, 'a normal press still works');
});

test('a double tap on Begin does not answer question 1', () => {
  const q = quiz();
  q.start(); q.wait(150); q.choose(2); q.wait(1000);
  eq([q.state.i, Object.keys(q.state.answers).length], [0, 0]);
  q.choose(2); q.wait(1000);
  eq(q.state.i, 1, 'a normal press still works');
});

test('a number key held down answers one question', () => {
  const q = quiz();
  const press = (repeat) => q.keydown({ key: '2', repeat });
  press(false); q.wait(500);
  for (let n = 0; n < 60; n++) { press(true); q.wait(33); }
  q.wait(1000);
  eq([q.state.i, Object.keys(q.state.answers).length], [1, 1]);
  press(false); q.wait(1000);
  eq(q.state.i, 2, 'the next press still works');
});

// Full runs from issue #6, as number keys in question order.
const RUNS = [
  ['double-click example', '34211 3334111 6312 1111121112132121 121112', 81, 75],
  ['still in college, one way', '12322 3112124 6311 1211221213232222 122123', 29, 38],
  ['still in college, the other way', '12322 3342124 6311 1211221113232222 122123', 33, 47],
  ['small-town student', '23311 3122114 6112 1113111123233222 121121', 63, 42],
  ['first-generation student', '34112 3344122 5312 1212221223213233 121113', 55, 65],
];
const answersFor = (keys) => {
  const k = keys.replace(/ /g, '');
  eq(k.length, QUESTIONS.length);
  const a = {};
  QUESTIONS.forEach((q, i) => { a[q.id] = Number(k[i]) - 1; });
  return a;
};
test('five full runs keep their scores after the wording changes', () => {
  for (const [name, keys, updated, refined] of RUNS) {
    const r = compute(answersFor(keys));
    eq([r.bubble, r.refined], [updated, refined], name);
  }
});

test('the results text names no habit or dimension the student may not have', () => {
  const from = html.indexOf('function deltaText('), to = html.indexOf('function renderResults(');
  const c = vm.createContext({ MEDIAN: 41 });
  vm.runInContext(html.slice(from, to), c);
  for (const [b, r] of [[93, 54], [63, 42], [55, 65]]) {
    assert.ok(!/truck|restaurant|live TV|spectator|roots|neighborhood|close friends/i.test(c.deltaText(b, r).html));
  }
  for (const score of [10, 30, 50, 70, 90]) {
    assert.ok(c.interpText(score).startsWith('<p>By your Updated score,'), String(score));
  }
  assert.ok(!html.includes('U.S. median ${MEDIAN}') && !html.includes('U.S. median \\u2248'));
});

test('Change an answer reopens the last question with every answer kept', () => {
  const from = html.indexOf('function changeAnswer('), to = html.indexOf('function copyScore(');
  let asked = 0, reply = false, leave;
  const answers = answersFor(RUNS[0][1]);
  const c = vm.createContext({
    TOTAL: QUESTIONS.length, state: { screen: 'results', i: 37, answers }, shownAt: 0,
    performance: { now: () => 5 }, render() {}, focusHeading() {},
    confirm: () => { asked++; return reply; },
    window: { scrollTo() {}, addEventListener: (type, fn) => { leave = fn; } },
  });
  vm.runInContext(html.slice(from, to), c);
  const warns = () => { let w = false; leave({ preventDefault() { w = true; } }); return w; };
  eq(warns(), false, 'no warning on the results');
  c.changeAnswer();
  eq([c.state.screen, c.state.i, Object.keys(c.state.answers).length], ['quiz', 37, 38]);
  eq(warns(), true, 'leaving mid-quiz warns');
  c.restart();
  eq([asked, Object.keys(c.state.answers).length], [1, 38], 'declining keeps the answers');
  reply = true; c.restart();
  eq([c.state.screen, Object.keys(c.state.answers).length], ['intro', 0]);
  eq(warns(), false, 'no warning before the first answer');
});

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
