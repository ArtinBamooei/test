# Git × GitHub Presentation

A 30-slide, Persian, 16:9 presentation about Git and GitHub, published with GitHub Pages.

## Project structure

- `index.html` — slide content and semantic markup. Each slide is one `section.slide` with a descriptive `data-title`.
- `assets/css/presentation.css` — design tokens, slide layouts, responsive rules, and the dedicated print/PDF layout.
- `assets/js/presentation.js` — slide navigation, keyboard controls, PDF print handoff, and PowerPoint generation.
- `vendor/` — locally hosted export libraries and their licenses.

## Editing slides

1. Edit the relevant `section.slide` in `index.html`.
2. Keep the existing `data-title` and slide number conventions.
3. Put visual styling in `assets/css/presentation.css`; do not add new inline style blocks.
4. Put interaction and export behavior in `assets/js/presentation.js`; do not add inline scripts.
5. Keep the slide canvas at 16:9. Use the existing design tokens before introducing new colors.

## Export behavior

### PDF

The PDF button opens the browser's native print dialog. Choose **Save as PDF**. This path uses the print stylesheet and keeps text selectable/searchable, SVG diagrams vector-based, and source links clickable where supported by the browser.

The print canvas is exactly **16 × 9 inches** with zero page margins. In the print dialog, keep scale at 100% and disable browser headers/footers.

### PowerPoint

The PowerPoint button generates a 30-slide, 16:9 deck. Each slide is captured at 3072 × 1728 pixels and embedded as a full-slide image. This preserves the browser rendering closely, but slide text and shapes are not individually editable in PowerPoint.

## Export verification checklist

- Confirm the slide counter reads 01 / 30 through 30 / 30.
- Use the keyboard arrows, Home, and End to navigate.
- Print to PDF and confirm exactly 30 landscape pages, each with a 16:9 ratio.
- Confirm PDF text can be selected and searched.
- Confirm source links on the references slide remain clickable.
- Generate PPTX and confirm it opens with 30 slides in 16:9 format.
- Inspect slides 9, 14, 21, and 30 at presentation size.
- Check browser console for failed asset requests or JavaScript errors.

## Local preview

Serve the repository root with any static HTTP server. Do not open the HTML through a `file://` URL because relative vendor and asset paths should be tested over HTTP.
