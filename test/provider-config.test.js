const test = require("node:test");
const assert = require("node:assert/strict");
const { readKey, modelSettings, defaults } = require("../app/providers");

test("a failing decrypt returns no key instead of throwing", () => {
  const storage = {
    decryptString() {
      throw Error("keyring locked");
    },
  };
  assert.equal(readKey("api", { secret: "YWJj" }, storage), "");
});

test("a saved key is decrypted", () => {
  const storage = { decryptString: () => "sk-test" };
  assert.equal(readKey("api", { secret: "YWJj" }, storage), "sk-test");
});

test("an environment key wins over the saved one", () => {
  const storage = { decryptString: () => "sk-saved" };
  assert.equal(
    readKey("api", { secret: "YWJj" }, storage, { OPENAI_API_KEY: "sk-env" }),
    "sk-env",
  );
});

test("an invalid OPENSKY_MODEL is ignored", () => {
  assert.equal(
    modelSettings({}, { OPENSKY_MODEL: "bad model with spaces" }).api,
    defaults.api,
  );
  assert.equal(
    modelSettings({}, { OPENSKY_MODEL: "gpt-custom-1" }).api,
    "gpt-custom-1",
  );
});
