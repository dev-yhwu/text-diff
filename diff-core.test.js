"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
// Works from test/ locally and from the repo root (web upload flattens folders).
let core;
try { core = require("../diff-core.js"); } catch { core = require("./diff-core.js"); }
const { splitLines, diffLines, summarise } = core;

const types = (rows) => rows.map((r) => r.type[0]).join(""); // e/r/a

test("identical texts are all equal", () => {
  const rows = diffLines("one\ntwo\nthree", "one\ntwo\nthree");
  assert.equal(types(rows), "eee");
  assert.equal(summarise(rows).identical, true);
});

test("a changed line is one remove and one add", () => {
  const rows = diffLines("one\ntwo\nthree", "one\nTWO\nthree");
  assert.equal(types(rows), "erae");
  assert.deepEqual(summarise(rows), { added: 1, removed: 1, equal: 2, identical: false });
});

test("insertions and deletions land in the right place", () => {
  assert.equal(types(diffLines("a\nc", "a\nb\nc")), "eae");
  assert.equal(types(diffLines("a\nb\nc", "a\nc")), "ere");
  assert.equal(types(diffLines("a\nb", "x\na\nb\ny")), "aee a".replace(" ", ""));
});

test("empty sides", () => {
  assert.deepEqual(diffLines("", ""), []);
  assert.equal(types(diffLines("", "new\nlines")), "aa");
  assert.equal(types(diffLines("gone", "")), "r");
});

test("line numbers track both sides", () => {
  const rows = diffLines("a\nb\nc", "a\nx\nc\nd");
  const added = rows.filter((r) => r.type === "add");
  assert.deepEqual(added.map((r) => [r.text, r.bLine]), [["x", 2], ["d", 4]]);
  const removed = rows.filter((r) => r.type === "remove");
  assert.deepEqual(removed.map((r) => [r.text, r.aLine]), [["b", 2]]);
});

test("crlf and trailing newline do not fake a change", () => {
  assert.equal(summarise(diffLines("a\r\nb\r\n", "a\nb")).identical, true);
  assert.deepEqual(splitLines("a\n\n"), ["a", ""]);
  assert.deepEqual(splitLines(""), []);
});

test("reordering keeps the longest common run", () => {
  const rows = diffLines("1\n2\n3\n4", "2\n3\n4\n1");
  const s = summarise(rows);
  assert.equal(s.equal, 3);
  assert.equal(s.added, 1);
  assert.equal(s.removed, 1);
});

test("applying the diff rebuilds the changed text", () => {
  const a = "alpha\nbeta\ngamma\ndelta\nepsilon";
  const b = "alpha\ngamma\nBETA\ndelta\nzeta\nepsilon";
  const rebuilt = diffLines(a, b)
    .filter((r) => r.type !== "remove")
    .map((r) => r.text)
    .join("\n");
  assert.equal(rebuilt, b);
});
