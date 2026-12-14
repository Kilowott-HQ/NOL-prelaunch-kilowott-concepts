# NOL prelaunch: immersive concept

A scroll-driven prelaunch page for NOL Nordic Outdoor Living. The content follows the current prelaunch page. The experience is built around a real-time 3D model of the POD.

## How it works

- **One long scroll film.** The top of the page is a pinned 3D scene: a terrace above the sea at dusk. Scrolling drives one timeline:
  1. Hero (Cook. Gather. Escape.)
  2. The roof lifts and the LEDs come on
  3. A camera move along the counter, with labels on the sink, BBQ, storage and fridge
  4. The roof closes
  5. The four facts
  6. Premium and Exclusive rise through the terrace beside Signature
  7. A spec card for each POD (Signature shows the RGB lighting)
  8. A live color picker that recolors the 3D POD
- **After the film**, the rest is a normal page: comparison table, add-ons, delivery, story, launch list form, FAQ and footer.

## Files

```
index.html                  All content
assets/css/site.css         Styles (tokens at the top)
assets/js/main.js           Scroll choreography: camera shots (SH), the master timeline, navigation, form
assets/js/scene/world.js    Scene: sky, sea, terrace, lights, bloom, camera, rendering
assets/js/scene/pod.js      The POD modelled in code. SPECS holds the three PODs' sizes, cabinets and options
assets/js/scene/textures.js Procedural textures
assets/vendor/              three.js r160, GSAP 3.12 + ScrollTrigger, Lenis (smooth scroll)
assets/img/                 Logos (from the brand zip), favicon, two photos from the main prototype
```

## Common changes

- **Copy:** edit `index.html`. The film's sentences are the `.beat` elements inside `#world`.
- **Timing of the film:** the numbers in `main.js` after `// 1.` to `// 8.` are positions on the timeline. Scroll length is set by `setWorldH()`.
- **Camera framing:** edit the shots in `SH` in `main.js`.
- **POD sizes and layout:** edit `SPECS` in `pod.js`. Premium's height isn't published, so it is drawn at about 200 cm.
- **Colors:** `SHADES` in `pod.js`.

## Before going live

- The launch form is front end only. Connect it to the email platform (HubSpot, Klaviyo or similar).
- Remove `<meta name="robots" content="noindex, nofollow">`.

## Run locally

Any static server, for example `python3 -m http.server`, then open http://localhost:8000. Opening the file directly won't work, because ES modules need a server.

Without WebGL, the page shows a still image behind the text. With reduced motion turned on, smooth scrolling and camera drift are off.
