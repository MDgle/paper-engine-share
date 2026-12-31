// PAPER ENGINE, sys-sound: the game's sounds (engine/sound.js) as a system, in the Sound section of the Systems menu. While it is on, a hit, being hit, a block, an item, a level, a quest step, a battle won or
// lost and an ending each make the sound the maker picked for it (host.sfx(what), which those parts call), and an event's Play a sound step plays any sound. Everything is in its Systems menu row
//: Sounds opens the maker's sheet (the volume, what each thing sounds like, every sound to hear, and
// yours to make on the synthesizer). The rules come from the world (host.level.sound) or, in the Test environment, from host.soundRules; with none, the example (PE.Sound.example).
// PART needs: systems sound; is: Sound
PE.SYS.sound = {example: 'Swing at the dummy by the Combat sign and the blow lands with Melee clang 1; get hit and you hear Hurt; open the chest by the Story sign and the key comes with a Coin; level up and a short fanfare plays. Turn this on and every part of the game has a sound picked for it; change any of them, hear the ready-made sounds (Melee clang 1 and 2, Explosion 1 and 2, a whoosh, a coin and more), and Shape any sound on the synthesizer, layer by layer.',
  section: 'sound', name: 'Sound', says: 'Sounds for hits, items, levels and more', craft: [['Sounds', 'sounds']], make(host) {
  const S = PE.Sound(host); host.sfx = what => S.on(what);
  return {remove() { if (host.sfx) host.sfx = null; }};
}};
