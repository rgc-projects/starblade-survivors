/**
 * @module data
 * @description Pure-data catalogue: weapons, passives, enemies, bosses, wave
 * director timeline, achievement definitions and unlock map. Behaviour lives
 * elsewhere (`weapons.js`, `entities.js`, `achievements.js`); this module is
 * intentionally side-effect free so it can be diffed during balancing.
 *
 * Dependencies: none.
 *
 * Exports:
 *   - {Record<string, WeaponDef>} WEAPONS
 *   - {Record<string, PassiveDef>} PASSIVES
 *   - {Record<string, EnemyDef>} ENEMIES
 *   - {Record<string, BossDef>} BOSSES
 *   - {WaveDef[]} WAVES
 *   - {AchievementDef[]} ACHIEVEMENTS
 *   - {Record<string, UnlockDef>} UNLOCKS
 */

// ---------------------------------------------------------------------------
// Weapons
// Level scaling is uniform: damage +20% per level, cooldown ×0.92, range +10%.
// Level 5 triggers a weapon's "evolution" flag (see weapons.js).
// ---------------------------------------------------------------------------
export const WEAPONS = {
    WHIP: {
        id: 'whip',
        name: '赤霄星鞭',
        icon: '⚔️',
        description: '向两侧挥出霓虹斩击弧光。满级进化：猩红剑幕（360°环斩）。',
        baseDamage: 20,
        baseCooldown: 1.5,
        baseRange: 90,
        projectileCount: 1,
        piercing: false,
        type: 'melee',
        evolveLevel: 5,
        evolveName: '猩红剑幕'
    },
    MAGIC_WAND: {
        id: 'magic_wand',
        name: '灵能追踪弹',
        icon: '🔮',
        description: '发射追踪最近妖灵的紫晶法球。满级进化：星辰三连暴击。',
        baseDamage: 15,
        baseCooldown: 1.2,
        baseRange: 320,
        projectileCount: 1,
        piercing: false,
        type: 'projectile',
        speed: 420,
        homing: true,
        evolveLevel: 5,
        evolveName: '星辰暴雨'
    },
    KNIFE: {
        id: 'knife',
        name: '激光飞刃',
        icon: '🗡️',
        description: '向前高速射出穿透青光飞刃。满级进化：五刃扇舞（+10%暴击）。',
        baseDamage: 12,
        baseCooldown: 0.4,
        baseRange: 420,
        projectileCount: 1,
        piercing: true,
        type: 'projectile',
        speed: 620,
        evolveLevel: 5,
        evolveName: '千刃扇舞',
        evolveBonusCrit: 0.1
    },
    ORBIT: {
        id: 'orbit',
        name: '环绕星刃',
        icon: '💫',
        description: '召唤青蓝光剑环身飞旋斩妖。满级进化：双环星刃（增伤+10%）。',
        baseDamage: 16,
        baseCooldown: 0.4,
        baseRange: 120,
        projectileCount: 2,
        piercing: true,
        type: 'orbit',
        evolveLevel: 5,
        evolveName: '双环星刃',
        evolveDamageMult: 1.1
    },
    LIGHTNING: {
        id: 'lightning',
        name: '九霄天雷',
        icon: '⚡',
        description: '劈落高伤青雷，3级起连锁弹射。满级进化：雷暴天谴（+15%暴击）。',
        baseDamage: 35,
        baseCooldown: 3.0,
        baseRange: 420,
        piercing: true,
        type: 'instant',
        chain: true,
        chainCount: 3,
        evolveLevel: 5,
        evolveName: '雷暴天谴',
        evolveBonusCrit: 0.15
    },
    MINE: {
        id: 'mine',
        name: '脉冲震荡雷',
        icon: '💣',
        description: '布下延迟起爆的高能爆雷。满级进化：连环集束爆雷。',
        baseDamage: 45,
        baseCooldown: 2.2,
        baseRange: 100,
        projectileCount: 1,
        piercing: true,
        type: 'mine',
        fuse: 1.2,
        evolveLevel: 5,
        evolveName: '连环爆雷'
    },
    GARLIC: {
        id: 'garlic',
        name: '星阵剑域',
        icon: '🌀',
        description: '在猫侠周身展开青光剑气领域，持续灼杀靠近的妖灵。',
        baseDamage: 5,
        baseCooldown: 0.2,
        baseRange: 110,
        piercing: true,
        type: 'aura',
        continuous: true
    },
    FROST_NOVA: {
        id: 'frost_nova',
        name: '极寒新星',
        icon: '❄️',
        description: '爆发扩散寒霜冲击波并大幅减速妖群。满级进化：冰魄双环。',
        baseDamage: 28,
        baseCooldown: 3.2,
        baseRange: 200,
        projectileCount: 1,
        piercing: true,
        type: 'nova',
        slowPct: 0.5,
        slowDuration: 1.2,
        evolveLevel: 5,
        evolveName: '冰魄双环'
    },
    SOUL_DRAIN: {
        id: 'soul_drain',
        name: '赤霄吸魂链',
        icon: '🩸',
        description: '发射血色能量束锁定最近妖灵并持续吸血。满级进化：双链汲魂。',
        baseDamage: 8,
        baseCooldown: 0.25,
        baseRange: 260,
        projectileCount: 1,
        piercing: true,
        type: 'drain',
        lifestealPct: 0.25,
        evolveLevel: 5,
        evolveName: '双链汲魂'
    },
    BOOMERANG: {
        id: 'boomerang',
        name: '黄金星轮',
        icon: '🪃',
        description: '掷出穿透全场的回旋星轮再飞回手中。满级进化：双月星轮。',
        baseDamage: 18,
        baseCooldown: 1.1,
        baseRange: 340,
        projectileCount: 1,
        piercing: true,
        type: 'projectile',
        speed: 380,
        boomerang: true,
        evolveLevel: 5,
        evolveName: '双月星轮',
        evolveCooldownMult: 0.95
    },
    RETRO_BLASTER: {
        id: 'retro_blaster',
        name: '像素光束炮',
        icon: '👾',
        description: '隐藏彩蛋武器！高速发射双道穿透霓虹光束。满级进化：像素风暴。',
        baseDamage: 14,
        baseCooldown: 0.5,
        baseRange: 480,
        projectileCount: 2,
        piercing: true,
        type: 'projectile',
        speed: 700,
        evolveLevel: 5,
        evolveName: '像素风暴'
    }
};

export const PASSIVES = {
    MAX_HP: {
        id: 'max_hp',
        name: '灵猫心核',
        icon: '❤️',
        description: '生命上限 +20%',
        effect: { maxHpMult: 0.2 }
    },
    RECOVERY: {
        id: 'recovery',
        name: '纳米自愈',
        icon: '💚',
        description: '每秒恢复 +0.5 生命',
        effect: { hpRegen: 0.5 }
    },
    ARMOR: {
        id: 'armor',
        name: '玄铁护甲',
        icon: '🛡️',
        description: '受到伤害固定 -1',
        effect: { armor: 1 }
    },
    MOVESPEED: {
        id: 'movespeed',
        name: '疾风猫步',
        icon: '👟',
        description: '移动速度 +10%',
        effect: { speedMult: 0.1 }
    },
    MIGHT: {
        id: 'might',
        name: '星刃增幅',
        icon: '💪',
        description: '全武器伤害 +10%',
        effect: { damageMult: 0.1 }
    },
    AREA: {
        id: 'area',
        name: '广域星环',
        icon: '📏',
        description: '攻击范围 +10%',
        effect: { areaMult: 0.1 }
    },
    COOLDOWN: {
        id: 'cooldown',
        name: '超频核心',
        icon: '⏱️',
        description: '攻击频率 +8%',
        effect: { cooldownMult: -0.08 }
    },
    MAGNET: {
        id: 'magnet',
        name: '引力磁环',
        icon: '🧲',
        description: '星晶拾取范围 +25%',
        effect: { magnetMult: 0.25 }
    },
    GROWTH: {
        id: 'growth',
        name: '灵气涌动',
        icon: '📈',
        description: '经验获取 +10%',
        effect: { expMult: 0.1 }
    },
    LUCK: {
        id: 'luck',
        name: '招财猫运',
        icon: '🍀',
        description: '暴击率 +5%',
        effect: { critChance: 0.05 }
    },
    DODGE: {
        id: 'dodge',
        name: '幻影身法',
        icon: '💨',
        description: '闪避概率 +5%',
        effect: { dodgeChance: 0.05 }
    },
    MAGNET_PLUS: {
        id: 'magnet_plus',
        name: '星涡强磁',
        icon: '🧲',
        description: '星晶拾取范围 +35%',
        effect: { magnetMult: 0.35 }
    },
    DAMAGE_REDUCTION: {
        id: 'damage_reduction',
        name: '赛博壁垒',
        icon: '🛡️',
        description: '受到伤害降低 8%',
        effect: { damageReduction: 0.08 }
    }
};

// ---------------------------------------------------------------------------
// Enemies
// Five distinct archetypes + legacy types kept for backwards compat.
// New archetype flags (all optional):
//   ranged:     fires projectiles at the player
//   splitter:   on death, spawns splitChildren × ENEMIES.splitInto
//   dasher:     charges forward in short bursts
//   shielded:   takes reduced damage until shield breaks
// ---------------------------------------------------------------------------
export const ENEMIES = {
    BAT: {
        id: 'bat',
        name: 'Bat',
        archetype: 'chaser',
        hp: 15,
        speed: 110,
        damage: 10,
        exp: 10,
        color: '#8844ff',
        size: 12
    },
    ZOMBIE: {
        id: 'zombie',
        name: 'Zombie',
        archetype: 'chaser',
        hp: 30,
        speed: 70,
        damage: 15,
        exp: 15,
        color: '#44aa44',
        size: 18
    },
    SKELETON: {
        id: 'skeleton',
        name: 'Skeleton',
        archetype: 'chaser',
        hp: 25,
        speed: 95,
        damage: 12,
        exp: 12,
        color: '#dddddd',
        size: 14
    },
    WOLF: {
        id: 'wolf',
        name: 'Dire Wolf',
        archetype: 'dasher',
        dasher: true,
        dashSpeed: 320,
        dashInterval: 3.5,
        dashDuration: 0.6,
        hp: 40,
        speed: 150,
        damage: 20,
        exp: 20,
        color: '#aa6644',
        size: 16
    },
    GOLEM: {
        id: 'golem',
        name: 'Golem',
        archetype: 'shielded',
        shielded: true,
        shieldHp: 60,
        damageReduction: 0.5,
        hp: 120,
        speed: 45,
        damage: 30,
        exp: 50,
        color: '#888888',
        size: 28
    },
    GHOST: {
        id: 'ghost',
        name: 'Ghost',
        archetype: 'chaser',
        hp: 20,
        speed: 130,
        damage: 18,
        exp: 18,
        color: '#88ccff',
        size: 15,
        ghost: true
    },
    // --- New archetypes --------------------------------------------------
    MAGE: {
        id: 'mage',
        name: 'Cultist',
        archetype: 'ranged',
        ranged: true,
        firingRange: 360,
        keepDistance: 260,
        projectileSpeed: 220,
        projectileDamage: 14,
        fireCooldown: 2.4,
        hp: 28,
        speed: 70,
        damage: 8,
        exp: 22,
        color: '#cc44cc',
        size: 14
    },
    SLIME: {
        id: 'slime',
        name: 'Slime',
        archetype: 'splitter',
        splitter: true,
        splitCount: 2,
        hp: 55,
        speed: 65,
        damage: 14,
        exp: 24,
        color: '#33cc88',
        size: 20
    },
    SLIMELING: {
        id: 'slimeling',
        name: 'Slimeling',
        archetype: 'chaser',
        hp: 18,
        speed: 105,
        damage: 8,
        exp: 6,
        color: '#66ddaa',
        size: 10
    },
    // --- v2.4 additions: bomber (self-destructs) + illusionist (clone) ---
    BOMBER: {
        id: 'bomber',
        name: 'Bomber',
        archetype: 'bomber',
        bomber: true,
        fuseRange: 80, // begins countdown when within this distance
        fuseTime: 1.4, // seconds before detonation
        blastRadius: 120,
        blastDamage: 40,
        hp: 35,
        speed: 120,
        damage: 10,
        exp: 28,
        color: '#ff6644',
        size: 14
    },
    ILLUSIONIST: {
        id: 'illusionist',
        name: 'Illusionist',
        archetype: 'illusionist',
        illusionist: true,
        cloneCooldown: 5.5,
        cloneCount: 2,
        hp: 42,
        speed: 95,
        damage: 12,
        exp: 30,
        color: '#cc88ff',
        size: 15
    }
};

// Splitter produces this type (lookup by id to avoid circular assignment).
ENEMIES.SLIME.splitInto = 'slimeling';

// ---------------------------------------------------------------------------
// Bosses
// Mid-boss at 5:00, final boss at 10:00 (default). Each has a signature ability.
// ---------------------------------------------------------------------------
export const BOSSES = {
    REAPER: {
        id: 'reaper',
        name: 'The Reaper',
        hp: 2500,
        speed: 80,
        damage: 40,
        exp: 500,
        color: '#220033',
        size: 48,
        boss: true,
        ability: 'summon',
        spawnAt: 300 // 5 minutes
    },
    VOID_LORD: {
        id: 'void_lord',
        name: 'Void Lord',
        hp: 6000,
        speed: 60,
        damage: 60,
        exp: 1200,
        color: '#550077',
        size: 64,
        boss: true,
        ability: 'charge',
        spawnAt: 600 // 10 minutes
    },
    // --- v2.4 mid/late bosses --------------------------------------------
    NECROMANCER: {
        id: 'necromancer',
        name: 'Necromancer',
        hp: 4200,
        speed: 70,
        damage: 50,
        exp: 850,
        color: '#3a1a4a',
        size: 54,
        boss: true,
        ability: 'summon',
        spawnAt: 450 // 7:30
    },
    CHRONO_LICH: {
        id: 'chrono_lich',
        name: 'Chrono Lich',
        hp: 10000,
        speed: 55,
        damage: 75,
        exp: 2000,
        color: '#0b2a4a',
        size: 72,
        boss: true,
        ability: 'charge',
        spawnAt: 720 // 12:00
    },
    // --- iter-14 tundra final boss ---------------------------------------
    // IceQueen is a frost-palette variant of the 10-minute boss. The tundra
    // stage swaps her in for VoidLord via `bossOverrides`; on other stages she
    // never auto-spawns. Listed here so the boss list, daily-mode replays and
    // achievement registry can reference her by id without a special case.
    ICE_QUEEN: {
        id: 'ice_queen',
        name: 'The Ice Queen',
        hp: 6200,
        speed: 55,
        damage: 60,
        exp: 1300,
        color: '#88ccff',
        size: 66,
        boss: true,
        ability: 'charge',
        // Listed at 660 to keep the BOSSES timeline strictly ascending
        // (Reaper 300 < Necro 450 < VoidLord 600 < IceQueen 660 < ChronoLich
        // 720). Tundra's `bossOverrides` swaps her into VoidLord's 600 slot
        // at runtime; this raw value is never read on tundra (the override
        // path uses the source boss's spawnAt + offset).
        spawnAt: 660,
        iceQueen: true // visual flag, read by entities renderer for frost halo
    }
};

// ---------------------------------------------------------------------------
// Wave director: each entry is a window [from, to) (seconds) listing the pool
// of enemies that may spawn, plus a spawn-rate multiplier. The director falls
// back to the final entry once gameTime exceeds the last window.
// ---------------------------------------------------------------------------
export const WAVES = [
    { from: 0, to: 30, pool: ['bat', 'zombie'], spawnMult: 1.0, label: 'Opening' },
    { from: 30, to: 60, pool: ['bat', 'zombie', 'skeleton'], spawnMult: 1.1, label: 'Wave 2' },
    {
        from: 60,
        to: 90,
        pool: ['zombie', 'skeleton', 'mage'],
        spawnMult: 1.15,
        label: 'Cultists'
    },
    {
        from: 90,
        to: 120,
        pool: ['skeleton', 'wolf', 'ghost', 'mage'],
        spawnMult: 1.2,
        label: 'Pack'
    },
    {
        from: 120,
        to: 180,
        pool: ['wolf', 'ghost', 'slime', 'mage', 'bomber'],
        spawnMult: 1.3,
        label: 'Splitters'
    },
    {
        from: 180,
        to: 240,
        pool: ['wolf', 'golem', 'ghost', 'slime', 'bomber'],
        spawnMult: 1.4,
        label: 'Vanguard'
    },
    {
        from: 240,
        to: 300,
        pool: ['golem', 'ghost', 'slime', 'mage', 'illusionist'],
        spawnMult: 1.5,
        label: 'Pressure'
    },
    {
        from: 300,
        to: 420,
        pool: ['wolf', 'golem', 'ghost', 'slime', 'mage', 'bomber', 'illusionist'],
        spawnMult: 1.6,
        label: 'Post-Reaper'
    },
    {
        from: 420,
        to: 600,
        pool: ['golem', 'slime', 'mage', 'ghost', 'wolf', 'illusionist'],
        spawnMult: 1.75,
        label: 'Escalation'
    },
    {
        from: 600,
        to: Infinity,
        pool: ['golem', 'slime', 'mage', 'ghost', 'wolf', 'skeleton', 'bomber', 'illusionist'],
        spawnMult: 2.0,
        label: 'Endgame'
    }
];

// ---------------------------------------------------------------------------
// Achievements: condition evaluated at end-of-run + continuously in-game.
// `check(ctx)` returns true when unlocked. `ctx` = { game, run }
// ---------------------------------------------------------------------------
export const ACHIEVEMENTS = [
    {
        id: 'first_blood',
        name: 'First Blood',
        icon: '🗡️',
        description: 'Defeat your first foe.',
        check: (c) => c.game.kills >= 1
    },
    {
        id: 'slayer_100',
        name: 'Centurion',
        icon: '🎯',
        description: 'Defeat 100 foes in a single run.',
        check: (c) => c.game.kills >= 100
    },
    {
        id: 'slayer_1000',
        name: 'Legion Breaker',
        icon: '🏆',
        description: 'Defeat 1000 foes in a single run.',
        check: (c) => c.game.kills >= 1000
    },
    {
        id: 'boss_slayer',
        name: 'Reaper Down',
        icon: '☠️',
        description: 'Defeat the Reaper mid-boss.',
        check: (c) => !!c.run.bossesDefeated?.reaper
    },
    {
        id: 'void_breaker',
        name: 'Void Breaker',
        icon: '🌌',
        description: 'Defeat the Void Lord.',
        check: (c) => !!c.run.bossesDefeated?.void_lord
    },
    {
        id: 'survive_5min',
        name: 'Five-Minute Flame',
        icon: '⏱️',
        description: 'Survive 5 minutes.',
        check: (c) => c.game.gameTime >= 300
    },
    {
        id: 'survive_10min',
        name: 'Ten-Minute Titan',
        icon: '🔥',
        description: 'Survive 10 minutes.',
        check: (c) => c.game.gameTime >= 600
    },
    {
        id: 'survive_15min',
        name: 'Quarter Hour',
        icon: '⌛',
        description: 'Survive 15 minutes.',
        check: (c) => c.game.gameTime >= 900
    },
    {
        id: 'weapon_max',
        name: 'Mastery',
        icon: '🌟',
        description: 'Reach max level on any weapon.',
        check: (c) => !!c.run.maxedWeapon
    },
    {
        id: 'untouchable',
        name: 'Untouchable',
        icon: '🛡️',
        description: 'Avoid damage for 60 straight seconds.',
        check: (c) => (c.run.longestUnhit || 0) >= 60
    },
    {
        id: 'xp_hoarder',
        name: 'XP Hoarder',
        icon: '💎',
        description: 'Collect 100 XP orbs in a run.',
        check: (c) => (c.run.orbsCollected || 0) >= 100
    },
    {
        id: 'level_20',
        name: 'High Roller',
        icon: '📈',
        description: 'Reach hero level 20.',
        check: (c) => c.game.player?.level >= 20
    },
    // --- v2.4 additions ---------------------------------------------------
    {
        id: 'speed_demon',
        name: 'Speed Demon',
        icon: '💨',
        description: 'Defeat the Void Lord in under 5 minutes of real time.',
        check: (c) =>
            !!c.run.bossesDefeated?.void_lord && (c.run.realSecondsToVoidLord || Infinity) < 300
    },
    {
        id: 'no_hit_boss',
        name: 'Flawless Duel',
        icon: '🕊️',
        description: 'Defeat any boss without taking damage during the fight.',
        check: (c) => !!c.run.noHitBoss
    },
    {
        id: 'max_all',
        name: 'Max All',
        icon: '👑',
        description: 'Reach max level on every weapon slot in a single run.',
        check: (c) => (c.run.maxedWeaponCount || 0) >= 6
    },
    {
        id: 'early_evolve',
        name: 'Early Evolve',
        icon: '🔮',
        description: 'Evolve a weapon before the 7-minute mark.',
        check: (c) => !!c.run.evolvedBefore?.sevenMin
    },
    {
        id: 'triple_build',
        name: 'Triple Threat',
        icon: '🎲',
        description: 'Finish 3 distinct weapon-composition runs (lifetime).',
        check: (c) => (c.game.save?.totals?.uniqueBuilds || 0) >= 3
    },
    {
        id: 'zen_5min',
        name: 'Zen Walker',
        icon: '🧘',
        description: 'Survive 5 minutes without picking up a single passive.',
        check: (c) => c.game.gameTime >= 300 && (c.run.passivesPicked || 0) === 0
    },
    // --- iter-20: hidden / easter-egg achievements ------------------------
    // These three are intentionally undocumented in the gallery's tooltip
    // copy until they're earned (the UI reveals them once unlocked). Their
    // `hidden: true` flag is read by ui.js to gate the description preview.
    {
        id: 'konami_code',
        name: 'Konami Code',
        icon: '🎮',
        description: 'Found the legendary cheat. Unlocks the Retro Blaster.',
        hidden: true,
        check: (c) => !!c.run.konamiCode
    },
    {
        id: 'speedrun_plus',
        name: 'Speedrunner Plus',
        icon: '⚡',
        description:
            'Cleared a major boss in under 5 minutes of real time. Unlocks a sprite trail.',
        hidden: true,
        // The tracker sets `run.fastBossClear` whenever any boss falls in
        // under 300 wall-clock seconds. Reaper on the Crypt stage (4:00
        // spawn) is the only viable path; on Forest it's intentionally
        // unreachable without pause-abuse, which the speedrun anchor
        // already filters out.
        check: (c) => !!c.run.fastBossClear
    },
    {
        id: 'pacifist_provoked',
        name: 'Pacifist Provoked',
        icon: '🕊️',
        description:
            'Survived 60 seconds with zero kills — let the world do the work. Unlocks a special boss title.',
        hidden: true,
        check: (c) => (c.run.pacifistTimer || 0) >= 60 && c.game.kills === 0
    }
];

// ---------------------------------------------------------------------------
// Unlocks: achievement id → weapon id granted as starter-weapon option.
// ---------------------------------------------------------------------------
export const UNLOCKS = {
    first_blood: { weapon: 'magic_wand' },
    slayer_100: { weapon: 'knife' },
    survive_5min: { weapon: 'orbit' },
    boss_slayer: { weapon: 'lightning' },
    survive_10min: { weapon: 'mine' },
    // v2.4 unlocks
    survive_15min: { weapon: 'boomerang' },
    void_breaker: { weapon: 'frost_nova' },
    speed_demon: { weapon: 'soul_drain' },
    // iter-20: easter-egg unlocks. Konami grants a starter weapon, the
    // other two unlock cosmetic flags consumed by the renderer / UI but
    // are still surfaced as standard UNLOCKS entries so the achievement
    // gallery can show their reward chip consistently.
    konami_code: { weapon: 'retro_blaster' },
    speedrun_plus: { cosmetic: 'sprite_trail' },
    pacifist_provoked: { cosmetic: 'boss_title_pacifist' }
};
