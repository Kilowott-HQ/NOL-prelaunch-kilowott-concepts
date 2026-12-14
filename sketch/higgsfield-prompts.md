# NOL prelaunch: Higgsfield prompts

Budget: 120 credits. Run the steps in order, because each step uses the image from the one before as its reference. That keeps the POD identical across the whole site.

General settings for every image
- Use an image model that accepts a reference image (image edit / image-to-image). Upload the file named under "Reference".
- Resolution: the highest available (2K or 4K). Output PNG if offered.
- Generate 1 image per run, not 4. Only re-run if it fails the check.
- Paste the "Avoid" line into the negative prompt field if the model has one; otherwise add it to the end of the prompt.

Avoid (all images): text, logos, watermark, people, extra appliances, changed proportions, warped handles, curved lines, extra cabinets, cartoon, illustration, CGI look, oversaturated, lens flare, heavy vignette.

---

## Step 1. Master POD photo (F)
Used for: cinematic break (section 6) and as the reference for all later steps.
Reference: pod-hq.jpg
Aspect: 3:2
Est. runs: 1 to 2

Prompt:
Upscale and refine this exact photograph. Keep the outdoor kitchen unit identical: same proportions, same matte anthracite grey frame, same lifted flat roof panel on two black gas struts, same white flat-panel cabinet doors with thin black bar handles, same stainless steel built-in grill with four knobs, same glass-door drinks fridge on the right, same dark countertop, black tap and sink on the left. Same front-on camera, same dusk light over the sea and mountains. Make it look like a high-end architectural product photograph shot on a full-frame camera at 50mm: crisp edges, true straight lines, clean reflections on the steel, realistic soft shadows on the stone terrace, fine material texture on the matte powder-coated metal. Warm interior glow from the fridge, calm pastel dusk sky. Clean and uncluttered.

Check before moving on: straight vertical lines, 4 grill knobs, 2 cabinet doors on the left, 2 drawers under the grill, fridge on the right, handles not melted.

---

## Step 2. Hero studio shot (A1)
Used for: hero (section 1). It also becomes the base image for the customiser.
Reference: Step 1 result
Aspect: 16:9
Est. runs: 1 to 2

Prompt:
The exact same outdoor kitchen unit from the reference, same front-on straight camera, same proportions and every detail unchanged, roof panel lifted on its struts. Remove the terrace, house, trees, sea and sky. Place the unit on a seamless studio background that is pale sky blue at the top fading to pure white at the bottom, like a clean product launch photo. Soft, even daylight from above and slightly front, gentle natural contact shadow under the unit, no harsh shadows. The unit sits centred in the lower half of the frame, with generous empty space above it. Countertop kept tidy: tap, small herb pot, grill closed, fridge lit softly. Premium, minimal, Scandinavian.

Check: background has no objects, unit is perfectly centred and front-on, nothing cropped at the sides.

---

## Step 3. Customiser colour set (E)
Used for: customiser (section 5). 8 images in total, all from the Step 2 result, so they line up exactly when they swap.
Reference: Step 2 result (every time)
Aspect: 16:9 (same as Step 2)
Est. runs: 7 (the Step 2 image is already one combination: Grey POD, White doors, Grey countertop)

Base prompt (paste, then add the line for each combination):
Edit only the colours of this exact image. Do not move, resize, redraw or reframe anything. Keep the camera, background, lighting, shadows, appliances, handles and every proportion identical. Matte powder-coated finish on all painted parts.

Add one of these lines per run:
1. Frame anthracite grey, cabinet doors anthracite grey, countertop anthracite grey.
2. Frame anthracite grey, cabinet doors white, countertop white.
3. Frame anthracite grey, cabinet doors anthracite grey, countertop white.
4. Frame white, cabinet doors white, countertop white.
5. Frame white, cabinet doors white, countertop anthracite grey.
6. Frame white, cabinet doors anthracite grey, countertop anthracite grey.
7. Frame white, cabinet doors anthracite grey, countertop white.

("Frame" means the outer body, side panels, back panel and roof panel. Anthracite grey is RAL 7016. White is a soft warm white, not blue white.)

Check: lay each result over the Step 2 image. If anything shifted, don't re-run. Tell me, and I will do the recolour myself from Step 2 for free.

---

## Step 4. The three POD cards (D1, D2, D3)
Used for: the range section (section 4). Portrait cards.
Reference: Step 1 result
Aspect: 4:5
Est. runs: 3

Important: Premium and Exclusive differ from the reference unit. Without a photo of each, the AI will invent details. If the client has any image of them, upload it as a second reference.

D2 Signature prompt:
The exact outdoor kitchen unit from the reference, unchanged, at dusk on the same stone terrace by the sea. Camera slightly closer and turned a few degrees to the left so the right side panel is just visible. Warm white LED strip glowing under the lifted roof panel, lighting the countertop. Vertical framing with the unit filling the lower two thirds, dusk sky above. Architectural product photograph, crisp and premium.

D1 Premium prompt:
A more compact version of the reference outdoor kitchen unit: same materials, same anthracite grey frame, white doors, stainless grill and fridge, but a lower, short-height enclosure with a manual roof panel, 2 cabinet doors, sink, grill and fridge. No LED lights. Same terrace at blue hour, same camera height, vertical framing, unit filling the lower two thirds. Architectural product photograph, crisp and premium.

D3 Exclusive prompt:
A longer version of the reference outdoor kitchen unit, about one quarter wider: same materials and design language, 4 cabinet doors, sink, stainless grill, glass-door fridge, two small black speakers mounted under the lifted roof panel, warm LED strip glowing under the roof. Same terrace at dusk by the sea, vertical framing, unit filling the lower two thirds. Architectural product photograph, crisp and premium.

---

## Step 5. Scroll film (V1)
Used for: pinned film (section 2). It is played by the scroll, so it must be smooth with no cuts.
Model: an image-to-video model that accepts a start frame (and an end frame, if available)
Length: 5 seconds. Aspect: 16:9. Audio: off.
Est. runs: 2

Option A (safe, recommended unless the client confirms what the closed POD looks like)
Start frame: Step 1 result
Prompt:
Locked-off tripod shot that slowly and smoothly pushes in towards the outdoor kitchen. The dusk deepens gently from pastel to blue hour. A warm white LED strip under the roof fades on and softly lights the countertop. The fridge interior glows brighter. A thin wisp of heat rises from the grill. The sea shimmers slightly in the background. The kitchen itself does not move or change shape. Calm, premium, cinematic, realistic, no cuts, no camera shake, no people.

Option B (roof opening, only if we have a photo of the POD with the roof closed)
Start frame: closed-roof version. End frame: Step 1 result
Prompt:
The flat roof panel of the outdoor kitchen lifts slowly and smoothly upward on its two gas struts until it is fully open, then a warm LED strip under it fades on. Camera locked off on a tripod, a very slow push in. Dusk light. The rest of the unit stays perfectly still. Realistic, premium, no cuts.

Check: no warping of the handles or grill, and the motion is even with no jumps. I convert it to frames for the scroll, so 5 clean seconds is all we need.

---

## Things I make myself (0 credits)
- A2 line drawing for the hero reveal, traced from the Step 2 image so it lines up exactly.
- C pill image in the statement line: crop of life-1.jpg, which we already have.
- G1 to G3 delivery images: crops of the images above.

## Credit plan

| Step | Runs |
|---|---|
| 1 Master photo | 1 to 2 |
| 2 Hero studio | 1 to 2 |
| 3 Colour set | 7 |
| 4 Three cards | 3 |
| 5 Film | 2 |

Before you run anything, check the credit cost per image and per 5s video for the models you choose in Higgsfield. If 2 video runs plus about 15 image runs come to more than 120, cut Step 3 first: I can make the colour set myself from the Step 2 image.

Send me the files as you finish each step, named f.png, a1.png, e1.png to e7.png, d1.png to d3.png, v1.mp4. I'll check each before you spend credits on the next.
