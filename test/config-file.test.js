const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { writeFileAtomic } = require("../app/config-file");

const dir = () => fs.mkdtempSync(path.join(os.tmpdir(), "opensky-config-"));

test("writes a private file", () => {
  const file = path.join(dir(), "preferences.json");
  writeFileAtomic(file, "first");
  assert.equal(fs.readFileSync(file, "utf8"), "first");
  assert.equal(fs.statSync(file).mode & 0o777, 0o600);
});

test("replaces existing content", () => {
  const file = path.join(dir(), "preferences.json");
  fs.writeFileSync(file, "old");
  writeFileAtomic(file, "new");
  assert.equal(fs.readFileSync(file, "utf8"), "new");
});

test("a failed write keeps the previous file and leaves no temporary", () => {
  const folder = dir();
  const file = path.join(folder, "preferences.json");
  fs.writeFileSync(file, "old");
  assert.throws(() => writeFileAtomic(file, Symbol("bad")));
  assert.equal(fs.readFileSync(file, "utf8"), "old");
  assert.deepEqual(
    fs.readdirSync(folder).filter((name) => name.endsWith(".tmp")),
    [],
  );
});
