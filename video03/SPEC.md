# SPEC — What If You Woke Up 20,000 Years Ago?

GOAL:    Viewer survives the Ice Age beside Max, laughs at "Shiny Hands", gasps at the necklace loop, and clicks the next video.
OUTPUT:  HyperFrames, 1920 x 1080, 30 fps
TIME:    ~540 s (≈ 9:00) x 30 = ~16,200 frames. The voice is the clock. Scene timing is estimated at 150 wpm until the
         creator's recording arrives; then it is retimed to a transcript of that recording.
LOOK:    Flat 2D cartoon. Medium = cut-paper vector: flat fills, no gradients on characters, one 7 px ink outline (#1d1b22)
         on every character and prop, background layers with 4 px outline at 60% opacity for depth.
         Palettes per world:
           present night (tent):  sky #1f2a48, dunes #e9e4d8 / #cfc8b8, stars #fff6d6
           Ice Age day:           sky #bfe3f2, snow #f4f8fb, pines #2f5d50 / #3f7a66, lake #5fa8c7, rock #8a8f99
           Ice Age night:         sky #22304a, pines #1b3a35, eyes #ffd23f
           cave:                  wall #7a4a33, ochre paint #c8562b, torch light #ffb04a (flat pool, not glow)
         Accent: Max's hoodie orange #ff7a2f, the only orange outside fire.
         Display face: Archivo Black 150 px, tracking -1%, ink #1d1b22 with 10 px white stroke (title cards only).
         UI face: Nunito 800, 54 px (phone UI, battery meter).
         Shadow: flat ellipse under feet, #000 at 18%, no blur. No grain, no vignette.
OBJECTS: Max (17, orange hoodie, jeans, white sneakers, brown messy hair, big round eyes);
         spiral stone necklace (gray oval stone, carved spiral, leather cord);
         phone (black slab, battery meter top-right, "No Service" label);
         tent (green dome, zipper door); Columbian mammoth (brown, huge curled tusks, small ear);
         dire wolves (gray, yellow eyes); giant ground sloth; saber-toothed cat (tan, two long fangs);
         tribe camp (hide frames, fire, people in hide clothing — capable, respectful); cave with ochre paintings;
         gray painted figure with square badge and sound-wave lines.
MOTION:  enter: back.out(1.6) 12–18 frames; move: power2.inOut 20–40 frames; exit: power2.in 10 frames;
         camera: slow push sine.inOut over the whole shot (scale 1 → 1.06);
         character acting: anticipation 4 frames, squash 0.92/1.08, settle 8 frames; blinks every 3–5 s (seeded);
         shiver = rotation ±2° at 12 Hz from a seeded function of time.
SHOTS:   see STORYBOARD below (hook built first for style approval).
         HOOK 0–34 s
           0.0–5.0   night dunes, tent cut-away, Max asleep holding the necklace; push-in. Read: necklace.
           5.0–10.0  hard cut: frosty pine forest, Max sits up, shivers, frost specks on hoodie.
           10.0–13.0 phone close-up, "No Service" pops, battery 41%.
           13.0–19.0 a huge shadow slides over Max, breath puffs hit his face, his eyes go wide.
           19.0–25.0 title card "20,000 YEARS AGO" slams in over the forest.
           25.0–29.0 three crossed-out icons: city skyline, highway, USA map — one per spoken word.
           29.0–34.0 0.5 s flash of the cave painting gray figure, then black.
BANNED:  dark void with floating elements; glow/bloom/neon; purple-blue gradients; glass cards; everything centred;
         everything fading in; text moving while read; corner labels/HUD decoration; emoji as icons;
         realistic gore (the dead horse is a silhouette, no blood).
QA:      2.5 s (necklace readable), 7 s (frost + shiver pose), 11.5 s (No Service legible), 17 s (shadow + breath),
         22 s (title legible), 27 s (crossed icons), 31 s (gray figure).
