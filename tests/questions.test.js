import test from "node:test";
import assert from "node:assert/strict";
import { QUESTIONS } from "../data/questions.js";

test("la banque contient exactement 200 phrases", () => {
  assert.equal(QUESTIONS.length, 200);
});

test("les identifiants sont uniques et continus", () => {
  const ids = QUESTIONS.map((question) => question.id);
  assert.deepEqual(ids, Array.from({ length: 200 }, (_, index) => index + 1));
});

test("les phrases sont toutes différentes", () => {
  const prompts = QUESTIONS.map((question) => question.prompt);
  assert.equal(new Set(prompts).size, 200);
});

test("chaque phrase a quatre propositions uniques et une réponse au conditionnel présent", () => {
  for (const question of QUESTIONS) {
    assert.equal(typeof question.category, "string", `Catégorie manquante pour la question ${question.id}`);
    assert.equal(typeof question.verb, "string", `Verbe manquant pour la question ${question.id}`);
    assert.equal(question.prompt.split("___").length - 1, 1, `Espace à compléter invalide pour la question ${question.id}`);
    assert.equal(question.distractors.length, 3, `Nombre de distracteurs invalide pour la question ${question.id}`);
    assert.equal(new Set([question.answer, ...question.distractors]).size, 4, `Propositions dupliquées pour la question ${question.id}`);
    assert.match(question.answer, /(ais|ait|ions|iez|aient)$/, `Réponse incorrecte pour la question ${question.id}`);
  }
});

test("les élisions sont correctes dans les phrases complétées", () => {
  const missingElision = /(?<![\p{L}])(?:je|me|te|se|le|la) [aeiouàâäéèêëîïôöùûü]/iu;
  const incorrectElision = /(?<![\p{L}])(?:j|m|t|s|l)'[bcdfgjklmnpqrstvwxzç]/iu;

  for (const question of QUESTIONS) {
    const sentence = question.prompt.replace("___", question.answer);
    assert.doesNotMatch(sentence, missingElision, `Élision manquante pour la question ${question.id}`);
    assert.doesNotMatch(sentence, incorrectElision, `Apostrophe incorrecte pour la question ${question.id}`);
  }
});

test("les cinq thèmes contiennent chacun 40 phrases", () => {
  const counts = QUESTIONS.reduce((accumulator, question) => {
    accumulator[question.category] = (accumulator[question.category] || 0) + 1;
    return accumulator;
  }, {});

  assert.deepEqual(counts, {
    "Les pièges avec si": 40,
    "La vie quotidienne": 40,
    "L'école et les devoirs": 40,
    "Les loisirs": 40,
    "Les verbes irréguliers": 40
  });
});
