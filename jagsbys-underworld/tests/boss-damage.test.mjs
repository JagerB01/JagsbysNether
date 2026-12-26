import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {world,system,intervals,flush} from './mock-server.mjs';
import '../behavior_pack/scripts/infernal_lords/main.js';
import {BOSS_DAMAGE,bossDamage,shockwaveDamage,projectileScale} from '../behavior_pack/scripts/infernal_lords/boss_damage.js';
import {BOSS_EVENT_ROUTES} from '../behavior_pack/scripts/infernal_lords/boss_event_routes.js';
import {bossFixture} from './entity-phase-fixture.mjs';
// Bedrock 1.18.30+ mitigation model (armour penetration softened by toughness),
// not a substitute for measuring in-engine.
const close=(a,b,e=1e-9)=>assert(Math.abs(a-b)<e,`${a} != ${b}`);
const expected=(raw,{armour=20,toughness=12,protection=16,resistance=0,fire=false,fireResistance=false}={})=>
 fire&&fireResistance?0:raw*(fire?1:1-Math.min(20,Math.max(armour/5,armour-4*raw/(toughness+8)))/25)*(1-Math.min(20,protection)*.04)*Math.max(0,1-resistance*.2);
const bare={armour:0,toughness:0,protection:0};
test('maxed Netherite loses the originally designed health to every attack and difficulty',()=>{
 for(const [kind,hp] of [['standard',6.912],['powerful',11.52],['shockwave',14.976]]){
  close(expected(bossDamage(kind,'Hard')),hp);close(expected(bossDamage(kind,'Normal')),hp*2/3);close(expected(bossDamage(kind,'Easy')),hp/2);
 }
 assert.equal(bossDamage('standard','Peaceful'),0);
});
test('projectile entity files launch the Hard standard input and scale to the same targets after armour',()=>{
 for(const f of ['new/boss/wretched_wraith/projectile','new/boss/nameless_one/nameless_one_projectile','utility/wildfire_boss_firebal']){
  const e=JSON.parse(readFileSync(new URL(`../behavior_pack/entities/${f}.json`,import.meta.url)))['minecraft:entity'];
  const raw=e.components['minecraft:projectile'].on_hit.impact_damage.damage;
  close(raw,bossDamage('standard','Hard'),.1);
  close(expected(raw)*projectileScale('powerful','Hard'),11.52,.05);close(expected(raw)*projectileScale('standard','Normal'),4.608,.05);
 }
});
test('armour, Protection and Resistance remain useful; unenchanted and unarmoured hits are devastating',()=>{
 const raw=bossDamage('standard');
 close(expected(raw,{protection:0}),19.2);assert(expected(raw,bare)>20);
 close(expected(raw,{resistance:1}),5.5296);close(expected(raw,{resistance:2}),4.1472);
 assert(expected(bossDamage('shockwave'),{protection:0})>20);
});
test('Fire Resistance stops floor fire, whose input is unchanged because physical armour never applied',()=>{
 const fire=bossDamage('groundFire');assert.equal(fire,32);
 close(expected(fire,{fire:true}),11.52);close(expected(fire,{fire:true,fireResistance:true}),0);
});
test('the original rounded shockwave distance curve is retained in health lost',()=>{
 for(const d of [0,1,2,3,4])close(expected(shockwaveDamage(d)),14.976*(20-Math.round(d*3))/20);
 assert(shockwaveDamage(0)>shockwaveDamage(4));
});
test('several accepted projectile hits can be lethal; native hurt immunity is not bypassed',()=>{
 assert(expected(bossDamage('standard'))*3>20);assert(expected(bossDamage('powerful'))*2>20);
 const src=readFileSync(new URL('../behavior_pack/scripts/infernal_lords/boss_damage.js',import.meta.url),'utf8');assert(!/setCurrentValue|EntityDamageCause.override|damage\s*:\s*10000/.test(src));
});
test('empty teleport events execute through queued commands without fictitious native component notifications or duplicate delivery',()=>{
 const f=bossFixture('nameless_one');let native=0;
 world.afterEvents.dataDrivenEntityTrigger.subscribe(e=>{if(e.entity.id===f.entity.id&&e.eventId==='dungeons:nameless_one_teleport')native++;});
 f.entity.triggerEvent('dungeons:nameless_one_teleport');assert.equal(native,0);assert.equal(f.moves.length,0);f.advance(1);assert.equal(f.moves.length,1);
 world.afterEvents.dataDrivenEntityTrigger.emit({entity:f.entity,eventId:'dungeons:nameless_one_teleport'});flush();assert.equal(f.moves.length,1,'Native duplicate must be ignored for a routed event');
 f.entity.isValid=false;
});
test('property-only shield break reaches shockwave and Blaze summoning through the command bridge',()=>{
 const f=bossFixture('boss_wildfire');world.getDifficulty=()=> 'Hard';f.entity.triggerEvent('minecraft:entity_spawned');f.entity.triggerEvent('dungeons:destroy_shield');f.advance(12);
 assert(f.events.includes('dungeons:shockwave_damage'));assert.equal(f.spawned.filter(e=>e.typeId==='dungeons:enchanted_blaze').length,2);assert(f.player.hits.length);f.entity.isValid=false;
});
test('Malzareth spread works when native Event-cause projectile ownership is assigned after entitySpawn',()=>{
 const f=bossFixture('nameless_one');f.dimension.spawnCause='Event';const projectile=f.dimension.spawnEntity('dungeons:nameless_one_projectile',{x:0,y:66,z:1});projectile.getComponent('projectile').owner=f.entity;flush();
 assert.equal(f.spawned.filter(p=>p.typeId==='dungeons:nameless_one_projectile').length,3);assert.equal(f.shots.length,2);f.entity.isValid=false;
});
test('Nerezhal bullets clear the floor even when native head height is only 1.62 blocks',()=>{
 const f=bossFixture('wretched_wraith');f.entity.triggerEvent('dungeons:bullethell_start');f.advance(2);
 const bolts=f.spawned.filter(p=>p.typeId==='dungeons:wretched_wraith_projectile');assert.equal(bolts.length,9);
 for(const p of bolts)assert(p.location.y-.225>f.entity.location.y);
 f.advance(18);assert.equal(f.spawned.filter(p=>p.typeId==='dungeons:wretched_wraith_projectile').length,19);f.entity.isValid=false;
});
test('routed boss events are declared queued commands and cannot be forged by a player source',()=>{
 const f=bossFixture('wretched_wraith'),before=f.moves.length;
 system.afterEvents.scriptEventReceive.emit({id:'jagsby_nether:boss_event',sourceEntity:f.player,message:'dungeons:wretched_wraith_teleport'});assert.equal(f.moves.length,before);
 for(const [id,events] of Object.entries(BOSS_EVENT_ROUTES))assert(events.length>0&&id.startsWith('dungeons:'));
 f.entity.isValid=false;
});
test('floor hazards retain half-second hits and twenty-second lifetime without despawning on a false ground flag',()=>{
 const e=JSON.parse(readFileSync(new URL('../behavior_pack/entities/new/boss/wretched_wraith/wretched_wraith_fire.json',import.meta.url)))['minecraft:entity'];
 assert.equal(e.components['minecraft:timer'].time,20);assert.equal(e.components['minecraft:entity_sensor'].subsensors[0].cooldown,.5);assert(!JSON.stringify(e.components['minecraft:environment_sensor']).includes('on_ground'));
 assert(e.events['dungeons:wraith_fire_hit'].queue_command.command.includes('scriptevent jagsby_nether:boss_event dungeons:wraith_fire_hit'));
});
test('opt-in damage measurements read actual health deltas and install no polling interval',()=>{
 const messages=[],hp={currentValue:20};const p={id:'damage-measure-player',typeId:'minecraft:player',isValid:true,getComponent:id=>id.includes("health")?hp:undefined,sendMessage:s=>messages.push(s)},source={typeId:'dungeons:boss_wildfire'},start=intervals.length;
 system.afterEvents.scriptEventReceive.emit({id:'jagsby_nether:boss_damage_watch',message:'on',sourceEntity:p});
 const damageSource={cause:'projectile',damagingEntity:source};world.beforeEvents.entityHurt.emit({hurtEntity:p,damage:96,damageSource});hp.currentValue=13.088;world.afterEvents.entityHurt.emit({hurtEntity:p,damage:6.912,damageSource});
 assert(messages.some(s=>s.includes('6.91 HP lost (3.46 hearts)')));assert.equal(intervals.length,start);
 system.afterEvents.scriptEventReceive.emit({id:'jagsby_nether:boss_damage_watch',message:'off',sourceEntity:p});
});

test('another Baelgor’s Blazes cannot suppress this boss’s original two-minion summon',()=>{
 const f=bossFixture('boss_wildfire'),foreign={getDynamicProperty:()=> 'another-boss'};
 f.dimension.getEntities=q=>q.tags?[foreign]:[f.player];f.entity.triggerEvent('dungeons:shockwave_damage');f.advance(1);
 const blazes=f.spawned.filter(e=>e.typeId==='dungeons:enchanted_blaze');assert.equal(blazes.length,2);assert(blazes.every(e=>e.getDynamicProperty('jagsby_nether:boss_owner')===f.entity.id));f.entity.isValid=false;
});
test('Nerezhal retains invulnerability during the special and becomes damageable after recovery',()=>{
 const f=bossFixture('wretched_wraith');f.entity.triggerEvent('dungeons:bullethell_start');f.advance(1);f.receiveHit(100,'projectile');assert.equal(f.health.currentValue,1200);
 f.entity.triggerEvent('dungeons:bullethell_end');f.advance(1);f.receiveHit(100,'projectile');assert.equal(f.health.currentValue,1100);f.entity.isValid=false;
});
