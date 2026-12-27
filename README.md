# Sunni's Tea Party

A gentle, picture-only game for young children. It opens on twelve big picture buttons:

- **Tea party**: drag a teapot or a treat to a friend at the table. Serve everyone and the party starts.
- **Dress-up**: five roles (princess, doctor, fairy, chef, astronaut) with mix-and-match shirts, pants and dresses, plus purses, hair, hats, glasses, shoes and skin tones. After the crown is on, tap it to pick colors, patterns, and jewels. A daisy-chain picture weaves flowers into a flower crown. The chosen look comes along to the tea party, garden and pond.
- **Garden**: dig, plant, water and pick tea, corn, tomatoes, and flowers for a bouquet. Friends can help plant.
- **Kitchen**: wash garden vegetables, cook veggie stew, and bring it to the tea party.
- **Pets**: fill the food and water bowls. Fish from the pond can go in the kitty bowl.
- **Bathroom**: scrub away the dirt with bubbles, then put away the duck, toothbrush and towel.
- **Toy hospital**: bandage the teddy, sew the bunny's ear, and fix the car and the robot.
- **Puzzles**: three easy puzzles with big pieces that snap into place.
- **Dishes**: scrub, rinse, dry and put away.
- **Pond**: fish from the wooden dock, catch and release, then row the little boat to picnic island.
- **Bedroom**: smooth the blanket, fluff the pillows, tuck the bunny, and say goodnight.
- **Sweep**: sweep crumbs into the dustpan, toss papers in the trash can, and empty the dustpan.
- **Brush, comb, and makeup**: brush teeth from the bathroom; comb hair and play doll makeup from dress-up or the bedroom vanity.
- **Craft**: stick flowers, stickers, and shapes onto a card or paper crown.

Every room has a home button and a sound on/off button. It works with a mouse or touch, on phones and wide screens.

**No ads and no tracking.** The game makes no network requests beyond loading its own files, stores nothing, and uses no analytics or third-party services.

![Sunni's Tea Party screens](preview.png)

## Run it

You need [Node.js](https://nodejs.org/) 18 or newer.

```sh
npm install
npm run dev      # dev server at http://localhost:5173, rebuilds as files change
```

To make a production build:

```sh
npm run build    # writes dist/index.html and dist/app.js
```

`dist/` is a static site: open `dist/index.html` in a browser, or serve the folder with any static file server.

## Project layout

- `src/app.tsx`: the game itself (React + SVG).
- `src/main.tsx`: mounts the game into `index.html`.
- `src/grok-canvas.ts`: a small stand-in for the `grok/canvas` module the original Page version imports, so the game runs anywhere.
- `scripts/build.mjs`: the esbuild bundler used by `dev` and `build`.
- `preview.png`: screenshot of the game's screens.
