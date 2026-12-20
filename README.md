# text-diff

Paste two versions of a text and see exactly which lines changed.
Runs entirely in your browser — nothing is uploaded, no account,
no dependencies.

- Line-by-line diff (longest common subsequence), with line numbers
  for both sides
- Added / removed / unchanged counts
- "Only changed lines" view for long texts
- Compares as you type; swap and clear in one click
- CRLF and trailing newlines don't count as changes

## Use

Open `index.html` in any browser. That's it — it works offline,
straight from the file.

Each side is capped at 2,000 lines so the diff table stays fast
on a phone.

## Tests

The diff logic lives in `diff-core.js`, separate from the page,
and is tested with Node's built-in runner:

```sh
node --test
```

## License

MIT — see `LICENSE`.
