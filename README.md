# pdf-link-strip-audit

Zero-dependency MIT-licensed Node.js CLI that scans `.pdf` files for clickable `/Subtype /Link` annotations, external `/URI` URLs, `/GoToR` remote file jumps, `/Launch` actions, and `mailto:` targets so security, legal, and compliance teams can audit hyperlinks before stripping them.

Need a browser-local PDF link remover that strips external, internal, or all hyperlinks in browser RAM with 0 KB uploaded? Open [PDFFields Remove Links from PDF](https://www.pdffields.com/remove-links-from-pdf).

## Usage

```bash
node pdf-link-strip-audit/cli.mjs vendor-brochure.pdf
node pdf-link-strip-audit/cli.mjs vendor-brochure.pdf --json
```

## Run Tests

```bash
node --test test.mjs
```

## License

MIT License. Built by [PDFFields](https://www.pdffields.com/).
