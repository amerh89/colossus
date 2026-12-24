# Colossus
A 3D running game for the iPhone (Three.js). Run through a ruined city, then up the giant's arm, and break its crystal.

- `src/level.js` the level: every obstacle, gap, coin and event, in metres
- `src/sim.js` the rules of running (no graphics) and a robot player for tests: `npm test`
- `src/world.js`, `hero.js`, `giant.js`, `fx.js`, `audio.js`, `main.js` what you see and hear
- `blender/city.py` builds all city pieces and the giant's arm in Blender: `python3 blender/city.py city.glb`, then `node tools/city.mjs city.glb`
- `tools/models.mjs` makes the Meshy characters light enough for a phone
- `tools/play.mjs` plays the game at iPhone size and saves pictures

Pictures: Grok. Characters and moves: Meshy. Music, sounds and voice: ElevenLabs. Hosted on Railway.
