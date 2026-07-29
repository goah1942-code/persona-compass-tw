import { ASSESSMENT_VERSION, questions } from "./assessment.mjs";

export const FEEDBACK_ENDPOINT =
  "https://script.google.com/macros/s/AKfycbx7PBZ1DO8tXWMgXsLMO6kYzVxoYX4iHOwtIf2-nJbj48zfSLiFJme3BmzK2UW2Y4Ls/exec";
export const FEEDBACK_SCHEMA = "feedback-1.0";
export const FEEDBACK_CONSENT_VERSION = "anonymous-feedback-1.0";

const dimensionIds = ["ei", "sn", "tf", "jp"];

function integerInRange(value, minimum, maximum, label) {
  const numeric = Number(value);
  if (!Number.isInteger(numeric) || numeric < minimum || numeric > maximum) {
    throw new Error(`${label} 必須是 ${minimum}–${maximum} 的整數`);
  }
  return numeric;
}

export function currentContinuumScores(result) {
  return Object.fromEntries(
    dimensionIds.map((id) => [id, integerInRange(result.dimensions[id.toUpperCase()].secondPercent, 0, 100, id)]),
  );
}

export function buildAnonymousFeedbackPayload({
  submissionId,
  anonymousId,
  wave,
  durationSeconds,
  moodScore,
  stateImpact,
  recentEvent,
  fitScore,
  currentScores,
  typicalScores,
  answers,
  website = "",
  dryRun = false,
}) {
  const cleanAnswers = Object.fromEntries(
    questions.map((item) => [item.id, integerInRange(answers[item.id], 1, 5, item.id)]),
  );
  const cleanCurrent = Object.fromEntries(
    dimensionIds.map((id) => [id, integerInRange(currentScores[id], 0, 100, `current_${id}`)]),
  );
  const cleanTypical = Object.fromEntries(
    dimensionIds.map((id) => [id, integerInRange(typicalScores[id], 0, 100, `typical_${id}`)]),
  );

  return {
    submission_id: String(submissionId).toUpperCase(),
    anonymous_id: String(anonymousId).toUpperCase(),
    wave: integerInRange(wave, 1, 2, "wave"),
    assessment_version: ASSESSMENT_VERSION,
    feedback_schema: FEEDBACK_SCHEMA,
    consent_version: FEEDBACK_CONSENT_VERSION,
    duration_seconds: integerInRange(durationSeconds, 30, 7200, "duration_seconds"),
    mood_score: integerInRange(moodScore, 0, 100, "mood_score"),
    state_impact: integerInRange(stateImpact, 0, 100, "state_impact"),
    recent_event: recentEvent,
    fit_score: integerInRange(fitScore, 1, 5, "fit_score"),
    current_scores: cleanCurrent,
    typical_scores: cleanTypical,
    answers: cleanAnswers,
    website: String(website || ""),
    dry_run: dryRun === true,
  };
}

export async function sendAnonymousFeedback(payload) {
  await fetch(FEEDBACK_ENDPOINT, {
    method: "POST",
    mode: "no-cors",
    credentials: "omit",
    cache: "no-store",
    keepalive: true,
    headers: { "Content-Type": "text/plain;charset=UTF-8" },
    body: JSON.stringify(payload),
  });
}
