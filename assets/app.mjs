import {
  ASSESSMENT_VERSION,
  buildResultSummary,
  dimensions,
  getAlternateTypes,
  letterMeanings,
  questions,
  scoreAssessment,
} from "./assessment.mjs";
import {
  buildAnonymousFeedbackPayload,
  currentContinuumScores,
  sendAnonymousFeedback,
} from "./feedback.mjs";

const STORAGE_KEY = "persona-compass-session-v1";
const FEEDBACK_STORAGE_KEY = "persona-compass-anonymous-feedback-v1";
const AUTO_ADVANCE_DELAY_MS = 140;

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
  answerLegend: $("#answer-legend"),
  answerInputs: $$("input[name='answer']"),
  previousButton: $("#previous-button"),
  keyboardHint: $("#keyboard-hint"),
  finalConfirmation: $("#final-confirmation"),
  finishButton: $("#finish-button"),
  saveExitButton: $("#save-exit-button"),
  resultCode: $("#result-code"),
  resultName: $("#result-name"),
  resultAvatar: $("#result-avatar"),
  resultTitle: $("#result-title"),
  resultSummary: $("#result-summary"),
  dimensionResults: $("#dimension-results"),
  letterExplanations: $("#letter-explanations"),
  boundaryNote: $("#boundary-note"),
  qualityNote: $("#quality-note"),
  strengthList: $("#strength-list"),
  watchText: $("#watch-text"),
  experimentText: $("#experiment-text"),
  versionBadge: $("#version-badge"),
  copyButton: $("#copy-button"),
  printButton: $("#print-button"),
  restartButton: $("#restart-button"),
  feedbackPanel: $("#feedback-panel"),
  feedbackForm: $("#feedback-form"),
  feedbackTypicalInputs: $$('[data-typical-score]'),
  feedbackTypicalOutputs: $$('[data-typical-output]'),
  feedbackCurrentScores: $$('[data-current-score]'),
  moodScore: $("#mood-score"),
  moodOutput: $("#mood-output"),
  stateImpact: $("#state-impact"),
  stateImpactOutput: $("#state-impact-output"),
  recentEvent: $("#recent-event"),
  fitScore: $("#fit-score"),
  feedbackWebsite: $("#feedback-website"),
  feedbackReviewed: $("#feedback-reviewed"),
  feedbackConsent: $("#feedback-consent"),
  feedbackSubmit: $("#feedback-submit"),
  feedbackStatus: $("#feedback-status"),
  footerVersion: $("#footer-version"),
  toast: $("#toast"),
};

let state = {
  index: 0,
  order: [],
  answers: {},
  completed: false,
  sessionId: null,
  startedAt: null,
  durationSeconds: null,
};
let autoAdvanceTimer;

function randomSeed() {
  if (globalThis.crypto?.getRandomValues) {
    return crypto.getRandomValues(new Uint32Array(1))[0];
  }
  return Math.floor(Math.random() * 2 ** 32);
}

function randomCode(length) {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const values = new Uint8Array(length);
  if (globalThis.crypto?.getRandomValues) {
    crypto.getRandomValues(values);
  } else {
    for (let index = 0; index < length; index += 1) values[index] = Math.floor(Math.random() * 256);
  }
  return [...values].map((value) => alphabet[value % alphabet.length]).join("");
}

function newSessionId() {
  return `LOCAL-${randomCode(12)}`;
}

function createFreshState() {
  return {
    index: 0,
    order: buildBalancedOrder(),
    answers: {},
    completed: false,
    sessionId: newSessionId(),
    startedAt: null,
    durationSeconds: null,
  };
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
      state = {
        ...saved,
        sessionId: saved.sessionId || newSessionId(),
        startedAt: Number.isFinite(saved.startedAt) ? saved.startedAt : null,
        durationSeconds: Number.isFinite(saved.durationSeconds) ? saved.durationSeconds : null,
      };
      const answeredCount = Object.keys(state.answers).length;
      if (!state.completed && answeredCount > 0) {
        elements.startButton.firstChild.textContent = `繼續上次進度（${answeredCount}/64） `;
      }
      return;
    }
  } catch {
    // 儲存資料損壞時，安全地從新測驗開始。
  }
  state = createFreshState();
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
  const isFinalQuestion = state.index === questions.length - 1;
  elements.progressLabel.textContent = `第 ${position} 題，共 ${questions.length} 題`;
  elements.progressTrack.setAttribute("aria-valuenow", String(position));
  elements.progressFill.style.width = `${(position / questions.length) * 100}%`;
  elements.questionTitle.textContent = item.text;
  elements.previousButton.disabled = state.index === 0;
  elements.answerLegend.textContent = isFinalQuestion
    ? "這句話符合你的程度（選完會進入最後確認）"
    : "這句話符合你的程度（選完會直接進入下一題）";
  elements.keyboardHint.textContent = isFinalQuestion
    ? "最後一題：可修改答案，確認交付後才會顯示結果"
    : "點選答案或按鍵盤 1–5，會直接進入下一題";

  const selected = state.answers[item.id];
  elements.answerInputs.forEach((input) => {
    input.checked = Number(input.value) === selected;
  });
  elements.finalConfirmation.hidden = !(isFinalQuestion && selected);
  if (focus) elements.questionTitle.focus({ preventScroll: true });
}

function startAssessment() {
  if (!elements.consent.checked) return;
  if (state.completed && state.result) {
    showResults();
    return;
  }
  if (!state.order.length) {
    state = createFreshState();
  }
  if (!state.startedAt) state.startedAt = Date.now();
  showOnly(elements.testScreen);
  renderQuestion({ focus: true });
  saveState();
}

function cancelAutoAdvance() {
  clearTimeout(autoAdvanceTimer);
  autoAdvanceTimer = undefined;
}

function selectAnswer(value) {
  const item = currentQuestion();
  state.answers[item.id] = Number(value);
  saveState();
  cancelAutoAdvance();
  if (state.index === questions.length - 1) {
    elements.finalConfirmation.hidden = false;
    return;
  }
  autoAdvanceTimer = setTimeout(() => {
    if (currentQuestion()?.id === item.id && state.answers[item.id]) goNext();
  }, AUTO_ADVANCE_DELAY_MS);
}

function goNext() {
  cancelAutoAdvance();
  if (!state.answers[currentQuestion().id]) return;
  if (state.index < questions.length - 1) {
    state.index += 1;
    saveState();
    renderQuestion({ focus: true });
    return;
  }
  elements.finalConfirmation.hidden = false;
}

function confirmAssessment() {
  cancelAutoAdvance();
  if (state.index !== questions.length - 1 || !state.answers[currentQuestion().id]) return;
  showResults();
}

function goPrevious() {
  cancelAutoAdvance();
  if (state.index === 0) return;
  state.index -= 1;
  saveState();
  renderQuestion({ focus: true });
}

function continuumBand(score) {
  if (score <= 20 || score >= 80) return { label: "明顯偏向｜較穩定候選", className: "clear" };
  if (score >= 35 && score <= 65) return { label: "情境彈性區", className: "boundary" };
  return { label: "中度偏向", className: "leaning" };
}

function renderDimensionResult(id, result) {
  const selectedLabel = result.letter === result.first ? result.firstLabel : result.secondLabel;
  const score = result.secondPercent;
  const band = continuumBand(score);
  const tieMessages = {
    "answer-count": `四捨五入原為 50；依偏向題數較多的一側判為 ${result.letter}，顯示為 ${score}。`,
    "answer-strength": `兩側題數相同；依選擇強度判為 ${result.letter}，顯示為 ${score}。`,
    "weighted-score": `題數與強度相同；依題目權重後的微小差距判為 ${result.letter}，顯示為 ${score}。`,
    "fixed-fallback": `作答在此向度完全平手；依固定顯示規則暫列 ${result.letter}，顯示為 ${score}，此字母信心最低。`,
  };
  const tieNote = result.displayAdjustedFrom50 ? tieMessages[result.tieBreak] : "";
  return `
    <article class="dimension-result">
      <div class="dimension-result-header">
        <strong>${id}｜較偏向 ${selectedLabel}</strong>
        <span class="state-pill ${band.className}">${band.label}</span>
      </div>
      <div
        class="continuum-bar"
        role="img"
        aria-label="${id} 分數 ${score}；${result.first} 是 0，${result.second} 是 100"
      ><i style="left: ${score}%"></i></div>
      <div class="dimension-result-values">
        <span><b>${result.first} 0</b> ${result.firstLabel}</span>
        <strong class="continuum-score">本次 ${score}</strong>
        <span>${result.secondLabel} <b>100 ${result.second}</b></span>
      </div>
      <p class="dimension-evidence">
        作答方向：<strong>${result.first} ${result.firstVotes} 題</strong> ／
        <strong>${result.second} ${result.secondVotes} 題</strong> ／
        中立 ${result.neutralVotes} 題
      </p>
      ${tieNote ? `<p class="dimension-tie-note">${tieNote}</p>` : ""}
    </article>`;
}

function renderLetterExplanations(result) {
  elements.letterExplanations.innerHTML = result.type
    .split("")
    .map((letter) => {
      const meaning = letterMeanings[letter];
      return `
        <article class="letter-card">
          <span class="letter-symbol" aria-hidden="true">${letter}</span>
          <div>
            <h3>${letter}｜${meaning.label}</h3>
            <p>${meaning.description}</p>
          </div>
        </article>`;
    })
    .join("");
}

function renderResultAvatar(result) {
  const type = result.type;
  const group = type[1] === "N" && type[2] === "T"
    ? "concept"
    : type[1] === "N" && type[2] === "F"
      ? "connection"
      : type[1] === "S" && type[3] === "J"
        ? "rhythm"
        : "discovery";
  elements.resultAvatar.dataset.group = group;
  elements.resultAvatar.setAttribute(
    "aria-label",
    `心向羅盤原創羅盤角色，代表 ${type} ${result.profile.name}`,
  );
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
    elements.boundaryNote.textContent = `仍依每個向度的答題方向列出 ${result.type} 作為低信心參考型；但這次有多個向度接近中線，或作答中立、變化不足。請把它當成比較起點，不代表已經穩定定型。`;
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
  if (!state.durationSeconds) {
    const elapsed = state.startedAt ? Math.round((Date.now() - state.startedAt) / 1000) : 600;
    state.durationSeconds = Math.max(30, Math.min(7200, elapsed));
  }
  saveState();

  elements.resultCode.textContent = result.type;
  elements.resultName.textContent = result.classificationUsable
    ? `${result.profile.name}｜參考型`
    : `${result.profile.name}｜低信心參考型`;
  elements.resultTitle.textContent = result.classificationUsable
    ? `${result.profile.name}，是你此刻較自然的導航方式。`
    : `${result.profile.name}，是這次回答暫時較接近的方向。`;
  elements.resultSummary.textContent = result.classificationUsable
    ? result.profile.summary
    : `${result.profile.summary} 由於這次訊號較弱，下方仍會完整解讀，但請優先比較四個向度，而不是只記住類型名稱。`;
  elements.versionBadge.textContent = `量表 ${result.version}`;
  elements.dimensionResults.innerHTML = ["EI", "SN", "TF", "JP"]
    .map((id) => renderDimensionResult(id, result.dimensions[id]))
    .join("");
  elements.strengthList.innerHTML = result.profile.strengths.map((item) => `<li>${item}</li>`).join("");
  elements.watchText.textContent = result.profile.watch;
  elements.experimentText.textContent = result.profile.experiment;
  renderLetterExplanations(result);
  renderResultAvatar(result);
  renderBoundary(result);
  renderQuality(result);
  prepareFeedbackForm(result);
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

function readFeedbackStore({ create = false } = {}) {
  let stored = {};
  try {
    stored = JSON.parse(localStorage.getItem(FEEDBACK_STORAGE_KEY)) || {};
  } catch {
    stored = {};
  }
  const anonymousId = /^PC-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(stored.anonymousId || "")
    ? stored.anonymousId
    : create
      ? `PC-${randomCode(4)}-${randomCode(4)}`
      : null;
  const submittedWaves = Array.isArray(stored.submittedWaves)
    ? [...new Set(stored.submittedWaves.map(Number).filter((wave) => wave === 1 || wave === 2))]
    : [];
  const result = { anonymousId, submittedWaves };
  if (create && anonymousId !== stored.anonymousId) saveFeedbackStore(result);
  return result;
}

function saveFeedbackStore(store) {
  localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(store));
}

function nextFeedbackWave(store) {
  if (!store.submittedWaves.includes(1)) return 1;
  if (!store.submittedWaves.includes(2)) return 2;
  return null;
}

function updateFeedbackSubmitState() {
  const locked = elements.feedbackForm.dataset.locked === "true";
  elements.feedbackSubmit.disabled =
    locked || !elements.feedbackReviewed.checked || !elements.feedbackConsent.checked;
}

function prepareFeedbackForm(result) {
  const currentScores = currentContinuumScores(result);
  elements.feedbackCurrentScores.forEach((item) => {
    item.textContent = currentScores[item.dataset.currentScore];
  });

  if (elements.feedbackForm.dataset.sessionId !== state.sessionId) {
    elements.feedbackForm.dataset.sessionId = state.sessionId;
    elements.feedbackForm.dataset.locked = "false";
    elements.feedbackTypicalInputs.forEach((input) => {
      const dimension = input.dataset.typicalScore;
      input.value = String(currentScores[dimension]);
      const output = elements.feedbackTypicalOutputs.find((item) => item.dataset.typicalOutput === dimension);
      output.value = input.value;
      output.textContent = input.value;
    });
    elements.moodScore.value = "50";
    elements.moodOutput.value = "50";
    elements.moodOutput.textContent = "50";
    elements.stateImpact.value = "0";
    elements.stateImpactOutput.value = "0";
    elements.stateImpactOutput.textContent = "0";
    elements.recentEvent.value = "prefer_not";
    elements.fitScore.value = "3";
    elements.feedbackWebsite.value = "";
    elements.feedbackReviewed.checked = false;
    elements.feedbackConsent.checked = false;
  }

  const store = readFeedbackStore();
  const wave = nextFeedbackWave(store);
  if (state.feedbackRequestedWave) {
    elements.feedbackForm.dataset.locked = "true";
    elements.feedbackStatus.textContent = `本次第 ${state.feedbackRequestedWave} 波匿名回饋請求已送出，謝謝你。`;
  } else if (!wave) {
    elements.feedbackForm.dataset.locked = "true";
    elements.feedbackStatus.textContent = "這個瀏覽器已完成兩次匿名回饋；目前不再收第三次，以免單一使用者權重過高。";
  } else {
    elements.feedbackStatus.textContent = `尚未送出；這將是此瀏覽器第 ${wave} 次回饋。不勾選、不按送出，就不會傳送研究資料。`;
  }
  updateFeedbackSubmitState();
}

async function submitAnonymousFeedback(event) {
  event.preventDefault();
  if (!state.result || elements.feedbackForm.dataset.locked === "true") return;
  if (!elements.feedbackReviewed.checked || !elements.feedbackConsent.checked) return;

  const store = readFeedbackStore({ create: true });
  const wave = nextFeedbackWave(store);
  if (!wave) {
    prepareFeedbackForm(state.result);
    return;
  }

  const typicalScores = Object.fromEntries(
    elements.feedbackTypicalInputs.map((input) => [input.dataset.typicalScore, Number(input.value)]),
  );
  const payload = buildAnonymousFeedbackPayload({
    submissionId: `SUB-${randomCode(12)}`,
    anonymousId: store.anonymousId,
    wave,
    durationSeconds: state.durationSeconds || 600,
    moodScore: Number(elements.moodScore.value),
    stateImpact: Number(elements.stateImpact.value),
    recentEvent: elements.recentEvent.value,
    fitScore: Number(elements.fitScore.value),
    currentScores: currentContinuumScores(state.result),
    typicalScores,
    answers: state.answers,
    website: elements.feedbackWebsite.value,
  });

  elements.feedbackForm.dataset.locked = "true";
  elements.feedbackSubmit.textContent = "送出中…";
  updateFeedbackSubmitState();
  elements.feedbackStatus.textContent = "正在送出匿名回饋；不包含姓名或聯絡方式。";
  try {
    await sendAnonymousFeedback(payload);
    store.submittedWaves.push(wave);
    saveFeedbackStore(store);
    state.feedbackRequestedWave = wave;
    saveState();
    elements.feedbackSubmit.textContent = "匿名回饋已送出";
    elements.feedbackStatus.textContent = `第 ${wave} 次匿名回饋請求已送出。中間分數只會低權重參考，不會直接被當成改題依據。`;
    showToast("謝謝，你的匿名回饋請求已送出");
  } catch {
    elements.feedbackForm.dataset.locked = "false";
    elements.feedbackSubmit.innerHTML = '重新送出匿名回饋 <span aria-hidden="true">→</span>';
    elements.feedbackStatus.textContent = "目前無法送出，沒有新增研究資料；請稍後再試。";
    updateFeedbackSubmitState();
  }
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
  state = createFreshState();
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
elements.previousButton.addEventListener("click", goPrevious);
elements.finishButton.addEventListener("click", confirmAssessment);
elements.saveExitButton.addEventListener("click", () => {
  cancelAutoAdvance();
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
elements.feedbackTypicalInputs.forEach((input) => {
  input.addEventListener("input", () => {
    const output = elements.feedbackTypicalOutputs.find(
      (item) => item.dataset.typicalOutput === input.dataset.typicalScore,
    );
    output.value = input.value;
    output.textContent = input.value;
  });
});
elements.moodScore.addEventListener("input", () => {
  elements.moodOutput.value = elements.moodScore.value;
  elements.moodOutput.textContent = elements.moodScore.value;
});
elements.stateImpact.addEventListener("input", () => {
  elements.stateImpactOutput.value = elements.stateImpact.value;
  elements.stateImpactOutput.textContent = elements.stateImpact.value;
});
elements.feedbackReviewed.addEventListener("change", updateFeedbackSubmitState);
elements.feedbackConsent.addEventListener("change", updateFeedbackSubmitState);
elements.feedbackForm.addEventListener("submit", submitAnonymousFeedback);

document.addEventListener("keydown", (event) => {
  if (elements.testScreen.hidden) return;
  if (/^[1-5]$/.test(event.key)) {
    const input = elements.answerInputs.find((item) => item.value === event.key);
    input.checked = true;
    selectAnswer(event.key);
    event.preventDefault();
  }
});

elements.footerVersion.textContent = ASSESSMENT_VERSION;
loadState();

if (state.completed && state.result) elements.startButton.firstChild.textContent = "查看上次結果 ";
