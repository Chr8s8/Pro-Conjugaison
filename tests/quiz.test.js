import test from "node:test";
import assert from "node:assert/strict";
import { QUESTIONS } from "../data/questions.js";
import { createQuiz, shuffle } from "../js/quiz.js";

function createSeededRandom(seed) {
  let value = seed;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

test("shuffle conserve les éléments sans modifier le tableau source", () => {
  const source = [1, 2, 3, 4, 5];
  const result = shuffle(source, createSeededRandom(42));
  assert.deepEqual(source, [1, 2, 3, 4, 5]);
  assert.deepEqual([...result].sort(), source);
  assert.notEqual(result, source);
});

test("createQuiz pioche 10 questions différentes avec quatre choix", () => {
  const quiz = createQuiz(QUESTIONS, { random: createSeededRandom(7) });
  assert.equal(quiz.length, 10);
  assert.equal(new Set(quiz.map((question) => question.id)).size, 10);

  for (const question of quiz) {
    assert.equal(question.choices.length, 4);
    assert.equal(new Set(question.choices).size, 4);
    assert.ok(question.choices.includes(question.answer));
  }
});

test("createQuiz mélange la position de la bonne réponse", () => {
  const quiz = createQuiz(QUESTIONS, { random: createSeededRandom(19) });
  assert.ok(quiz.some((question) => question.choices[0] !== question.answer));
  assert.ok(quiz.some((question) => question.choices[0] === question.answer));
});

test("createQuiz ne modifie pas la banque de questions", () => {
  const snapshot = structuredClone(QUESTIONS);
  createQuiz(QUESTIONS, { random: createSeededRandom(11) });
  assert.deepEqual(QUESTIONS, snapshot);
});

test("un grand nombre de parties finit par parcourir toute la banque", () => {
  const random = createSeededRandom(123);
  const seen = new Set();

  for (let index = 0; index < 500; index += 1) {
    const quiz = createQuiz(QUESTIONS, { random });
    assert.equal(quiz.length, 10);
    for (const question of quiz) {
      seen.add(question.id);
    }
  }

  assert.equal(seen.size, 200);
});

test("createQuiz refuse les paramètres invalides", () => {
  assert.throws(() => createQuiz(null), TypeError);
  assert.throws(() => createQuiz(QUESTIONS, { count: 0 }), RangeError);
  assert.throws(() => createQuiz(QUESTIONS, { count: 1.5 }), RangeError);
  assert.throws(() => createQuiz(QUESTIONS, { count: 201 }), RangeError);
  assert.throws(() => createQuiz([{ id: 1 }], { count: 1 }), TypeError);
});
