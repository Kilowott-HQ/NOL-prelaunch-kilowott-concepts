# NOL prelaunch site (v3)

Scroll-driven prelaunch page for NOL Nordic Outdoor Living, styled to match the NOL store (off-white page, soft grey cards, sage band, deep green accents). Static site, served by GitHub Pages from this branch.

## Stack
- Plain HTML, CSS and JS. No build step.
- Lenis for smooth scrolling (vendored in `assets/vendor`). All scroll animation is plain JS and CSS.
- Font: Google Sans Flex (Google Fonts) only.

## Sections
1. Hero: lakeside photo card, headline and email signup.
2. Intro: a large statement whose words light up as you scroll, with image and video pills that open inline, and four key numbers.
3. The POD (01): sage band. A new technical line drawing (traced from the 4K POD photo) draws itself, the photo fades in out of soft focus as the lines dissolve, grows to full screen and pulls back to a wide 21:9 scene (pod-wide-*.webp: the original 4K kitchen composited into an outpainted terrace), then a guided tour visits the roof, sink, BBQ and fridge. The tour list is clickable.
4. Film (hidden for now, commented out in index.html): full-screen, 61 frames scrubbed by scroll. Headlines swap with a clean word-mask animation: the old line fades up and out before the new one rises.
5. Three PODs (03): photo cards with a details drawer.
6. Customiser (04): warm studio stage. Premium, Signature and Exclusive each have all 8 combinations of POD, door and countertop color (24 renders in `assets/media/build`). The POD stays pinned on the left while colors and a 2-column grid of square add-on photos scroll on the right (on phones the POD pins to the top); pointing at or choosing one marks its exact spot on that POD model (positions per model in SPOT in main.js). "Save my build" fills the launch form.
7. Story (05), Compare (06), Delivery (07), Launch list (08), FAQ (09), footer.

## Assets
- `assets/media`: web images, film frames, `build/` customiser renders, `addons/` add-on photos, `pod-4k-*.webp` for the POD section.
- `gen/`: Higgsfield masters, `variants.sh` (color versions), `build_imgs.py` (aligns, cleans the backdrop and scales the renders to true proportions) and `ledger.csv` with credits used.

## Forms
Front end only. Both forms validate and show a thank-you message. Connect them to the CRM or email tool before launch.

## Local preview
```
python3 -m http.server 8000
```
