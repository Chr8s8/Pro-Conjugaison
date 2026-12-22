import test from "node:test";
import assert from "node:assert/strict";
import { QUESTIONS } from "../data/questions.js";

test("la banque contient exactement 300 phrases", () => {
  assert.equal(QUESTIONS.length, 300);
});

test("les identifiants sont uniques et continus", () => {
  const ids = QUESTIONS.map((question) => question.id);
  assert.deepEqual(ids, Array.from({ length: 300 }, (_, index) => index + 1));
});

test("les phrases sont toutes différentes", () => {
  const prompts = QUESTIONS.map((question) => question.prompt);
  assert.equal(new Set(prompts).size, 300);
});

test("chaque phrase a quatre propositions uniques et un temps explicite", () => {
  const conditionalEnding = /(ais|ait|ions|iez|aient)$/;
  const futureEnding = /(ai|as|a|ons|ez|ont)$/;

  for (const question of QUESTIONS) {
    assert.equal(typeof question.category, "string", `Catégorie manquante pour la question ${question.id}`);
    assert.equal(typeof question.verb, "string", `Verbe manquant pour la question ${question.id}`);
    assert.ok(["conditionnel présent", "imparfait"].includes(question.tense), `Temps invalide pour la question ${question.id}`);
    assert.equal(question.prompt.split("___").length - 1, 1, `Espace à compléter invalide pour la question ${question.id}`);
    assert.equal(question.distractors.length, 3, `Nombre de distracteurs invalide pour la question ${question.id}`);
    assert.equal(new Set([question.answer, ...question.distractors]).size, 4, `Propositions dupliquées pour la question ${question.id}`);
    assert.match(question.answer, conditionalEnding, `Réponse incorrecte pour la question ${question.id}`);
    assert.ok(!question.distractors.includes(question.verb), `Infinitif trop évident pour la question ${question.id}`);

    for (const form of [question.answer, ...question.distractors]) {
      assert.doesNotMatch(form, /\s/, `Forme invalide pour la question ${question.id}`);
    }

    if (question.tense === "conditionnel présent") {
      assert.match(question.distractors[0], futureEnding, `Futur manquant pour la question ${question.id}`);
      assert.match(question.distractors[2], conditionalEnding, `Imparfait manquant pour la question ${question.id}`);
    } else {
      assert.match(question.distractors[0], conditionalEnding, `Conditionnel manquant pour la question ${question.id}`);
      assert.match(question.distractors[1], futureEnding, `Futur manquant pour la question ${question.id}`);
    }
  }
});

test("la banque mélange 160 réponses au conditionnel et 140 à l'imparfait", () => {
  const conditional = QUESTIONS.filter((question) => question.tense === "conditionnel présent");
  const imperfect = QUESTIONS.filter((question) => question.tense === "imparfait");
  assert.equal(conditional.length, 160);
  assert.equal(imperfect.length, 140);
});

test("chaque réponse à l'imparfait cible la proposition en si", () => {
  const imperfect = QUESTIONS.filter((question) => question.tense === "imparfait");

  for (const question of imperfect) {
    const commaIndex = question.prompt.indexOf(",");
    assert.match(question.prompt, /^(Si |S')/, `Proposition en si manquante pour la question ${question.id}`);
    assert.ok(commaIndex > 0 && question.prompt.indexOf("___") < commaIndex, `Trou mal placé pour la question ${question.id}`);
    const mainClause = question.prompt.slice(commaIndex + 1);
    assert.doesNotMatch(mainClause, /___/, `Second trou pour la question ${question.id}`);
    assert.match(mainClause, /(ais|ait|ions|iez|aient)\b/u, `Conditionnel manquant dans la principale pour la question ${question.id}`);
  }
});

test("serais et saurais sont couverts comme réponses et comme pièges", () => {
  for (const form of ["serais", "saurais"]) {
    assert.ok(QUESTIONS.some((question) => question.answer === form && question.tense === "conditionnel présent"));
    assert.ok(QUESTIONS.some((question) => question.tense === "imparfait" && question.distractors.includes(form)));
  }

  for (const form of ["étais", "savais"]) {
    assert.ok(QUESTIONS.some((question) => question.answer === form && question.tense === "imparfait"));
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

test("les cinq thèmes contiennent chacun 60 phrases", () => {
  const counts = QUESTIONS.reduce((accumulator, question) => {
    accumulator[question.category] = (accumulator[question.category] || 0) + 1;
    return accumulator;
  }, {});

  assert.deepEqual(counts, {
    "Les pièges avec si": 60,
    "La vie quotidienne": 60,
    "L'école et les devoirs": 60,
    "Les loisirs": 60,
    "Les verbes irréguliers": 60
  });
});
