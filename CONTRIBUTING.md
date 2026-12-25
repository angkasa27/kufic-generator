# Contributing

Thank you for helping. You don't need to write code: a clear report is useful too.

## Report a problem

[Open an issue](https://github.com/angkasa27/kufic-generator/issues) and include:

- the exact text you typed, and whether it was Latin or Arabic
- the pronunciation you chose (Indonesian or English)
- what you saw and what you expected, with a screenshot if you can

For a wrong spelling, please write the correct Arabic. For a letter that is hard to read, say which letter and where it is in the word.

## Change the code

1. Fork the repository, then run `pnpm install` and `pnpm dev`.
2. Make your change. Spelling rules are in `src/lib/latin.js`, and letter shapes are in `src/lib/kufic.js`.
3. Add or update a test in `tests` if you changed anything in `src/lib`.
4. Run `pnpm test` and `pnpm build`. Both must pass.
5. Open a pull request that says what changed and why. Add a screenshot if it changes how something looks.

Please keep each pull request to one change, and use pnpm rather than npm or yarn.
