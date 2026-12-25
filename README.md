# Kufic

A square Kufic generator: type a name in Latin or Arabic letters, choose a layout, then draw on it by hand.

```
pnpm install
pnpm dev        start the app at http://localhost:4321
pnpm test       run the unit tests
pnpm build      make the website in dist/
```

- `src/lib` has the engine, spelling, undo history and saving. It has no page code, and `tests` covers it.
- `src/scripts` connects that to the page: the wall of layouts, the drawing sheet, the controls.
- `src/components` has the markup, `src/styles/app.css` the design.
