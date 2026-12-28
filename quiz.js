import { questions } from "./content.js";
import { cameraKitConfig } from "./camera-config.js";
import { startSnapLens } from "./scanner.js";
import { count, record, sourceLink } from "./state.js";

const get = (id) => document.getElementById(id);
const status = get("camera-status");
const cameraArea = get("camera-area");
const startButton = get("start-camera");
const stopButton = get("stop-camera");
const quizPanel = get("quiz-panel");
const questionTitle = get("question-title");
const choices = get("answers");
const feedback = get("feedback");
const next = get("next-question");
const questionIds = questions.map(({ id }) => id);
const titles = { A: "尖頂木屋", B: "紅屋頂牛舍" };
let activeScan;
let activeQuiz;

function updateScore() {
  get("score").textContent = count("correct", questionIds) * 10 + " / 120 分";
}

function stopScan() {
  const scan = activeScan;
  activeScan = undefined;
  scan?.stream?.getTracks().forEach((track) => track.stop());
  scan?.dispose?.();
  cameraArea.hidden = true;
  stopButton.hidden = true;
  startButton.disabled = false;
}

async function scan() {
  if (activeScan) return;
  if (!Object.values(cameraKitConfig).every((value) => value.trim())) {
    status.textContent = "Camera Kit 尚待設定。可先用下方的試玩題庫。";
    return;
  }
  if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
    status.textContent = "請用手機 Safari 或 Chrome 從 HTTPS 網址開啟相機。";
    return;
  }

  const attempt = {};
  activeScan = attempt;
  startButton.disabled = true;
  stopButton.hidden = false;
  status.textContent = "正在開啟後鏡頭並載入 Lens…";

  function fail(error) {
    if (activeScan !== attempt) return;
    stopScan();
    status.textContent = error.name === "NotAllowedError"
      ? "相機權限未開啟。請在瀏覽器的網站設定允許相機後重試。"
      : "無法開啟相機或 Lens。請確認網路及 Camera Kit 設定後重試。";
    console.warn("Camera Kit could not start", error);
  }

  try {
    attempt.stream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { facingMode: { ideal: "environment" }, width: { ideal: 960 }, height: { ideal: 720 } },
    });
    if (activeScan !== attempt) {
      attempt.stream.getTracks().forEach((track) => track.stop());
      return;
    }

    cameraArea.hidden = false;
    // Each attempt owns its canvas, even if the previous session is still shutting down.
    const canvas = get("camera-view").cloneNode(false);
    get("camera-view").replaceWith(canvas);
    const dispose = await startSnapLens(canvas, attempt.stream, cameraKitConfig, (id) => {
      if (activeScan !== attempt) return;
      stopScan();
      status.textContent = "已掃到「" + titles[id] + "」。";
      beginQuiz(id, false);
    }, fail);
    if (activeScan !== attempt) {
      dispose();
      return;
    }
    attempt.dispose = dispose;
    status.textContent = "對準建築正面或標記照片，讓目標穩定出現在畫面中。";
  } catch (error) {
    fail(error);
  }
}

function beginQuiz(building, practice) {
  activeQuiz = {
    building,
    practice,
    questions: questions.filter(({ id }) => id.startsWith(building)),
    index: 0,
    score: 0,
  };
  quizPanel.hidden = false;
  renderQuestion();
}

function renderQuestion() {
  const { building, index, questions: group, practice } = activeQuiz;
  const question = group[index];
  get("question-count").textContent = (practice ? "試玩・" : "") + titles[building] + "・" + (index + 1) + " / " + group.length;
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

  let title = right ? "答對了！" : "正確答案是「" + question.choices[question.correct] + "」。";
  if (!activeQuiz.practice) {
    record("attempted", question.id);
    if (right && record("correct", question.id)) title += " +10 分";
    updateScore();
  }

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
  const { score, questions: group, building, practice } = activeQuiz;
  get("question-count").textContent = practice ? "試玩結果" : titles[building] + "・挑戰結果";
  questionTitle.textContent = "本輪答對 " + score + " / " + group.length + " 題";
  choices.replaceChildren();
  feedback.hidden = true;
  next.textContent = "重玩這組題目";
  questionTitle.focus({ preventScroll: true });
}

startButton.addEventListener("click", scan);
stopButton.addEventListener("click", () => {
  stopScan();
  status.textContent = "相機已關閉。";
});
window.addEventListener("pagehide", stopScan);
next.addEventListener("click", () => {
  activeQuiz.index += 1;
  if (activeQuiz.index === activeQuiz.questions.length) showResults();
  else if (activeQuiz.index > activeQuiz.questions.length) beginQuiz(activeQuiz.building, activeQuiz.practice);
  else renderQuestion();
});
for (const button of document.querySelectorAll("[data-practice]")) {
  button.addEventListener("click", () => {
    if (activeScan) {
      stopScan();
      status.textContent = "相機已關閉。";
    }
    beginQuiz(button.dataset.practice, true);
  });
}
updateScore();
if (!Object.values(cameraKitConfig).every((value) => value.trim())) {
  status.textContent = "Camera Kit 尚待設定。可先用下方的試玩題庫。";
}
