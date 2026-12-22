const fs = require("node:fs/promises");
const path = require("node:path");

const filePath = path.join(__dirname, "..", "data", "items.json");

async function readItems() {
  const data = await fs.readFile(filePath, "utf-8");

  return JSON.parse(data);
}


async function writeItems(items) {
  const data = JSON.stringify(items, null, 2);

  await fs.writeFile(filePath, data, "utf-8");
}


async function addItem(item) {
  const items = await readItems();

  items.push(item);

  await writeItems(items);

  return item;
}

module.exports = {
  readItems,
  writeItems,
  addItem,
};

