# NOL prelaunch site (v3)

Scroll-driven prelaunch page for NOL Nordic Outdoor Living, styled to match the NOL store (off-white page, soft grey cards, sage band, deep green accents). Static site, served by GitHub Pages from this branch.

## Stack
- Plain HTML, CSS and JS. No build step.
- Lenis for smooth scrolling (vendored in `assets/vendor`). All scroll animation is plain JS and CSS.
- Font: Google Sans Flex (Google Fonts) only.

## Sections
1. Hero: full-height photo card, headline and email signup.
2. The POD (01): sage band. The POD wordmark sinks, an SVG line drawing draws itself (CSS stroke-dashoffset), the photo replaces it, grows to full screen, and the camera visits the roof, sink, BBQ and fridge with callouts.
3. Statement: words light up as you scroll, with inline images.
4. Film (02): full-screen, 61 frames scrubbed by scroll, three steps.
5. Three PODs (03): photo cards with a details drawer.
6. Customiser (04): full-screen. POD, doors and countertop colors swap between 8 renders; add-ons per POD; "Save my build" fills the launch form.
7. Story (05), Compare (06), Delivery (07), Launch list (08), FAQ (09), footer.

## Assets
- `assets/media`: web images and film frames. `range-*.webp` and `pod-hq.webp` come from the NOL store site; the rest are built from `gen/`.
- `gen/`: Higgsfield masters and `ledger.csv` with credits used.

## Forms
Front end only. Both forms validate and show a thank-you message. Connect them to the CRM or email tool before launch.

## Local preview
```
python3 -m http.server 8000
```
