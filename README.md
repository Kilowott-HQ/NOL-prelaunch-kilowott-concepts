# NOL prelaunch site (v2)

Image-led, scroll-driven prelaunch page for NOL Nordic Outdoor Living. Static site, served by GitHub Pages from this branch.

## Stack
- Plain HTML, CSS and JS. No build step.
- GSAP 3 + ScrollTrigger and Lenis (vendored in `assets/vendor`).
- Font: Google Sans Flex (Google Fonts).

## Sections
1. Hero: line drawing of the POD draws in, then the photo wipes in as you scroll.
2. Statement with inline pill image and a quick email signup.
3. Film (01): pinned section, 61 frames scrubbed by scroll, three steps.
4. The PODs (02): dark card with three image cards and a details drawer.
5. Customiser (03): POD color, doors and countertop swap between 8 renders; add-ons per POD; "Save my build" fills the launch form.
6. North: image grows from a card to full screen, then the story.
7. Compare (04), Delivery (05), Launch list (06), FAQ (07), footer.

## Assets
- `assets/media`: web images and film frames, built from `gen/`.
- `gen/`: Higgsfield masters (`f.png`, `a1.png`, `d2.png`, `pod-colour-*.jpg`, `v1a-2k.mp4`) and `ledger.csv` with credits used.
- Premium and Exclusive cards use a line drawing with "Photo coming soon" until real photos arrive. Swap `card-lines.webp` in `index.html` and the `PODS` data in `assets/js/main.js`.

## Forms
Front end only. Both forms validate and show a thank-you message. Connect them to the CRM or email tool before launch.

## Local preview
```
python3 -m http.server 8000
```
