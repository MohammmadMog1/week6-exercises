const fs = require("node:fs/promises");
const path = require("node:path");

const DATA_FILE = path.join(__dirname, "../data/notes.json");

async function readNotes() {
  const data = await fs.readFile(DATA_FILE, "utf-8");

  return JSON.parse(data);
}

async function writeNotes(notes) {
  const data = JSON.stringify(notes, null, 2);

  await fs.writeFile(DATA_FILE, data);
}

module.exports = {
  readNotes,
  writeNotes,
};