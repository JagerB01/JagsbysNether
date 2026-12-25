// Raw inputs for native Bedrock mitigation; never subtract player health or
// read equipment to defeat armour, enchantments, resistance or absorption.
//
// These reference strengths define what each attack costs a player in full
// Netherite: 20% of the value before enchantments, 7.2% with Protection IV on
// every piece. They are targets, not the damage sent to the game. Since 1.18.30
// Bedrock armour loses effect against big hits, so physical attacks are
// converted by nativeRaw() to the input that still costs exactly that much.
export const BOSS_DAMAGE=Object.freeze({standard:96,powerful:160,shockwave:208,groundFire:32});
const PHYSICAL=new Set(['standard','powerful','shockwave']);
// Solves raw*(1-(20-raw/5)/25)=reference*0.2 for Netherite's 20 armour and 12
// toughness. Valid up to raw 80, far above the strongest attack here.
export function nativeRaw(reference){return 62.5*(Math.sqrt(.04+.0064*reference)-.2);}
const difficultyFactor=difficulty=>difficulty==='Easy'?.5:difficulty==='Normal'?2/3:difficulty==='Peaceful'?0:1;
const convert=(attack,reference)=>PHYSICAL.has(attack)?nativeRaw(reference):reference;
export function bossDamage(attack,difficulty='Hard'){
 return convert(attack,BOSS_DAMAGE[attack]*difficultyFactor(difficulty));
}
// Projectiles always launch with the Hard standard input from their entity file.
// entityHurt reports damage after armour, so scale by the ratio of targets.
export function projectileScale(attack,difficulty='Hard'){
 return BOSS_DAMAGE[attack]*difficultyFactor(difficulty)/BOSS_DAMAGE.standard;
}
export function shockwaveDamage(distance,difficulty='Hard'){
 // Preserve Alylica's exact original 20-round(distance*3) falloff and radius.
 return convert('shockwave',BOSS_DAMAGE.shockwave*difficultyFactor(difficulty)*Math.max(0,20-Math.round(distance*3))/20);
}
