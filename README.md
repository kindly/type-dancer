# Type Dancer

[Play Type Dancer on GitHub Pages](https://kindly.github.io/type-dancer/)

An untimed Three.js typing game with 28 routines. Start with **F** and **J**. Type the highlighted character or tap the key on screen. A mistake keeps the same target, so there is no need to press Backspace.

## Run locally

Use Node.js 24 or later and run `npm ci`, then `npm run dev`. Open the local address Vite prints. Use `npm run build` to create the production files in `dist`.

## Practice

- Rest the index fingers on the small bumps on F and J. Each routine starts with a **Guided** pass. The hand picture marks the finger for the next key.
- Halfway through, the same sequence starts again for a **Solo** pass. The keyboard is still tappable, with no finger colours, key highlights or spoken prompts. The active tile stays visible. The first routine has 32 keystrokes and the finale has 142.
- Use **Keyboard** to hide the keys during practice with a physical keyboard. The space symbol ␣ means press the space bar.
- **Settings** includes uppercase key labels, finger hints, sound effects, reduced motion and optional spoken key names on browsers with speech synthesis. Spoken hints use the browser's available voices, which vary by device. Letters work in either case.
- Finish a routine to unlock its dance move and the next routine. Replay earned dances under **My moves**. Use **Routines** to revisit an earlier lesson. The four **Encore** routines unlock Cartwheel, Backflip, Hand Spin and Double Backflip.
- Progress and preferences are stored in local storage in the current browser at the current site address. There are no accounts or analytics. Clearing site data resets progress.

## Project notes

The character, facial artwork and costumes are made in code in [model.ts](src/model.ts). The source family photographs are not included. The movements in [stage.ts](src/stage.ts) are playful interpretations for the game. WebGL 2 enables the animation. Without it the game displays still poses from the same model.

[lessons.ts](src/lessons.ts) holds the typing prompts and finger assignments. Each string is one screen of tiles. Only the first pass needs to be written out. The second is generated automatically. Spaces between screens are explicit in the lesson data. Each move name matches a choreography case in [stage.ts](src/stage.ts).

Run `npm test` for curriculum and progression checks. Run `npm run test:browser` to build and test the complete game in Chromium. If a system Chromium is unavailable, install the Playwright browser with `npx playwright install chromium`. To regenerate collection thumbnails, run the dev server at localhost on port 5173 and run `node scripts/poses.mjs`.

## GitHub Pages

Run `npm run deploy` from a checkout with push access to publish the current game to the `gh-pages` branch. This builds into `dist-pages` with the `/type-dancer/` base path and leaves the root build in `dist` alone. GitHub Pages serves the root of `gh-pages`. Pushing source changes to `main` alone does not update the game.

## Studio artwork

The built-in image generation tool created [the studio backdrop](public/studio.webp) with the following prompt. The image was encoded as WebP for the game.

> Create a polished panoramic landscape 3:1 wide aspect ratio BACKGROUND ONLY for a modern ballet game, like a beautiful high-end illustrated editorial animation background, hand painted gouache, clean confident shapes with very subtle grain. An empty, bright, peaceful, airy contemporary dance studio in warm morning light. Camera at dancer eye level facing the back wall perfectly straight on. Architectural symmetry and elegant minimalism. A continuous stretch of tall graceful arched windows with slender white painted mullions on a pale pastel sage and cream wall, distant leafy tree canopies outside the glass rendered as soft abstract washes of mint and muted eucalyptus against a pale blue sky, warm ivory wall pilasters between window bays. The wide central window is very bright, especially uncluttered and soft with white hazy light for contrast behind a dancer we will add later. Pale wooden ballet barres mounted on thin dark green metal brackets on the left and right thirds only, clear open centre stage. On each extreme edge a full-height softly draped linen curtain in dusty pale apricot blush, and a single lovely tall potted broad-leaf rubber plant in a simple ceramic pot. The bottom 26 percent of the image is uninterrupted warm blonde oak plank studio dance floor with subtle perspective and warm diagonal rectangular patches of window sunlight and long soft dappled shadows coming in from the left. The floor starts at 74 percent down from top. Pastel palette, natural tones, refined, contemporary, atmospheric. Quiet and aspirational, understated. Full bleed no borders, no figures or people or dancers, no signs, no text, no logos, no UI, no furniture or clutter, no stars or sparkles, no theatre staging or spotlights.
