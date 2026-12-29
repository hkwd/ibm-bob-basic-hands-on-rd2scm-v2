"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const appSource = fs.readFileSync(path.join(__dirname, "..", "faq-site", "app.js"), "utf8");
const LABEL = "ダークテーマ";

// app.js が使う DOM API だけを持つ最小スタブ
function createElement() {
  const attrs = {};
  const handlers = {};
  return {
    dataset: {},
    children: [],
    textContent: "",
    hidden: false,
    setAttribute(name, value) { attrs[name] = String(value); },
    getAttribute(name) { return name in attrs ? attrs[name] : null; },
    addEventListener(type, handler) { handlers[type] = handler; },
    appendChild(child) { this.children.push(child); return child; },
    click() { handlers.click(); },
  };
}

// app.js を新しいスタブ環境で実行し、切替ボタンと <html> を返す
function loadApp() {
  const elements = {};
  ["search-input", "category-filter", "result-count", "faq-list", "empty-message", "theme-toggle"]
    .forEach((id) => { elements[id] = createElement(); });

  const themeToggle = elements["theme-toggle"];
  themeToggle.textContent = LABEL;
  themeToggle.setAttribute("aria-pressed", "false");

  const root = createElement();
  const document = {
    documentElement: root,
    getElementById: (id) => elements[id],
    createElement,
    createTextNode: (text) => ({ textContent: text }),
  };

  vm.runInNewContext(appSource, { window: { FAQ_DATA: [] }, document });
  return { themeToggle, root };
}

test("初期状態: aria-pressed が false で、ラベルは「ダークテーマ」", () => {
  const { themeToggle } = loadApp();

  assert.equal(themeToggle.getAttribute("aria-pressed"), "false");
  assert.equal(themeToggle.textContent, LABEL);
});

test("1回クリック後: data-theme が dark、aria-pressed が true、ラベルは変わらない", () => {
  const { themeToggle, root } = loadApp();

  themeToggle.click();

  assert.equal(root.getAttribute("data-theme"), "dark");
  assert.equal(themeToggle.getAttribute("aria-pressed"), "true");
  assert.equal(themeToggle.textContent, LABEL);
});

test("2回クリック後: data-theme が light、aria-pressed が false、ラベルは変わらない", () => {
  const { themeToggle, root } = loadApp();

  themeToggle.click();
  themeToggle.click();

  assert.equal(root.getAttribute("data-theme"), "light");
  assert.equal(themeToggle.getAttribute("aria-pressed"), "false");
  assert.equal(themeToggle.textContent, LABEL);
});
