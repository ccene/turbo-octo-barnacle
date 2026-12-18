# Three.js Horse

A realistic, interactive 3D horse built entirely from procedural Three.js geometry — no external models or textures. The horse is a bay (reddish-brown coat, black points, mane and tail) with a full animation rig.

## Run

The page loads Three.js r160 from a CDN, so it needs internet access. Serve the folder with any static file server, for example:

```bash
python3 -m http.server 8080
# or: npx serve .
```

Then open http://localhost:8080.

## Interact

- **Drag** to orbit, **scroll** to zoom, **right-drag** to pan
- **Click the horse** to make it toss its head
- **GUI panel** (top right): switch gait (idle / walk / trot), adjust speed, toggle auto-rotate, recolor the coat and the mane/tail

## Features

- Procedurally modeled anatomy: barrel torso, arched neck, tapered head with muzzle, nostrils, glossy eyes, ears, curved legs with joints and hooves, crested mane and a flowing tail made of individually curved strands
- Variable-radius tube geometry helper for organic, tapered body parts
- Procedural animation: correct 4-beat walk and 2-beat diagonal trot footfall sequences, knee/hock flexion during swing, body bob, head nod, breathing, tail swish with per-strand secondary motion, and random ear flicks
- Smooth blending between gaits and speeds (no pose popping)
- PBR materials with clearcoat on the coat, image-based lighting (RoomEnvironment), soft shadow mapping, ACES tone mapping, gradient sky and fog

## Project structure

```
index.html        import map (Three.js r160 via CDN) + page shell
src/horse.js      createHorse(): model, materials, rig, update(dt, { gait, speed })
src/main.js       renderer, scene, lighting, OrbitControls, GUI, click interaction
test/smoke.mjs    headless smoke test (builds the model in Node, simulates animation)
```

## Test

```bash
npm install
npm test
```

The smoke test builds the horse with the real `three` package in Node, checks proportions and ground contact, simulates 60 seconds of animation across gaits and speeds, and asserts no NaN transforms or ground penetration.

## Customize

- Gait timing/amplitudes: the `GAITS` table in `src/horse.js`
- Colors: the constants at the top of `src/horse.js` (or live via the GUI)
- Body proportions: the dimension constants in the build functions in `src/horse.js`
