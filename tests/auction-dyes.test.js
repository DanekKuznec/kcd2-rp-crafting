const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const app = fs.readFileSync("app.js", "utf8");
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync("data.js", "utf8"), ctx);
const DATA = ctx.window.FORGE_DATA;
const RAWK = DATA.raw.map(([key]) => key);
const NAME = Object.fromEntries(DATA.raw.map(([key, name]) => [key, name]));
const code = app.slice(app.indexOf("const API_URL ="), app.indexOf("// 4. Заготовки:"));
const prices = app.slice(app.indexOf("function uc("), app.indexOf("function depth("));

test("обе кнопки аукциона обновляют цены красителей и себестоимость", async () => {
  const values = { weld: [4, 8], woad: [3, 8], madder: [3, 9] };
  const raw = JSON.stringify({ auction: { items: Object.entries(values).map(([name, [low, avg]]) =>
    ({ item: "good:" + name, low, avg })) } });
  const btns = ["0", "1"].map(col => ({
    dataset: { col }, addEventListener(_type, click) { this.click = click; }
  }));
  const els = { mkcol: {}, mknote: {}, mkfnote: {} };
  const P = Object.fromEntries(DATA.raw.map(([key, , price]) => [key, price]));
  const document = {
    getElementById: id => els[id],
    querySelectorAll: selector => selector === ".mkfetch" ? btns : []
  };
  const { cost } = vm.runInNewContext(
    "let UC = {};\n" + prices + code + "\n({ cost })",
    { DATA, RAWK, NAME, P, MAT: DATA.mat, MATMK: {}, document,
      AbortController, setTimeout, clearTimeout, fetch: async () => ({ ok: true, text: async () => raw }),
      save() {}, renderAll() {}, fmt: String }
  );
  const robe = DATA.items.find(item => item.n === "Ряса священника");
  const original = cost(robe);
  for (const [col, btn] of btns.entries()) {
    await btn.click({ currentTarget: btn });
    for (const [name, pair] of Object.entries(values)) assert.equal(P["dye_" + name], pair[col]);
    assert.ok(els.mknote.textContent.includes("Обновлено:"));
    assert.ok(Math.abs(cost(robe) - original - robe.r.dye_woad * values.woad[col]) < 1e-8);
  }
});
