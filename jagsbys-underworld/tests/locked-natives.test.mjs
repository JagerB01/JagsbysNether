import test from 'node:test';
import assert from 'node:assert/strict';
import {world,system} from '@minecraft/server';

// The game locks these properties. A proxy around the object itself then fails on load.
const lock=(object,key,value=object[key])=>Object.defineProperty(object,key,{value,writable:false,configurable:false,enumerable:true});
for(const key of ['afterEvents','beforeEvents','getPlayers','getDimension'])lock(world,key);
for(const key of ['run','runInterval','runTimeout','afterEvents','beforeEvents'])lock(system,key);

test('Infernal Lords load when the game locks its world and system properties',async()=>{
 const runtime=await import('../behavior_pack/scripts/infernal_lords/runtime.js');
 assert.notEqual(runtime.world.afterEvents,world.afterEvents);
 assert.equal(typeof runtime.world.afterEvents.entitySpawn.subscribe,'function');
 assert.equal(typeof runtime.scopedSystem('actors').runInterval,'function');
 assert.equal(runtime.scopedSystem('actors').currentTick,system.currentTick);
 await import('../behavior_pack/scripts/infernal_lords/main.js');
});
