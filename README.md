# Colossus
A 3D running game for the iPhone (Three.js). Run through a ruined city, then up the giant's arm, and break its crystal.

- `src/level1.js`, `level2.js`, `level3.js` the levels: every obstacle, gap, coin, chest and event, in metres. `src/level.js` has the building blocks they share and which level is open
- `src/scene2.js`, `scene3.js` the scenery of levels 2 and 3 (level 1 is in `world.js`), `src/theme.js` light and colours of each level
- `src/save.js` what the phone remembers, `src/costumes.js` the costumes, `src/loot.js` chests, magnet, shield, `src/menu.js` map and wardrobe
- `src/sim.js` the rules of running (no graphics) and a robot player for tests: `npm test`
- `src/world.js`, `hero.js`, `giant.js`, `fx.js`, `audio.js`, `main.js` what you see and hear
- `blender/city.py` builds all city pieces and the giant's arm in Blender: `python3 blender/city.py city.glb`, then `node tools/city.mjs city.glb`
- `blender/more.py` pieces for levels 2, 3 and the loot: `python3 blender/more.py more.glb`, then `node tools/city.mjs more.glb public/models/more.glb`
- `src/level4.js`, `scene4.js`, `blender/forge.py` level 4 (pieces go to `public/models/forge.glb`). `tools/touch4.mjs` plays it with real swipes, `tools/mix.mjs` measures sounds against the music
- `src/level5.js`, `scene5.js`, `blender/body.py` level 5: the storm, the road he tears up (`bend.uL` in `gfx.js` lifts it), the chains, his back (shape in `blender/giant_back.json`), the throw (`finale` in `sim.js`). `giant.js` has a fast skin (`mat5`), his looking head (`head5`) and his still body (`body5`). The ending film is `public/film/world1.mp4`, its sound `public/audio/film.mp3`
- Before a new level goes live: `tools/motion.mjs` shows it in motion as the player sees it, `tools/cost.mjs` compares how heavy it is with older levels, `tools/hitch.mjs` finds things that load in the middle of a run, `tools/touch5.mjs` plays level 5 with real swipes
- `tools/after.mjs` plays levels one after another in one visit, leaves them in awkward places, and checks that no level leaves anything behind for the next one. `tools/seen.mjs` checks at every tenth of a second that she is in the picture and the picture is not empty. Run both before every release
- Anything shared by all levels (like `bend` in `gfx.js`) must be put back to normal when a level is built, see `stillRoad()`
- `tools/outfit_fit.py` and `tools/outfit.mjs` put a Meshy outfit without skeleton on the hero's skeleton
- Tests: `npm test` (all levels), `tools/groundtest.mjs LEVEL`, `tools/chests.mjs`, `tools/touch.mjs`, `tools/touch2.mjs`. Pictures: `tools/shots.mjs`, `tools/end.mjs`, `tools/dress.mjs`, `tools/final.mjs`
- `tools/models.mjs` makes the Meshy characters light enough for a phone
- `tools/play.mjs` plays the game at iPhone size and saves pictures

Pictures: Grok. Characters and moves: Meshy. Music, sounds and voice: ElevenLabs. Hosted on Railway.
