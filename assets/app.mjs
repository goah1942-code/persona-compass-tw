import {
  ASSESSMENT_VERSION,
  buildResultSummary,
  dimensions,
  getAlternateTypes,
  questions,
  scoreAssessment,
} from "./assessment.mjs";

const STORAGE_KEY = "persona-compass-session-v1";

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const elements = {
  startScreen: $("#start-screen"),
  testScreen: $("#test-screen"),
  resultScreen: $("#result-screen"),
  methodSection: $("#method-section"),
  consent: $("#consent"),
  startButton: $("#start-button"),
  methodLink: $("#method-link"),
  progressLabel: $("#progress-label"),
  progressTrack: $(".progress-track"),
  progressFill: $("#progress-fill"),
  questionTitle: $("#question-title"),
  answerInputs: $$("input[name='answer']"),
  previousButton: $("#previous-button"),
  nextButton: $("#next-button"),
  saveExitButton: $("#save-exit-button"),
  resultCode: $("#result-code"),
  resultName: $("#result-name"),
  resultTitle: $("#result-title"),
  resultSummary: $("#result-summary"),
  dimensionResults: $("#dimension-results"),
  boundaryNote: $("#boundary-note"),
  qualityNote: $("#quality-note"),
  strengthList: $("#strength-list"),
  watchText: $("#watch-text"),
  experimentText: $("#experiment-text"),
  versionBadge: $("#version-badge"),
  copyButton: $("#copy-button"),
  printButton: $("#print-button"),
  restartButton: $("#restart-button"),
  footerVersion: $("#footer-version"),
  toast: $("#toast"),
};

let state = {
  index: 0,
  order: [],
  answers: {},
  completed: false,
};

function randomSeed() {
  if (globalThis.crypto?.getRandomValues) {
    return crypto.getRandomValues(new Uint32Array(1))[0];
  }
  return Math.floor(Math.random() * 2 ** 32);
}

function seededRandom(seed) {
  let value = seed >>> 0;
  return () => {
    value += 0x6d2b79f5;
    let result = value;
    result = Math.imul(result ^ (result >>> 15), result | 1);
    result ^= result + Math.imul(result ^ (result >>> 7), result | 61);
    return ((result ^ (result >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(items, random) {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const target = Math.floor(random() * (index + 1));
    [copy[index], copy[target]] = [copy[target], copy[index]];
  }
  return copy;
}

function buildBalancedOrder(seed = randomSeed()) {
  const random = seededRandom(seed);
  const queues = Object.keys(dimensions).reduce((collection, dimensionId) => {
    collection[dimensionId] = shuffle(
      questions.filter((item) => item.dimension === dimensionId).map((item) => item.id),
      random,
    );
    return collection;
  }, {});

  const order = [];
  for (let round = 0; round < 16; round += 1) {
    const dimensionOrder = shuffle(Object.keys(dimensions), random);
    dimensionOrder.forEach((dimensionId) => order.push(queues[dimensionId][round]));
  }
  return order;
}

function isValidSavedState(saved) {
  return (
    saved &&
    Number.isInteger(saved.index) &&
    saved.index >= 0 &&
    Array.isArray(saved.order) &&
    saved.order.length === questions.length &&
    new Set(saved.order).size === questions.length &&
    saved.order.every((id) => questions.some((item) => item.id === id)) &&
    saved.answers &&
    typeof saved.answers === "object"
  );
}

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (isValidSavedState(saved)) {
      state = saved;
      const answeredCount = Object.keys(state.answers).length;
      if (!state.completed && answeredCount > 0) {
        elements.startButton.firstChild.textContent = `繼續上次進度（${answeredCount}/64） `;
      }
      return;
    }
  } catch {
    // 儲存資料損壞時，安全地從新測驗開始。
  }
  state.order = buildBalancedOrder();
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function showOnly(screen) {
  [elements.startScreen, elements.testScreen, elements.resultScreen].forEach((item) => {
    item.hidden = item !== screen;
  });
  elements.methodSection.hidden = screen !== elements.startScreen;
  window.scrollTo({ top: 0, behavior: "auto" });
}

function currentQuestion() {
  const id = state.order[state.index];
  return questions.find((item) => item.id === id);
}

function renderQuestion({ focus = false } = {}) {
  const item = currentQuestion();
  const position = state.index + 1;
  elements.progressLabel.textContent = `第 ${position} 題，共 ${questions.length} 題`;
  elements.progressTrack.setAttribute("aria-valuenow", String(position));
  elements.progressFill.style.width = `${(position / questions.length) * 100}%`;
  elements.questionTitle.textContent = item.text;
  elements.previousButton.disabled = state.index === 0;
  elements.nextButton.innerHTML =
    state.index === questions.length - 1 ? '查看結果 <span aria-hidden="true">→</span>' : '下一題 <span aria-hidden="true">→</span>';

  const selected = state.answers[item.id];
  elements.answerInputs.forEach((input) => {
    input.checked = Number(input.value) === selected;
  });
  elements.nextButton.disabled = !selected;
  if (focus) elements.questionTitle.focus({ preventScroll: true });
}

function startAssessment() {
  if (!elements.consent.checked) return;
  if (state.completed && state.result) {
    showResults();
    return;
  }
  if (!state.order.length) {
    state = { index: 0, order: buildBalancedOrder(), answers: {}, completed: false };
  }
  showOnly(elements.testScreen);
  renderQuestion({ focus: true });
  saveState();
}

function selectAnswer(value) {
  const item = currentQuestion();
  state.answers[item.id] = Number(value);
  elements.nextButton.disabled = false;
  saveState();
}

function goNext() {
  if (!state.answers[currentQuestion().id]) return;
  if (state.index < questions.length - 1) {
    state.index += 1;
    saveState();
    renderQuestion({ focus: true });
    return;
  }
  showResults();
}

function goPrevious() {
  if (state.index === 0) return;
  state.index -= 1;
  saveState();
  renderQuestion({ focus: true });
}

function stateLabel(stateName) {
  return { boundary: "接近邊界", leaning: "略有傾向", clear: "較清楚" }[stateName];
}

function renderDimensionResult(id, result) {
  const selectedLabel = result.letter === result.first ? result.firstLabel : result.secondLabel;
  return `
    <article class="dimension-result">
      <div class="dimension-result-header">
        <strong>${id}｜較偏向 ${selectedLabel}</strong>
        <span class="state-pill ${result.state}">${stateLabel(result.state)}</span>
      </div>
      <div class="split-bar" aria-hidden="true"><span style="width: ${result.firstPercent}%"></span></div>
      <div class="dimension-result-values">
        <span><b>${result.first}</b> ${result.firstLabel} ${result.firstPercent}%</span>
        <span>${result.secondPercent}% ${result.secondLabel} <b>${result.second}</b></span>
      </div>
    </article>`;
}

function renderQuality(result) {
  if (!result.quality.flags.length) {
    elements.qualityNote.classList.remove("warning");
    elements.qualityNote.textContent =
      "作答分布沒有出現明顯的全選同一答案、過度中立或過度極端模式。這是回應品質提示，不是測驗信度證明。";
    return;
  }

  const messages = {
    "neutral-heavy": "較多題選擇『視情況而定』",
    "low-variation": "大多數題目選了相同答案",
    "extreme-heavy": "非常多題使用最極端選項",
    "low-consistency": "回答和最終方向的一致性偏低",
  };
  elements.qualityNote.classList.add("warning");
  elements.qualityNote.textContent = `這次作答出現「${result.quality.flags.map((flag) => messages[flag]).join("、")}」的模式；結果可能較難區分，建議休息後依具體情境重測。`;
}

function renderBoundary(result) {
  if (!result.classificationUsable) {
    elements.boundaryNote.hidden = false;
    elements.boundaryNote.textContent =
      "這次有三個以上向度接近中線，或作答變化不足，因此不提供四字母類型與替代類型。請休息後依真實情境重新回答。";
    return;
  }
  const alternates = getAlternateTypes(result);
  if (!alternates.length) {
    elements.boundaryNote.hidden = true;
    elements.boundaryNote.textContent = "";
    return;
  }

  elements.boundaryNote.hidden = false;
  elements.boundaryNote.textContent = `有 ${result.boundaryDimensions.length} 個向度接近中線；相近的替代讀法包含 ${alternates
    .map((item) => `${item.type}（${item.profile.name}）`)
    .join("、")}。請用真實生活經驗比較，不必急著固定成一種類型。`;
}

function showResults() {
  const result = scoreAssessment(state.answers);
  state.completed = true;
  state.result = result;
  saveState();

  elements.resultCode.textContent = result.classificationUsable ? result.type : "待確認";
  elements.resultName.textContent = result.classificationUsable ? result.profile.name : "回應訊號不足";
  elements.resultTitle.textContent = result.classificationUsable
    ? `${result.profile.name}，是你此刻較自然的導航方式。`
    : "這次先不替你貼上四字母標籤。";
  elements.resultSummary.textContent = result.classificationUsable
    ? result.profile.summary
    : "你的回答出現過度中立、低變化，或多個向度同時接近中線。硬選一種類型會造成誤導，建議休息後依具體情境重測。";
  elements.versionBadge.textContent = `量表 ${result.version}`;
  elements.dimensionResults.innerHTML = ["EI", "SN", "TF", "JP"]
    .map((id) => renderDimensionResult(id, result.dimensions[id]))
    .join("");
  const displayStrengths = result.classificationUsable
    ? result.profile.strengths
    : ["你可能會依情境切換兩端做法", "目前資料不足以排定穩定偏好", "重新作答比勉強解讀更有價值"];
  elements.strengthList.innerHTML = displayStrengths.map((item) => `<li>${item}</li>`).join("");
  elements.watchText.textContent = result.classificationUsable
    ? result.profile.watch
    : "如果每題都選同一位置，正反向題會互相抵銷；這不代表你沒有個性，而是這次回答不足以區分。";
  elements.experimentText.textContent = result.classificationUsable
    ? result.profile.experiment
    : "隔一天再測，先回想最近六個月的兩個具體場景，再選最常出現的反應。";
  renderBoundary(result);
  renderQuality(result);
  showOnly(elements.resultScreen);
  elements.resultTitle.focus({ preventScroll: true });
}

let toastTimer;
function showToast(message) {
  clearTimeout(toastTimer);
  elements.toast.textContent = message;
  elements.toast.classList.add("visible");
  toastTimer = setTimeout(() => elements.toast.classList.remove("visible"), 2600);
}

async function copyResult() {
  if (!state.result) return;
  const text = buildResultSummary(state.result);
  try {
    await navigator.clipboard.writeText(text);
    showToast("結果摘要已複製");
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    document.body.append(area);
    area.select();
    document.execCommand("copy");
    area.remove();
    showToast("結果摘要已複製");
  }
}

function restart() {
  const confirmed = window.confirm("要清除這次的 64 題答案與結果，重新開始嗎？");
  if (!confirmed) return;
  localStorage.removeItem(STORAGE_KEY);
  state = { index: 0, order: buildBalancedOrder(), answers: {}, completed: false };
  elements.consent.checked = false;
  elements.startButton.disabled = true;
  elements.startButton.firstChild.textContent = "開始探索 ";
  showOnly(elements.startScreen);
}

elements.consent.addEventListener("change", () => {
  elements.startButton.disabled = !elements.consent.checked;
});
elements.startButton.addEventListener("click", startAssessment);
elements.answerInputs.forEach((input) => input.addEventListener("change", () => selectAnswer(input.value)));
elements.nextButton.addEventListener("click", goNext);
elements.previousButton.addEventListener("click", goPrevious);
elements.saveExitButton.addEventListener("click", () => {
  saveState();
  showOnly(elements.startScreen);
  elements.startButton.firstChild.textContent = `繼續上次進度（${Object.keys(state.answers).length}/64） `;
  showToast("進度已留在這台裝置");
});
elements.methodLink.addEventListener("click", () => {
  if (elements.startScreen.hidden) showOnly(elements.startScreen);
  elements.methodSection.scrollIntoView({ behavior: "smooth" });
});
elements.copyButton.addEventListener("click", copyResult);
elements.printButton.addEventListener("click", () => window.print());
elements.restartButton.addEventListener("click", restart);

document.addEventListener("keydown", (event) => {
  if (elements.testScreen.hidden) return;
  if (/^[1-5]$/.test(event.key)) {
    const input = elements.answerInputs.find((item) => item.value === event.key);
    input.checked = true;
    selectAnswer(event.key);
    return;
  }
  if (event.key === "Enter" && !elements.nextButton.disabled) {
    event.preventDefault();
    goNext();
  }
});

elements.footerVersion.textContent = ASSESSMENT_VERSION;
loadState();

if (state.completed && state.result) elements.startButton.firstChild.textContent = "查看上次結果 ";
