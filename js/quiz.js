export function shuffle(items, random = Math.random) {
  const copy = [...items];

  for (let index = copy.length - 1; index > 0; index -= 1) {
    const target = Math.floor(random() * (index + 1));
    [copy[index], copy[target]] = [copy[target], copy[index]];
  }

  return copy;
}

export function createQuiz(questions, options = {}) {
  const { count = 10, random = Math.random } = options;

  if (!Array.isArray(questions)) {
    throw new TypeError("La banque de questions doit être un tableau.");
  }

  if (!Number.isInteger(count) || count < 1) {
    throw new RangeError("Le nombre de questions doit être un entier positif.");
  }

  if (count > questions.length) {
    throw new RangeError("La banque ne contient pas assez de questions.");
  }

  return shuffle(questions, random).slice(0, count).map((question) => {
    if (!question || typeof question.answer !== "string" || !Array.isArray(question.distractors)) {
      throw new TypeError("Chaque question doit avoir une réponse et des propositions incorrectes.");
    }

    return {
      ...question,
      choices: shuffle([question.answer, ...question.distractors], random)
    };
  });
}
