"use strict";

// Pure line-diff logic, shared by the page and the tests.
// Classic LCS dynamic program, then a backtrack that emits
// equal / remove / add rows in order. Inputs are capped by the
// caller so the table stays small enough for a phone browser.

function splitLines(text) {
  if (text === "") return [];
  const lines = String(text).replace(/\r\n?/g, "\n").split("\n");
  // A trailing newline ends the last line, it is not an extra blank one.
  if (lines[lines.length - 1] === "") lines.pop();
  return lines;
}

function diffLines(aText, bText) {
  const a = splitLines(aText);
  const b = splitLines(bText);
  const n = a.length;
  const m = b.length;

  // dp[i][j] = LCS length of a[i:] and b[j:]
  const dp = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i][j] = a[i] === b[j]
        ? dp[i + 1][j + 1] + 1
        : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }

  const rows = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      rows.push({ type: "equal", text: a[i], aLine: i + 1, bLine: j + 1 });
      i++; j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      rows.push({ type: "remove", text: a[i], aLine: i + 1, bLine: null });
      i++;
    } else {
      rows.push({ type: "add", text: b[j], aLine: null, bLine: j + 1 });
      j++;
    }
  }
  while (i < n) {
    rows.push({ type: "remove", text: a[i], aLine: i + 1, bLine: null });
    i++;
  }
  while (j < m) {
    rows.push({ type: "add", text: b[j], aLine: null, bLine: j + 1 });
    j++;
  }
  return rows;
}

function summarise(rows) {
  let added = 0;
  let removed = 0;
  let equal = 0;
  for (const row of rows) {
    if (row.type === "add") added++;
    else if (row.type === "remove") removed++;
    else equal++;
  }
  return { added, removed, equal, identical: added === 0 && removed === 0 };
}

const api = { splitLines, diffLines, summarise };
if (typeof module !== "undefined" && module.exports) module.exports = api;
if (typeof window !== "undefined") window.TextDiff = api;
