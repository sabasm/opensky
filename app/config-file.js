// Replace a file in one step so a crash or full disk cannot truncate it.
const fs = require("node:fs");

function writeFileAtomic(file, data, options = { mode: 0o600 }) {
  const temporary = `${file}.${process.pid}.tmp`;
  try {
    fs.writeFileSync(temporary, data, options);
    fs.renameSync(temporary, file);
  } catch (error) {
    try {
      fs.unlinkSync(temporary);
    } catch {}
    throw error;
  }
}

module.exports = { writeFileAtomic };
