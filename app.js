"use strict";

const MAX_LINES = 2000; // keeps the LCS table phone-friendly

const aEl = document.getElementById("a");
const bEl = document.getElementById("b");
const resultEl = document.getElementById("result");
const summaryEl = document.getElementById("summary");
const onlyChangedEl = document.getElementById("only-changed");

let lastRows = null;

function render() {
  resultEl.textContent = "";
  if (!lastRows) return;

  const rows = onlyChangedEl.checked
    ? lastRows.filter((r) => r.type !== "equal")
    : lastRows;

  if (rows.length === 0) {
    const p = document.createElement("p");
    p.className = "empty";
    p.textContent = onlyChangedEl.checked
      ? "No changed lines to show."
      : "Nothing to compare yet.";
    resultEl.appendChild(p);
    return;
  }

  const table = document.createElement("table");
  const body = document.createElement("tbody");
  for (const row of rows) {
    const tr = document.createElement("tr");
    tr.className = row.type;

    const sign = document.createElement("td");
    sign.className = "sign";
    sign.textContent = row.type === "add" ? "+" : row.type === "remove" ? "−" : " ";

    const nums = document.createElement("td");
    nums.className = "nums";
    nums.textContent =
      (row.aLine === null ? "" : row.aLine) + " / " +
      (row.bLine === null ? "" : row.bLine);

    const text = document.createElement("td");
    text.className = "text";
    text.textContent = row.text === "" ? " " : row.text;

    tr.append(sign, nums, text);
    body.appendChild(tr);
  }
  table.appendChild(body);
  resultEl.appendChild(table);
}

function compare() {
  const aLines = window.TextDiff.splitLines(aEl.value).length;
  const bLines = window.TextDiff.splitLines(bEl.value).length;
  if (aLines > MAX_LINES || bLines > MAX_LINES) {
    lastRows = null;
    summaryEl.textContent =
      "Too big for this page — keep each side under " + MAX_LINES + " lines.";
    render();
    return;
  }

  lastRows = window.TextDiff.diffLines(aEl.value, bEl.value);
  const s = window.TextDiff.summarise(lastRows);
  summaryEl.textContent = s.identical
    ? "Identical — no lines changed."
    : s.added + " added, " + s.removed + " removed, " + s.equal + " unchanged.";
  render();
}

document.getElementById("compare").addEventListener("click", compare);
onlyChangedEl.addEventListener("change", render);
document.getElementById("swap").addEventListener("click", () => {
  const tmp = aEl.value;
  aEl.value = bEl.value;
  bEl.value = tmp;
  if (lastRows) compare();
});
document.getElementById("clear").addEventListener("click", () => {
  aEl.value = "";
  bEl.value = "";
  lastRows = null;
  summaryEl.textContent = "";
  render();
  aEl.focus();
});

// Compare as you type, lightly debounced.
let timer = null;
for (const el of [aEl, bEl]) {
  el.addEventListener("input", () => {
    clearTimeout(timer);
    timer = setTimeout(compare, 300);
  });
}
