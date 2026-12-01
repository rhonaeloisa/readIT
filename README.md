# ReadIT

ReadIT is a browser-based digital library for organizing and reading literary EPUBs. It includes catalog filtering, reading shelves, upload/open support, EPUB navigation, themes, font controls, and saved reading progress.

## Project structure

```text
ReadIT/
├── index.html
├── README.md
├── assets/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   ├── books.js
│   │   └── app.js
│   └── images/
└── epubs/
    └── *.epub
```

The catalog in `assets/js/books.js` expects the built-in books at these paths:

```text
epubs/the-odyssey.epub
epubs/the-iliad.epub
epubs/oedipus-rex.epub
epubs/sir-gawain-and-the-green-knight.epub
epubs/gullivers-travels.epub
epubs/the-color-purple.epub
epubs/the-road-not-taken.epub
epubs/the-old-man-and-the-sea.epub
```

Add the corresponding EPUB files to `epubs/` to enable the built-in reader buttons. Users can also open an EPUB directly from their computer with the upload control.

## Run locally

Because browsers block `fetch()` for local files, serve the project over HTTP from the repository root:

```bash
python3 -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000) in a browser.

## Deployment

The root `index.html` remains the entry point for GitHub Pages, Vercel, and other static hosts. No build step is required.
