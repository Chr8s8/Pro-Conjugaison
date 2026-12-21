import { QUESTIONS } from "../data/questions.js";
import { createQuiz } from "./quiz.js";

const QUIZ_LENGTH = 10;
const CATEGORY_TIPS = {
  "Les pièges avec si": "Après « si » suivi de l'imparfait, la proposition principale se conjugue au conditionnel présent.",
  "La vie quotidienne": "Le conditionnel présent exprime ici une hypothèse, un conseil ou une demande avec politesse.",
  "L'école et les devoirs": "Dans une situation imaginée, le verbe principal se met au conditionnel présent.",
  "Les loisirs": "Le conditionnel présent permet d'imaginer une action ou de la présenter avec nuance.",
  "Les verbes irréguliers": "Les verbes irréguliers gardent les terminaisons du conditionnel, mais leur radical change parfois."
};

const INSTRUCTIONS = {
  "conditionnel présent": "Choisis le verbe au conditionnel présent. Attention au futur et à l'imparfait !",
  "imparfait": "Après « si », choisis le verbe à l'imparfait. Évite le conditionnel et le futur !"
};
const IMPERFECT_TIP = "Après « si », on emploie l'imparfait pour une hypothèse et on évite le conditionnel dans cette proposition.";

const startScreen = document.querySelector("#start-screen");
const quizScreen = document.querySelector("#quiz-screen");
const resultScreen = document.querySelector("#result-screen");
const screens = [startScreen, quizScreen, resultScreen];
const startButton = document.querySelector("#start-button");
const replayButton = document.querySelector("#replay-button");
const nextButton = document.querySelector("#next-button");
const progressLabel = document.querySelector("#progress-label");
const progressTrack = document.querySelector("#progress-track");
const progressBar = document.querySelector("#progress-bar");
const scoreLabel = document.querySelector("#score-label");
const categoryLabel = document.querySelector("#category-label");
const verbLabel = document.querySelector("#verb-label");
const instructionLabel = document.querySelector("#instruction");
const questionTitle = document.querySelector("#question-title");
const choicesElement = document.querySelector("#choices");
const feedback = document.querySelector("#feedback");
const feedbackTitle = document.querySelector("#feedback-title");
const feedbackText = document.querySelector("#feedback-text");
const scoreRing = document.querySelector("#score-ring");
const scoreValue = document.querySelector("#score-value");
const resultMessage = document.querySelector("#result-message");
const recapList = document.querySelector("#recap-list");

let quiz = [];
let currentIndex = 0;
let score = 0;
let locked = false;
let answers = [];

function showScreen(target) {
  for (const screen of screens) {
    screen.hidden = screen !== target;
  }
}

function updateScore() {
  scoreLabel.textContent = `${score} point${score > 1 ? "s" : ""}`;
}

function renderPrompt(prompt) {
  const parts = prompt.split("___");
  const fragment = document.createDocumentFragment();

  parts.forEach((part, index) => {
    fragment.append(document.createTextNode(part));

    if (index < parts.length - 1) {
      const blank = document.createElement("span");
      blank.className = "blank";
      blank.textContent = "……";
      blank.setAttribute("aria-label", "espace à compléter");
      fragment.append(blank);
    }
  });

  questionTitle.replaceChildren(fragment);
}

function renderQuestion() {
  const question = quiz[currentIndex];
  locked = false;
  progressLabel.textContent = `Question ${currentIndex + 1} sur ${quiz.length}`;
  progressTrack.setAttribute("aria-valuenow", String(currentIndex + 1));
  progressTrack.setAttribute("aria-valuemax", String(quiz.length));
  progressBar.style.width = `${((currentIndex + 1) / quiz.length) * 100}%`;
  categoryLabel.textContent = question.category;
  verbLabel.textContent = `Verbe : ${question.verb}`;
  instructionLabel.textContent = INSTRUCTIONS[question.tense];
  renderPrompt(question.prompt);
  updateScore();
  feedback.hidden = true;
  document.body.classList.remove("quiz-answered");
  choicesElement.replaceChildren();

  question.choices.forEach((choice, index) => {
    const button = document.createElement("button");
    const key = document.createElement("span");
    const label = document.createElement("span");
    button.type = "button";
    button.className = "choice-button";
    button.dataset.choice = choice;
    key.className = "choice-key";
    key.textContent = String.fromCharCode(65 + index);
    key.setAttribute("aria-hidden", "true");
    label.textContent = choice;
    button.append(key, label);
    button.addEventListener("click", () => selectAnswer(choice));
    choicesElement.append(button);
  });

  questionTitle.focus({ preventScroll: true });
}

function selectAnswer(choice) {
  if (locked) {
    return;
  }

  locked = true;
  const question = quiz[currentIndex];
  const isCorrect = choice === question.answer;

  if (isCorrect) {
    score += 1;
  }

  answers.push({ question, selectedChoice: choice, isCorrect });
  updateScore();

  for (const button of choicesElement.querySelectorAll("button")) {
    button.disabled = true;

    if (button.dataset.choice === question.answer) {
      button.classList.add("is-correct");
    }

    if (button.dataset.choice === choice && !isCorrect) {
      button.classList.add("is-wrong");
    }
  }

  const tip = question.tense === "imparfait" ? IMPERFECT_TIP : CATEGORY_TIPS[question.category];
  feedbackTitle.textContent = isCorrect ? "Bonne réponse !" : "Ce n'est pas la bonne forme.";
  feedbackText.textContent = `La forme correcte est « ${question.answer} » (${question.tense}). ${tip}`;
  feedback.className = `feedback ${isCorrect ? "is-correct" : "is-wrong"}`;
  feedback.hidden = false;
  document.body.classList.add("quiz-answered");
  nextButton.textContent = currentIndex === quiz.length - 1 ? "Voir mon score" : "Question suivante";
  feedbackTitle.focus({ preventScroll: true });
}

function getResultMessage() {
  if (score === quiz.length) {
    return "Excellent ! Tu maîtrises le conditionnel présent, l'imparfait et leurs pièges.";
  }

  if (score >= 8) {
    return "Très bien ! Encore un petit effort pour viser le sans-faute.";
  }

  if (score >= 5) {
    return "Pas mal ! Relis les corrections, puis retente ta chance.";
  }

  return "Courage ! Les explications vont t'aider à progresser. Réessaie avec de nouvelles phrases.";
}

function renderRecap() {
  recapList.replaceChildren();

  for (const answer of answers) {
    const item = document.createElement("li");
    const status = document.createElement("span");
    const content = document.createElement("div");
    const prompt = document.createElement("p");
    const detail = document.createElement("p");
    item.className = `recap-item ${answer.isCorrect ? "is-correct" : "is-wrong"}`;
    status.className = "recap-status";
    status.textContent = answer.isCorrect ? "✓" : "×";
    status.setAttribute("aria-label", answer.isCorrect ? "Bonne réponse" : "Mauvaise réponse");
    prompt.className = "recap-prompt";
    prompt.textContent = answer.question.prompt.replace("___", answer.question.answer);
    detail.className = "recap-detail";
    detail.textContent = answer.isCorrect
      ? `Ta réponse : ${answer.selectedChoice}`
      : `Ta réponse : ${answer.selectedChoice} · Bonne réponse : ${answer.question.answer}`;
    content.append(prompt, detail);
    item.append(status, content);
    recapList.append(item);
  }
}

function showResults() {
  document.body.classList.remove("quiz-answered");
  showScreen(resultScreen);
  scoreValue.textContent = `${score}/${quiz.length}`;
  scoreRing.style.setProperty("--score-deg", `${(score / quiz.length) * 360}deg`);
  scoreRing.setAttribute("aria-label", `Score final : ${score} bonnes réponses sur ${quiz.length}`);
  resultMessage.textContent = getResultMessage();
  renderRecap();
  window.scrollTo(0, 0);
}

function showNextQuestion() {
  if (!locked) {
    return;
  }

  if (currentIndex === quiz.length - 1) {
    showResults();
    return;
  }

  currentIndex += 1;
  renderQuestion();
}

function startQuiz() {
  quiz = createQuiz(QUESTIONS, { count: QUIZ_LENGTH });
  currentIndex = 0;
  score = 0;
  locked = false;
  answers = [];
  showScreen(quizScreen);
  renderQuestion();
  window.scrollTo(0, 0);
}

startButton.addEventListener("click", startQuiz);
replayButton.addEventListener("click", startQuiz);
nextButton.addEventListener("click", showNextQuestion);
