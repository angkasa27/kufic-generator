![Kufic Calligraphy Generator](public/og.png)

# Kufic Calligraphy Generator

Turn a name into square Kufic, the blocky style of Arabic calligraphy. Type in Latin or Arabic letters, choose a layout, edit it by hand, and save it as SVG or PNG.

**[Try it at kufic.asaa.dev](https://kufic.asaa.dev)**

![Choosing a layout](docs/choose.png)

## What it does

- **Latin to Arabic.** It suggests Arabic spellings for a name, based on Indonesian or English pronunciation. You can pick another spelling for each word.
- **Arabic to Arabic.** You can also type or paste Arabic text directly.
- **Many layouts.** One line, several lines, tall, stepped, four-way and more. Scroll down to get more.
- **Editing by hand.** Drag lines, move letters, draw, erase and add a hamza, with undo and redo.
- **Your own look.** Set the thickness, the number of lines, the width and the colours.
- **Private.** Your text and drawings stay in your browser. The page only loads its font from Google Fonts.

![Drawing by hand](docs/draw.png)

The spellings are suggestions, and some names have more than one. Before you print, engrave or tattoo a piece, ask someone who reads Arabic to check it.

## Run it

You need [Node.js](https://nodejs.org) 22.23.4 or newer and [pnpm](https://pnpm.io).

```sh
git clone https://github.com/angkasa27/kufic-generator.git
cd kufic-generator
pnpm install
pnpm dev
```

Then open http://localhost:4321.

| Command | What it does |
|---|---|
| `pnpm dev` | Starts the app and reloads it when you change a file |
| `pnpm test` | Runs the unit tests |
| `pnpm build` | Makes the website in `dist/` |
| `pnpm preview` | Shows the built website |

`dist/` is a static website, so any static host can serve it. If you host your own copy, change `site` in `astro.config.mjs` to your address, so the share image shows in chat apps.

## Keyboard shortcuts

| Key | Action |
|---|---|
| `1` / `2` | Choose a layout / Draw by hand |
| `L` `M` `D` `E` `H` | Drag lines, Move letters, Draw, Erase, Hamza |
| `Ctrl`+`Z` or `⌘`+`Z` | Undo |
| `Ctrl`+`Shift`+`Z` or `⌘`+`Shift`+`Z` | Redo |

## How the code is organised

It uses [Astro](https://astro.build) and plain JavaScript, and [Vitest](https://vitest.dev) for the tests.

- `src/lib` has the lettering engine (`kufic.js`), the spelling rules (`latin.js`), undo history and saving. It has no page code, and `tests` covers it.
- `src/scripts` connects the engine to the page: the wall of layouts, the drawing sheet and the controls.
- `src/components` has the markup, and `src/styles/app.css` has the design.

## Contributing

Bug reports, better spellings and letter shapes are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE)
