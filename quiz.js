import { questions } from "./content.js";
import { sourceLink } from "./state.js";

const get = (id) => document.getElementById(id);
const qrDialog = get("quiz-qr-dialog");
get("show-quiz-qr").addEventListener("click", () => qrDialog.showModal());

const quizPanel = get("quiz-panel");
const questionTitle = get("question-title");
const choices = get("answers");
const feedback = get("feedback");
const next = get("next-question");
const titles = { A: "尖頂木屋", B: "紅屋頂牛舍" };
let activeQuiz;

function beginQuiz(building) {
  activeQuiz = {
    building,
    questions: questions.filter(({ id }) => id.startsWith(building)),
    index: 0,
    score: 0,
  };
  quizPanel.hidden = false;
  renderQuestion();
}

function renderQuestion() {
  const { building, index, questions: group } = activeQuiz;
  const question = group[index];
  get("question-count").textContent = "試玩・" + titles[building] + "・" + (index + 1) + " / " + group.length;
  questionTitle.textContent = question.prompt;
  choices.replaceChildren();
  feedback.hidden = true;
  next.hidden = true;
  next.textContent = index === group.length - 1 ? "查看結果" : "下一題";

  for (const [choice, label] of question.choices.entries()) {
    const button = document.createElement("button");
    button.className = "btn btn-outline-primary text-start";
    button.type = "button";
    button.textContent = label;
    button.addEventListener("click", () => answer(question, choice), { once: true });
    choices.append(button);
  }

  questionTitle.focus({ preventScroll: true });
  quizPanel.scrollIntoView({ block: "nearest" });
}

function answer(question, choice) {
  const right = choice === question.correct;
  if (right) activeQuiz.score += 1;
  for (const [index, button] of [...choices.children].entries()) {
    button.disabled = true;
    if (index === question.correct) button.classList.replace("btn-outline-primary", "btn-success");
    else if (index === choice) button.classList.replace("btn-outline-primary", "btn-danger");
  }

  const title = right ? "答對了！" : "正確答案是「" + question.choices[question.correct] + "」。";
  feedback.className = "alert mt-3 " + (right ? "alert-success" : "alert-warning");
  const heading = document.createElement("strong");
  heading.textContent = title;
  const detail = document.createElement("p");
  detail.className = "mb-2";
  detail.textContent = question.detail;
  const sources = document.createElement("div");
  sources.className = "d-flex flex-wrap gap-2";
  for (const source of question.sources) sources.append(sourceLink(...source));
  feedback.replaceChildren(heading, detail, sources);
  feedback.hidden = false;
  next.hidden = false;
  next.focus({ preventScroll: true });
}

function showResults() {
  const { score, questions: group, building } = activeQuiz;
  get("question-count").textContent = "試玩結果・" + titles[building];
  questionTitle.textContent = "本輪答對 " + score + " / " + group.length + " 題";
  choices.replaceChildren();
  feedback.hidden = true;
  next.textContent = "重玩這組題目";
  questionTitle.focus({ preventScroll: true });
}

next.addEventListener("click", () => {
  activeQuiz.index += 1;
  if (activeQuiz.index === activeQuiz.questions.length) showResults();
  else if (activeQuiz.index > activeQuiz.questions.length) beginQuiz(activeQuiz.building);
  else renderQuestion();
});
for (const button of document.querySelectorAll("[data-practice]")) {
  button.addEventListener("click", () => beginQuiz(button.dataset.practice));
}
