const test = require("node:test");
const assert = require("node:assert/strict");
const { validateConfig, CURRENT_VERSION } = require("../app/config-schema");

test("a missing file yields defaults", () => {
  const result = validateConfig(undefined);
  assert.deepEqual(result.config, {});
  assert.deepEqual(result.issues, []);
});

test("a non-object is rejected", () => {
  for (const raw of [null, [], "x", 4]) {
    const result = validateConfig(raw);
    assert.deepEqual(result.config, {});
    assert.equal(result.issues.length, 1);
  }
});

test("known values survive a round trip", () => {
  const raw = {
    provider: "api",
    models: { api: "gpt-realtime-2.1" },
    slow: true,
    autoListen: false,
    speed: "priority",
    language: "es-MX",
    preferences: "Be brief.",
    customBaseUrl: "https://gateway.example.com/v1/",
    pointerMode: "sensitive",
    secret: "YWJj",
    onboarded: true,
  };
  const { config, issues } = validateConfig(raw);
  assert.deepEqual(issues, []);
  assert.equal(config.provider, "api");
  assert.equal(config.models.api, "gpt-realtime-2.1");
  assert.equal(config.slow, true);
  assert.equal(config.autoListen, false);
  assert.equal(config.speed, "priority");
  assert.equal(config.language, "es-MX");
  assert.equal(config.preferences, "Be brief.");
  assert.equal(config.customBaseUrl, "https://gateway.example.com/v1");
  assert.equal(config.pointerMode, "sensitive");
  assert.equal(config.secret, "YWJj");
  assert.equal(config.schemaVersion, CURRENT_VERSION);
});

test("unknown providers and models are dropped", () => {
  const { config, issues } = validateConfig({
    provider: "not-a-provider",
    models: { api: "ok-model", nope: "x", gemini: 42 },
  });
  assert.equal(config.provider, undefined);
  assert.deepEqual(config.models, { api: "ok-model" });
  assert.equal(issues.length, 3);
});

test("wrong types are dropped with an issue", () => {
  const { config, issues } = validateConfig({
    slow: "yes",
    autoListen: 1,
    speed: "fast",
    language: 7,
    preferences: "x".repeat(9001),
    pointerMode: "nonsense",
    secret: 123,
  });
  for (const key of [
    "slow",
    "autoListen",
    "speed",
    "language",
    "preferences",
    "pointerMode",
    "secret",
  ])
    assert.equal(config[key], undefined, key);
  assert.equal(issues.length, 7);
});

test("an invalid base URL is dropped, including credentials", () => {
  for (const value of [
    "ftp://example.com",
    "http://remote.example.com/v1",
    "https://user:pass@example.com/v1",
    "https://example.com/v1?x=1",
    5,
  ]) {
    const { config, issues } = validateConfig({ customBaseUrl: value });
    assert.equal(config.customBaseUrl, undefined, String(value));
    assert.equal(issues.length, 1);
  }
});

test("a newer schema version is kept read-only", () => {
  const { config, issues, readOnly } = validateConfig({
    schemaVersion: CURRENT_VERSION + 1,
    provider: "api",
  });
  assert.equal(readOnly, true);
  assert.deepEqual(config, {});
  assert.equal(issues.length, 1);
});

test("an invalid schema version still validates the rest", () => {
  const { config, issues } = validateConfig({
    schemaVersion: "one",
    provider: "api",
  });
  assert.equal(config.provider, "api");
  assert.equal(config.schemaVersion, CURRENT_VERSION);
  assert.equal(issues.length, 1);
});
