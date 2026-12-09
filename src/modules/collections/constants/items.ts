/**
 * SOLO LEVELING - Default Collection Items
 *
 * Configuration-driven catalog for the Collections System.
 * Every item is data: category, rarity, icon, tags, unlock rules,
 * and hints. New items can be registered at runtime via the
 * inventory service's `registerItem(s)` API — everything is extensible.
 *
 * Some items use `unlockDate` (future-dated) to demonstrate the
 * future-unlock support: they appear locked with a hint until the
 * configured date passes, at which point they become unlockable.
 */

import type { CollectionItem } from '../types'

const NOW = new Date().toISOString()

// Future-dated unlock example (a few months out) to demonstrate the
// future-unlock gate without blocking the entire catalog.
function futureDate(daysFromNow: number): string {
  return new Date(Date.now() + daysFromNow * 24 * 60 * 60 * 1000).toISOString()
}

/** A future unlock that is 90 days out */
const FUTURE_90D = futureDate(90)

// -----------------------------------------------------------------------------
// Helper
// -----------------------------------------------------------------------------

function item(
  id: string,
  category: CollectionItem['category'],
  name: string,
  description: string,
  rarity: CollectionItem['rarity'],
  icon: string,
  tags: string[],
  opts: Partial<CollectionItem> = {}
): CollectionItem {
  return {
    id,
    name,
    description,
    category,
    rarity,
    icon,
    accent: undefined,
    tags,
    defaultUnlocked: false,
    unlockDate: null,
    unlockHint: undefined,
    prerequisites: [],
    sortOrder: 0,
    createdAt: NOW,
    ...opts
  }
}

// -----------------------------------------------------------------------------
// Catalog
// -----------------------------------------------------------------------------

export const DEFAULT_COLLECTION_ITEMS: CollectionItem[] = [
  // ===========================================================================
  // Badges
  // ===========================================================================
  item('badge-awakening', 'badges', 'Awakening', 'The first step of every Hunter.', 'common', 'Sparkles', ['starter', 'first'], { defaultUnlocked: true, sortOrder: 1 }),
  item('badge-cleared-dungeon', 'badges', 'Dungeon Clear', 'Cleared your first dungeon.', 'uncommon', 'Swords', ['dungeon', 'combat'], { unlockHint: 'Clear a dungeon to earn this badge.', sortOrder: 2 }),
  item('badge-hunter-rank', 'badges', 'Certified Hunter', 'Officially recognized as a Hunter.', 'rare', 'ShieldCheck', ['rank', 'certified'], { unlockHint: 'Reach a certified Hunter rank.', sortOrder: 3 }),
  item('badge-shadow-monarch', 'badges', 'Shadow Monarch', 'Feared by all, obeyed by shadows.', 'legendary', 'Crown', ['shadow', 'monarch', 'secret'], { unlockHint: 'The shadows whisper of a hidden path...', sortOrder: 4 }),
  item('badge-100th-floor', 'badges', 'Floor 100', 'Reached the 100th floor of the Tower.', 'epic', 'Building2', ['tower', 'endgame'], { unlockHint: 'Climb to the top of the Tower.', sortOrder: 5 }),

  // ===========================================================================
  // Titles
  // ===========================================================================
  item('title-novice', 'titles', 'Novice', 'Every legend begins as a novice.', 'common', 'BookOpen', ['starter'], { defaultUnlocked: true, sortOrder: 1 }),
  item('title-dungeon-crawler', 'titles', 'Dungeon Crawler', 'A title earned deep underground.', 'uncommon', 'Compass', ['dungeon', 'explorer'], { unlockHint: 'Explore many dungeons.', sortOrder: 2 }),
  item('title-nation-level', 'titles', 'Nation Level', 'A Hunter recognized by nations.', 'legendary', 'Globe', ['national', 'elite'], { unlockHint: 'Achieve worldwide recognition.', sortOrder: 3 }),
  item('title-platinum', 'titles', 'Platinum Hunter', 'The elite of the elite.', 'epic', 'Gem', ['platinum', 'elite'], { unlockHint: 'Reach the platinum tier.', sortOrder: 4 }),
  item('title-s-rank', 'titles', 'S-Rank Hunter', 'The rarest and most powerful rank.', 'mythic', 'Star', ['s-rank', 'top'], { unlockHint: 'Attain the highest Hunter rank.', sortOrder: 5 }),

  // ===========================================================================
  // Frames
  // ===========================================================================
  item('frame-default', 'frames', 'Default Frame', 'A simple, clean border.', 'common', 'Square', ['starter', 'simple'], { defaultUnlocked: true, sortOrder: 1 }),
  item('frame-gold', 'frames', 'Golden Frame', 'An ornate border of pure gold.', 'legendary', 'Award', ['gold', 'luxury'], { unlockHint: 'Earn a legendary title to adorn your frame.', sortOrder: 2 }),
  item('frame-crimson', 'frames', 'Crimson Frame', 'A border of burning crimson.', 'rare', 'Flame', ['crimson', 'fire'], { unlockHint: 'Complete a high-difficulty challenge.', sortOrder: 3 }),
  item('frame-arclight', 'frames', 'Arclight Frame', 'Crackling with blue arc energy.', 'epic', 'Zap', ['electric', 'arc'], { unlockHint: 'Acquire an epic-rarity collectible.', sortOrder: 4 }),
  item('frame-void', 'frames', 'Void Frame', 'A border from beyond reality.', 'mythic', 'Moon', ['void', 'mystic'], { unlockHint: 'Await a rare event...', unlockDate: FUTURE_90D, sortOrder: 5 }),

  // ===========================================================================
  // Themes
  // ===========================================================================
  item('theme-classic', 'themes', 'Classic Dark', 'The timeless default theme.', 'common', 'Moon', ['dark', 'starter'], { defaultUnlocked: true, sortOrder: 1 }),
  item('theme-shadow', 'themes', 'Shadow Monarch', 'A theme befitting the Monarch of Shadows.', 'legendary', 'Crown', ['shadow', 'purple'], { unlockHint: 'The shadows grow stronger...', unlockDate: FUTURE_90D, sortOrder: 2 }),
  item('theme-emerald', 'themes', 'Emerald Grove', 'A lush, green visual theme.', 'uncommon', 'Leaf', ['green', 'nature'], { unlockHint: 'Unlock a nature-themed collectible.', sortOrder: 3 }),
  item('theme-cyber', 'themes', 'Cyber Neon', 'Neon-soaked cyberpunk styling.', 'rare', 'Cpu', ['neon', 'cyber'], { unlockHint: 'Collect technology-themed items.', sortOrder: 4 }),
  item('theme-royal', 'themes', 'Royal Gold', 'Opulent gold and ivory accents.', 'epic', 'Crown', ['gold', 'royal'], { unlockHint: 'Acquire multiple legendary items.', sortOrder: 5 }),

  // ===========================================================================
  // Weapons
  // ===========================================================================
  item('weapon-dagger', 'weapons', 'Hunter Dagger', 'A reliable starter blade.', 'common', 'Swords', ['starter', 'melee'], { defaultUnlocked: true, sortOrder: 1 }),
  item('weapon-katana', 'weapons', 'Shadow Katana', 'The signature blade of the Monarch.', 'epic', 'Sword', ['katana', 'shadow'], { unlockHint: 'Forge a legendary weapon path.', sortOrder: 2 }),
  item('weapon-demon-dagger', 'weapons', 'Demon Dagger', 'A dagger said to drink the light.', 'rare', 'Flame', ['demon', 'dark'], { unlockHint: 'Defeat a powerful demon entity.', sortOrder: 3 }),
  item('weapon-kasaka', 'weapons', 'Kasaka Venom Dagger', 'A venomous blade from a fearsome foe.', 'epic', 'Droplets', ['venom', 'boss'], { unlockHint: 'Slay the Kasaka serpent.', sortOrder: 4 }),
  item('weapon-cartas', 'weapons', 'Knight Killer', 'The blade of the knight-killer.', 'mythic', 'Skull', ['boss', 'legendary'], { unlockHint: 'A fearsome secret awaits...', unlockDate: FUTURE_90D, sortOrder: 5 }),

  // ===========================================================================
  // Pets
  // ===========================================================================
  item('pet-iron', 'pets', 'Iron', 'A loyal demon dog companion.', 'rare', 'Dog', ['dog', 'demon', 'loyal'], { unlockHint: 'Awaken a demon beast bond.', sortOrder: 1 }),
  item('pet-shadow-wolf', 'pets', 'Shadow Wolf', 'A wolf forged from shadow.', 'epic', 'Wolf', ['wolf', 'shadow'], { unlockHint: 'Tame a shadow beast.', sortOrder: 2 }),
  item('pet-dragon', 'pets', 'Shadow Dragon', 'A dragon of pure shadow.', 'legendary', 'Dragon', ['dragon', 'shadow'], { unlockHint: 'The shadows breed a dragon...', unlockDate: FUTURE_90D, sortOrder: 3 }),
  item('pet-fairy', 'pets', 'Mana Fairy', 'A tiny spark of mana.', 'uncommon', 'Sparkle', ['fairy', 'mana'], { unlockHint: 'Discover a mana-rich location.', sortOrder: 4 }),
  item('pet-phoenix', 'pets', 'Ash Phoenix', 'Reborn from the ashes of battle.', 'mythic', 'Flame', ['phoenix', 'fire'], { unlockHint: 'Rise from a near-defeat.', sortOrder: 5 }),

  // ===========================================================================
  // Music
  // ===========================================================================
  item('music-silence', 'music', 'Silence', 'No music. Pure focus.', 'common', 'VolumeX', ['starter', 'silent'], { defaultUnlocked: true, sortOrder: 1 }),
  item('music-tower', 'music', 'Tower Climb', 'A tense track for ascending the Tower.', 'rare', 'Music', ['tower', 'tense'], { unlockHint: 'Ascend a significant number of floors.', sortOrder: 2 }),
  item('music-boss', 'music', 'Boss Theme', 'Epic orchestral combat music.', 'epic', 'Music2', ['boss', 'epic'], { unlockHint: 'Defeat a major boss.', sortOrder: 3 }),
  item('music-monarch', 'music', 'Monarch\'s Theme', 'The haunting theme of the Shadow Monarch.', 'legendary', 'Music4', ['shadow', 'monarch'], { unlockHint: 'The shadows sing a requiem...', unlockDate: FUTURE_90D, sortOrder: 4 }),
  item('music-lullaby', 'music', 'Rest Lullaby', 'A calming melody for rest.', 'uncommon', 'Music3', ['calm', 'rest'], { unlockHint: 'Complete a rest activity.', sortOrder: 5 }),

  // ===========================================================================
  // Wallpapers
  // ===========================================================================
  item('wallpaper-void', 'wallpapers', 'The Void', 'A deep, empty darkness.', 'common', 'Moon', ['dark', 'starter'], { defaultUnlocked: true, sortOrder: 1 }),
  item('wallpaper-dungeon', 'wallpapers', 'Red Gate', 'A dungeon gate glowing crimson.', 'rare', 'DoorOpen', ['dungeon', 'red'], { unlockHint: 'Witness a red gate.', sortOrder: 2 }),
  item('wallpaper-shadow-realm', 'wallpapers', 'Shadow Realm', 'The throne room of the Monarch.', 'legendary', 'Landmark', ['shadow', 'realm'], { unlockHint: 'Enter the Shadow Realm.', sortOrder: 3 }),
  item('wallpaper-starry', 'wallpapers', 'Starry Night', 'A serene, star-filled sky.', 'uncommon', 'Stars', ['night', 'stars'], { unlockHint: 'Complete a night activity.', sortOrder: 4 }),
  item('wallpaper-arclight', 'wallpapers', 'Arclight Falls', 'A waterfall of pure arc energy.', 'epic', 'Waves', ['arc', 'energy'], { unlockHint: 'Collect energy-themed items.', sortOrder: 5 }),

  // ===========================================================================
  // Icons
  // ===========================================================================
  item('icon-default', 'icons', 'Default Hunter', 'A classic hunter avatar.', 'common', 'User', ['starter', 'default'], { defaultUnlocked: true, sortOrder: 1 }),
  item('icon-monarch', 'icons', 'Shadow Monarch', 'The visage of the Monarch.', 'legendary', 'Crown', ['shadow', 'monarch'], { unlockHint: 'The throne awaits its king...', unlockDate: FUTURE_90D, sortOrder: 2 }),
  item('icon-dragon', 'icons', 'Dragon Knight', 'A knight wreathed in dragon shadow.', 'epic', 'Dragon', ['dragon', 'knight'], { unlockHint: 'Bond with a dragon companion.', sortOrder: 3 }),
  item('icon-assassin', 'icons', 'Shadow Assassin', 'Silent. Deadly. Unseen.', 'rare', 'Eye', ['assassin', 'stealth'], { unlockHint: 'Complete stealth-focused challenges.', sortOrder: 4 }),
  item('icon-mage', 'icons', 'Arclight Mage', 'A mage of crackling arcane power.', 'uncommon', 'Wand', ['mage', 'arcane'], { unlockHint: 'Master arcane skills.', sortOrder: 5 })
]

