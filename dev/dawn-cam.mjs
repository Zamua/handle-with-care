// node dev/dawn-cam.mjs: the last fight with the game's own camera, left alone, and everybody where he is really drawn: does it jump, does it get into the big helpers, does it lose Hob or the machine? WHY=1 lists every jump. The work is done by engine-dry.mjs
import { spawnSync } from 'child_process'; process.exit(spawnSync('node', ['dev/engine-dry.mjs', 'cam'], { stdio: 'inherit' }).status);
