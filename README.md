# ProCalc — Professional Calculator Suite

A modern, responsive calculator suite built with **plain HTML, CSS and JavaScript** — no frameworks, no dependencies.

## Live On: https://procalc-web.netlify.app
## Features

**Calculator**
- Standard + Scientific mode (`sin cos tan` and inverses, `log`, `ln`, `√`, `x²`, `xʸ`, `n!`, `π`, `e`, brackets)
- DEG / RAD toggle, memory keys (`MC MR M+ M−`)
- Live result preview while typing
- Calculation history saved in the browser (click to reuse, one-click clear)
- Copy result to clipboard
- Full keyboard support
- Safe custom expression parser — **no `eval()`**

**Unit Converter** — Length, Weight, Area, Volume, Speed, Time, Data, Temperature (with swap)

**Finance Tools** — EMI / loan, GST, discount, compound interest, percentage & % change

**Programmer Mode** — convert between DEC, HEX, OCT and BIN (BigInt, supports large numbers), tap to copy

**UI / UX** — glassmorphism design, gradient background, light & dark theme (remembers your choice), responsive on mobile and desktop, accessible (ARIA labels, focus outlines, reduced-motion support)

## Keyboard shortcuts (Calculator tab)

| Key | Action |
| --- | --- |
| `0-9` `.` | Digits |
| `+ - * x /` | Operators |
| `^ ( ) ! %` | Power, brackets, factorial, percent |
| `p` | π |
| `Enter` / `=` | Calculate |
| `Backspace` | Delete last |
| `Esc` / `Delete` | Clear all |

## Project structure

```
├── index.html   # layout and tabs
├── style.css    # themes and responsive design
├── script.js    # parser, calculator, converter, finance, programmer
├── README.md
├── LICENSE
└── .gitignore
```

## Run locally

Open `index.html` in any modern browser.

## Deploy on GitHub Pages

1. Push the repo to GitHub.
2. **Settings → Pages**, source: `main` branch, `/ (root)`.
3. Live at `https://<your-username>.github.io/<repo-name>/`.

## License

MIT — see [LICENSE](LICENSE).
