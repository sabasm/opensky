// Validate preferences read from disk before any consumer sees them.
// Invalid values are dropped, never trusted, and reported to the caller.
const { normalizeBaseUrl } = require("./gateway-url");
const { defaults, validModel, slots } = require("./providers");
const { pointerMode } = require("./input-guard");

const CURRENT_VERSION = 1;
const MAX_TEXT = 9000;
const MAX_CREDENTIAL = 16384;
const FLAGS = [
  "slow",
  "shareControls",
  "localVoice",
  "onboarded",
  "autoListen",
  "automaticUpdates",
  "routerAudio",
];

const isPlainObject = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value);
const asBoolean = (value) => (typeof value === "boolean" ? value : undefined);
const asText = (value, max) =>
  typeof value === "string" && value.length <= max ? value : undefined;

function validateConfig(raw) {
  const issues = [];
  const config = {};
  if (raw === undefined) return { config, issues, version: CURRENT_VERSION };
  if (!isPlainObject(raw)) {
    issues.push("preferences: expected an object");
    return { config, issues, version: CURRENT_VERSION };
  }

  const version = raw.schemaVersion === undefined ? 0 : raw.schemaVersion;
  if (!Number.isInteger(version) || version < 0) {
    issues.push("schemaVersion: expected a non-negative integer");
  } else if (version > CURRENT_VERSION) {
    // A newer app wrote this file. Keep it untouched and run with defaults.
    issues.push(`schemaVersion: ${version} is newer than ${CURRENT_VERSION}`);
    return { config, issues, version: CURRENT_VERSION, readOnly: true };
  }

  const providers = Object.keys(defaults);
  if (raw.provider !== undefined) {
    if (providers.includes(raw.provider)) config.provider = raw.provider;
    else issues.push(`provider: unknown ${JSON.stringify(raw.provider)}`);
  }

  if (raw.models !== undefined) {
    if (!isPlainObject(raw.models)) issues.push("models: expected an object");
    else {
      const models = {};
      for (const [id, model] of Object.entries(raw.models)) {
        if (!providers.includes(id))
          issues.push(`models.${id}: unknown provider`);
        else if (!validModel(id, model))
          issues.push(`models.${id}: invalid model`);
        else models[id] = model;
      }
      if (Object.keys(models).length) config.models = models;
    }
  }

  for (const key of FLAGS) {
    if (raw[key] === undefined) continue;
    const value = asBoolean(raw[key]);
    if (value === undefined) issues.push(`${key}: expected a boolean`);
    else config[key] = value;
  }

  if (raw.speed !== undefined) {
    if (["", "priority", "ultrafast"].includes(raw.speed))
      config.speed = raw.speed;
    else issues.push("speed: invalid");
  }
  if (raw.language !== undefined) {
    const value = asText(raw.language, 35);
    if (value === undefined) issues.push("language: invalid");
    else config.language = value;
  }
  if (raw.preferences !== undefined) {
    const value = asText(raw.preferences, MAX_TEXT);
    if (value === undefined) issues.push("preferences: too long or not text");
    else config.preferences = value;
  }
  if (raw.customBaseUrl !== undefined) {
    try {
      config.customBaseUrl = normalizeBaseUrl(raw.customBaseUrl);
    } catch {
      issues.push("customBaseUrl: invalid");
    }
  }
  if (raw.pointerMode !== undefined) {
    if (pointerMode(raw.pointerMode) !== raw.pointerMode)
      issues.push("pointerMode: invalid");
    else config.pointerMode = raw.pointerMode;
  }

  for (const slot of Object.values(slots)) {
    if (raw[slot] === undefined) continue;
    const value = raw[slot];
    if (asText(value, MAX_CREDENTIAL) && value) config[slot] = value;
    else issues.push(`${slot}: invalid saved credential`);
  }

  config.schemaVersion = CURRENT_VERSION;
  return { config, issues, version: CURRENT_VERSION };
}

module.exports = { validateConfig, CURRENT_VERSION };
