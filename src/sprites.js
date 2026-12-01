/**
 * @module sprites
 * @description 《星刃猫侠》双画风高阶动态渲染引擎（支持「高清立绘 + 纸片人高阶动效」与「Q 萌灵动矢量」一键切换）。
 * 核心动效融合了 2D 动作肉鸽手感设计经验：
 * - 奔跑踏步 Squash & Stretch（腾空拉长 / 落地压扁 / 左右踏步摇摆）
 * - 出刀挥砍冲斩动作（Attack Lunge & Recoil）
 * - 惯性延迟赤红飘带（Follow-Through Scarf Ribbon）
 * - 怪物分物种差异化动作（振翅脉动 / 果冻高跳 / 踏步晃动 / 冲刺拉伸）+ 受击弹性挤压（Hit-Squash）
 */

const SPRITE_MANIFEST = {
    hero: './assets/sprites/hero-cat.png',
    bat: './assets/sprites/enemy-bat.png',
    zombie: './assets/sprites/enemy-slime.png',
    slime: './assets/sprites/enemy-slime.png',
    slimeling: './assets/sprites/enemy-slime.png',
    skeleton: './assets/sprites/enemy-skeleton.png',
    wolf: './assets/sprites/enemy-wolf.png',
    golem: './assets/sprites/enemy-golem.png',
    mage: './assets/sprites/enemy-mage.png',
    ghost: './assets/sprites/enemy-ghost.png',
    bomber: './assets/sprites/enemy-bomber.png',
    illusionist: './assets/sprites/enemy-illusionist.png',
    boss: './assets/sprites/boss-reaper.png',
    lantern: './assets/sprites/prop-lantern.png',
    bamboo: './assets/sprites/prop-bamboo.png',
    tileBamboo: './assets/sprites/tile-bamboo.png'
};

/** @type {Map<string, HTMLImageElement>} */
const loadedImages = new Map();
/** @type {Map<string, HTMLCanvasElement>} */
const whiteFlashCache = new Map();
let bambooTilePattern = null;
let initialized = false;
let artStyle = 'hd'; // 'hd' | 'cute'

export function setArtStyle(style) {
    artStyle = style === 'cute' ? 'cute' : 'hd';
}

export function getArtStyle() {
    return artStyle;
}

export function getHeroSpriteImage() {
    ensurePreload();
    return artStyle === 'hd' ? loadedImages.get('hero') || null : null;
}

function ensurePreload() {
    if (initialized || typeof Image === 'undefined') return;
    initialized = true;

    const urlMap = new Map();
    for (const [key, url] of Object.entries(SPRITE_MANIFEST)) {
        let img = urlMap.get(url);
        if (!img) {
            img = new Image();
            img.decoding = 'async';
            img.src = url;
            urlMap.set(url, img);
        }
        const assign = () => {
            if (img.naturalWidth > 0) {
                loadedImages.set(key, img);
                if (key === 'tileBamboo') bambooTilePattern = null;
            }
        };
        if (img.complete && img.naturalWidth > 0) {
            assign();
        } else {
            img.addEventListener('load', assign, { once: true });
        }
    }
}

function drawSpriteAspect(ctx, img, maxSide, yAnchorRatio = 0.56) {
    const nw = img.naturalWidth || img.width || 1;
    const nh = img.naturalHeight || img.height || 1;
    const scale = maxSide / Math.max(nw, nh);
    const dw = nw * scale;
    const dh = nh * scale;
    ctx.drawImage(img, -dw / 2, -dh * yAnchorRatio, dw, dh);
}

function getWhiteSilhouette(key, img) {
    const cached = whiteFlashCache.get(key);
    if (cached) return cached;
    if (typeof document === 'undefined') return null;

    const nw = img.naturalWidth || 128;
    const nh = img.naturalHeight || 128;
    const maxDim = 128;
    const scale = maxDim / Math.max(nw, nh);
    const w = Math.max(1, Math.round(nw * scale));
    const h = Math.max(1, Math.round(nh * scale));
    const off = document.createElement('canvas');
    off.width = w;
    off.height = h;
    const c = off.getContext('2d');
    if (!c) return null;
    c.drawImage(img, 0, 0, w, h);
    c.globalCompositeOperation = 'source-in';
    c.fillStyle = '#ffffff';
    c.fillRect(0, 0, w, h);
    whiteFlashCache.set(key, off);
    return off;
}

ensurePreload();

/**
 * 绘制主角「星刃猫侠」（高阶 Squash & Stretch 步态 + 出刀前倾 + 飘动惯性围巾 + 双画风支持）
 */
export function renderCatHero(ctx, player, nowMs = performance.now()) {
    ensurePreload();
    const t = nowMs / 1000;
    const facing = player.facingX < 0 ? -1 : 1;
    const moving = !!player.isMoving;
    const dashing = (player.dashAnimTimer || 0) > 0;
    const attacking = (player.attackAnimTimer || 0) > 0;
    const r = player.size || 16;

    // 奔跑踏步周期（明显的 Brotato / Hades 级弹性跃动）
    const stride = t * 14.5;
    const hop = moving ? Math.abs(Math.sin(stride)) : 0;
    const bob = dashing ? -4 : moving ? -hop * 9.5 : Math.sin(t * 4) * 2.2;
    const walkTilt = moving ? Math.sin(stride) * 0.17 + 0.08 : Math.sin(t * 2.5) * 0.03;

    // Squash & Stretch：落地压扁、腾空拉长、冲刺水平拉伸、挥砍蓄力前冲
    let sx = 1;
    let sy = 1;
    if (dashing) {
        sx = 1.28;
        sy = 0.8;
    } else if (attacking) {
        const ap = (player.attackAnimTimer || 0) / 0.22;
        sx = 1 + ap * 0.22;
        sy = 1 - ap * 0.12;
    } else if (moving) {
        // hop 接近 0 是落地瞬间（压扁），接近 1 是腾空最高点（拉长）
        const stretch = (hop - 0.5) * 0.24;
        sx = 1 - stretch;
        sy = 1 + stretch;
    } else {
        const breath = Math.sin(t * 4) * 0.04;
        sx = 1 - breath;
        sy = 1 + breath;
    }

    const lungeOffset = attacking ? ((player.attackAnimTimer || 0) / 0.22) * 9 : 0;
    const strobe = player.invincible
        ? Math.floor(nowMs / 55) % 2 === 0
            ? 0.45
            : 1
        : 1;

    ctx.save();
    ctx.globalAlpha = strobe;

    // 1. 脚下双环赛博星阵（随移动微微缩放）
    ctx.save();
    ctx.translate(player.x, player.y + r * 0.95);
    ctx.scale(1, 0.42);
    ctx.rotate(t * (dashing ? 5.5 : 1.6));
    ctx.strokeStyle = dashing ? 'rgba(253, 224, 71, 0.85)' : 'rgba(34, 211, 238, 0.52)';
    ctx.lineWidth = dashing ? 3 : 2;
    ctx.beginPath();
    ctx.arc(0, 0, r * (1.7 - hop * 0.18), 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(244, 63, 94, 0.42)';
    ctx.setLineDash([7, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, r * 2.15, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // 2. 圣域剑气护盾（星阵剑域）
    const garlic = player.weapons?.find((w) => w.id === 'garlic');
    if (garlic) {
        const range = garlic.getRange(player);
        ctx.save();
        ctx.translate(player.x, player.y);
        const auraGrad = ctx.createRadialGradient(0, 0, range * 0.35, 0, 0, range);
        auraGrad.addColorStop(0, 'rgba(0, 245, 212, 0.02)');
        auraGrad.addColorStop(0.84, 'rgba(0, 245, 212, 0.14)');
        auraGrad.addColorStop(1, 'rgba(0, 245, 212, 0.42)');
        ctx.fillStyle = auraGrad;
        ctx.beginPath();
        ctx.arc(0, 0, range, 0, Math.PI * 2);
        ctx.fill();

        ctx.rotate(t * 2.0);
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.62)';
        ctx.lineWidth = 2;
        ctx.setLineDash([12, 8]);
        ctx.beginPath();
        ctx.arc(0, 0, range, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
    }

    // 3. 惯性延迟飘动赤红赛博丝带（给高清立绘也叠一层活灵活现的飘带！）
    ctx.save();
    ctx.translate(player.x, player.y + bob);
    ctx.scale(facing, 1);
    const wave1 = Math.sin(t * (moving ? 18 : 6.5)) * (moving ? 7 : 3);
    const wave2 = Math.cos(t * (moving ? 18 : 6.5) - 1.1) * (moving ? 9 : 4);
    ctx.strokeStyle = '#f43f5e';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-6, -4);
    ctx.quadraticCurveTo(-22, -8 + wave1, -38 - (moving ? 10 : 0), -2 + wave2);
    ctx.stroke();
    ctx.strokeStyle = '#fda4af';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();

    // 4. 英雄本体（锚点在脚底附近，做真实落地压扁变形）
    const heroImg = artStyle === 'hd' ? loadedImages.get('hero') : null;
    ctx.translate(player.x + facing * lungeOffset, player.y + bob);
    ctx.scale(facing * sx, sy);
    ctx.rotate(walkTilt + (attacking ? 0.16 : 0));

    // 背后氛围霓虹光晕
    const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, r * 2.5);
    glow.addColorStop(0, dashing ? 'rgba(253, 224, 71, 0.45)' : 'rgba(34, 211, 238, 0.34)');
    glow.addColorStop(0.55, 'rgba(244, 63, 94, 0.14)');
    glow.addColorStop(1, 'rgba(34, 211, 238, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, r * 2.5, 0, Math.PI * 2);
    ctx.fill();

    if (heroImg) {
        drawSpriteAspect(ctx, heroImg, r * 4.8, 0.56);
    } else {
        drawCuteCatVector(ctx, r, t, moving, attacking);
    }

    ctx.restore();
}

function drawCuteCatVector(ctx, r, t, moving, attacking) {
    // 身体战甲
    ctx.fillStyle = '#1e1b4b';
    ctx.beginPath();
    ctx.roundRect(-r * 0.65, 1, r * 1.3, r * 0.96, 6);
    ctx.fill();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // 胸口核心菱形
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.lineTo(4.5, 8.5);
    ctx.lineTo(0, 13);
    ctx.lineTo(-4.5, 8.5);
    ctx.closePath();
    ctx.fill();

    // Q萌暗银黑猫头
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.arc(0, -r * 0.34, r * 0.78, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // 双尖猫耳（会随奔跑轻微抖动）
    const earTwitch = moving ? Math.sin(t * 16) * 2 : 0;
    for (const sign of [-1, 1]) {
        ctx.fillStyle = '#475569';
        ctx.beginPath();
        ctx.moveTo(sign * r * 0.22, -r * 0.92);
        ctx.lineTo(sign * r * 0.82, -r * 1.56 + earTwitch);
        ctx.lineTo(sign * r * 0.82, -r * 0.62);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = '#fb7185';
        ctx.beginPath();
        ctx.moveTo(sign * r * 0.36, -r * 0.88);
        ctx.lineTo(sign * r * 0.7, -r * 1.28 + earTwitch);
        ctx.lineTo(sign * r * 0.7, -r * 0.72);
        ctx.closePath();
        ctx.fill();
    }

    // 发光青蓝护目镜
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(-r * 0.58, -r * 0.6, r * 1.28, r * 0.46, 4);
    ctx.fill();
    ctx.fillStyle = '#22d3ee';
    ctx.beginPath();
    ctx.roundRect(-r * 0.48, -r * 0.52, r * 1.08, r * 0.3, 3);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(1, -r * 0.5, 4, r * 0.26);

    // 围巾领结
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.roundRect(-r * 0.66, r * 0.08, r * 1.32, r * 0.28, 4);
    ctx.fill();

    // 手持发光星刃（挥砍时大角度劈出！）
    ctx.save();
    ctx.translate(r * 0.58, 5);
    ctx.rotate(attacking ? 1.15 : -0.35 + Math.sin(t * 6) * 0.08);
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 3.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(18, -12);
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();
}

/**
 * 各类赛博妖灵敌人与 Boss（差异化高阶动效 + 受击弹性挤压 Hit-Squash + 双画风切换）
 */
export function renderStyledEnemy(ctx, enemy, nowMs = performance.now()) {
    ensurePreload();
    const t = nowMs / 1000;
    const r = enemy.size || 14;
    const id = enemy.id || enemy.type?.id || 'bat';
    const isHit = enemy.flashTimer > 0;
    const isSlowed = enemy.slowTimer > 0;
    const hitSquash = enemy.hitSquash || 0;
    const spriteKey = enemy.boss ? 'boss' : loadedImages.has(id) ? id : 'zombie';
    const img = artStyle === 'hd' ? loadedImages.get(spriteKey) : null;

    ctx.save();
    ctx.translate(enemy.x, enemy.y);

    // 自爆怪引信扩张警示圈
    if (enemy.bomber && enemy.fuseArmed) {
        const ratio = Math.min(1, (enemy.fuseTimer || 0) / (enemy.type?.fuseTime || 1.4));
        ctx.fillStyle = `rgba(239, 68, 68, ${0.14 + ratio * 0.28})`;
        ctx.beginPath();
        ctx.arc(0, 0, (enemy.type?.blastRadius || 120) * ratio, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(248, 113, 113, 0.9)';
        ctx.lineWidth = 2;
        ctx.stroke();
    }

    // Boss 双层旋转魔法阵底座
    if (enemy.boss) {
        const isIce = !!enemy.type?.iceQueen;
        const accent = isIce ? '#67e8f9' : '#f43f5e';
        const subAccent = isIce ? '#e0f2fe' : '#c084fc';
        ctx.save();
        ctx.rotate(t * 1.1);
        ctx.strokeStyle = accent;
        ctx.lineWidth = 3;
        ctx.setLineDash([14, 10]);
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.35, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();

        ctx.save();
        ctx.rotate(-t * 1.4);
        ctx.strokeStyle = subAccent;
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
            const a = (i * Math.PI) / 3;
            const px = Math.cos(a) * (r * 1.55);
            const py = Math.sin(a) * (r * 1.55);
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
    }

    // 差异化物种动效参数
    const seed = ((enemy._animSeed ??= Math.random() * Math.PI * 2));
    let bob = 0;
    let sx = 1;
    let sy = 1;
    let rot = 0;

    if (id === 'bat') {
        // 机械蝠：高频振翅横向脉动 + 波浪俯冲
        const flap = Math.sin(t * 21 + seed);
        bob = Math.sin(t * 7 + seed) * 6;
        sx = 1 + flap * 0.18;
        sy = 1 - flap * 0.08;
        rot = Math.cos(t * 7 + seed) * 0.12;
    } else if (id === 'zombie' || id === 'slime' || id === 'slimeling') {
        // 故障史莱姆：强弹力 Q 弹果冻一蹦一跳
        const hop = Math.abs(Math.sin(t * 7.5 + seed));
        bob = -hop * 10;
        const s = (hop - 0.5) * 0.34;
        sx = 1 - s;
        sy = 1 + s;
    } else if (id === 'wolf') {
        // 妖狼：疾跑前扑，冲刺时夸张拉伸
        const run = Math.sin(t * 15 + seed);
        bob = -Math.abs(run) * 6;
        sx = enemy.dashActive > 0 ? 1.32 : 1 + run * 0.08;
        sy = enemy.dashActive > 0 ? 0.78 : 1 - run * 0.08;
        rot = enemy.dashActive > 0 ? 0.16 : run * 0.1;
    } else if (id === 'ghost' || id === 'mage' || enemy.boss) {
        // 浮空系：优雅悬浮摇曳
        bob = Math.sin(t * 4.5 + seed) * 5.5;
        rot = Math.sin(t * 3 + seed) * 0.07;
    } else if (id === 'bomber') {
        // 自爆雷：滚动脉冲膨胀
        const pulse = Math.sin(t * (enemy.fuseArmed ? 28 : 10) + seed) * (enemy.fuseArmed ? 0.18 : 0.07);
        sx = 1 + pulse;
        sy = 1 + pulse;
    } else {
        // 骷髅机兵 / 重装巨傀 / 幻狐：踏步左右摇摆
        const step = Math.sin(t * 10 + seed);
        bob = -Math.abs(step) * 5;
        rot = step * 0.13;
    }

    // 叠加受击瞬间弹性压扁（Hit-Squash）——核心打击感！
    if (hitSquash > 0) {
        sx *= 1 + hitSquash * 0.3;
        sy *= 1 - hitSquash * 0.24;
    }

    // 接地暗影（随腾空高度收缩）
    const shadowScale = Math.max(0.65, 1 + bob * 0.025);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
    ctx.beginPath();
    ctx.ellipse(0, r * 0.95, r * 0.95 * shadowScale, r * 0.34 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(0, bob);
    if (enemy.isClone) ctx.globalAlpha *= 0.62;
    const eFacing = enemy.facingX < 0 ? -1 : 1;
    ctx.scale(eFacing * sx, sy);
    ctx.rotate(rot);

    if (img) {
        const scaleMult = enemy.boss ? 3.5 : id === 'bat' ? 4.4 : id === 'wolf' ? 4.3 : id === 'golem' ? 3.3 : 3.8;
        const drawSize = r * scaleMult;
        drawSpriteAspect(ctx, img, drawSize, 0.56);

        if (isHit) {
            const white = getWhiteSilhouette(spriteKey, img);
            if (white) {
                ctx.globalAlpha = 0.88;
                drawSpriteAspect(ctx, white, drawSize, 0.56);
            }
        }
    } else {
        drawCuteEnemyVector(ctx, enemy, r, t, isHit, isSlowed);
    }
    ctx.restore();

    // 冰冻/减速霜蓝光环
    if (isSlowed) {
        ctx.strokeStyle = 'rgba(103, 232, 249, 0.85)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.15, 0, Math.PI * 2);
        ctx.stroke();
    }

    // 护盾六边形力场
    if (enemy.shielded && enemy.shieldHp > 0) {
        ctx.strokeStyle = 'rgba(103, 232, 249, 0.88)';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
            const a = (i * Math.PI) / 3 + t * 0.8;
            const px = Math.cos(a) * (r * 1.35);
            const py = Math.sin(a) * (r * 1.35);
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();
    }

    // 血条
    const pct = Math.max(0, enemy.hp / enemy.maxHp);
    if (enemy.boss || pct < 1) {
        const w = enemy.boss ? 104 : Math.max(30, r * 2.1);
        const h = enemy.boss ? 6.5 : 4;
        const yOff = -r * (enemy.boss ? 1.7 : 1.55) - 6;
        ctx.fillStyle = 'rgba(8, 10, 20, 0.85)';
        ctx.fillRect(-w / 2 - 1, yOff - 1, w + 2, h + 2);
        ctx.fillStyle = enemy.boss
            ? '#f43f5e'
            : pct > 0.5
              ? '#34d399'
              : pct > 0.25
                ? '#fbbf24'
                : '#fb7185';
        ctx.fillRect(-w / 2, yOff, w * pct, h);
    }

    ctx.restore();
}

function drawCuteEnemyVector(ctx, enemy, r, t, isHit, isSlowed) {
    const id = enemy.id || enemy.type?.id || 'bat';
    const color = isHit ? '#ffffff' : isSlowed ? '#7dd3fc' : enemy.color || '#a855f7';

    if (id === 'bat') {
        const flap = Math.sin(t * 20) * r * 0.55;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-r * 1.65, -r * 0.7 + flap);
        ctx.lineTo(-r * 1.1, r * 0.5);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(r * 1.65, -r * 0.7 + flap);
        ctx.lineTo(r * 1.1, r * 0.5);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#1e1b4b';
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.65, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ff2a85';
        ctx.beginPath();
        ctx.arc(-r * 0.24, -1, 2.5, 0, Math.PI * 2);
        ctx.arc(r * 0.24, -1, 2.5, 0, Math.PI * 2);
        ctx.fill();
        return;
    }

    // Q萌果冻怪 / 通用可爱灵体
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.05, Math.PI, 0, false);
    ctx.lineTo(r * 1.05, r * 0.58);
    ctx.quadraticCurveTo(0, r * 0.9, -r * 1.05, r * 0.58);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(-r * 0.34, 0, Math.max(2.3, r * 0.18), 0, Math.PI * 2);
    ctx.arc(r * 0.34, 0, Math.max(2.3, r * 0.18), 0, Math.PI * 2);
    ctx.fill();

    if (enemy.boss) {
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.moveTo(-r * 0.6, -r * 0.8);
        ctx.lineTo(-r * 0.8, -r * 1.35);
        ctx.lineTo(0, -r * 1.45);
        ctx.lineTo(r * 0.8, -r * 1.35);
        ctx.lineTo(r * 0.6, -r * 0.8);
        ctx.closePath();
        ctx.fill();
    }
}

export function renderStarBladeOrbit(ctx, shard) {
    ctx.save();
    ctx.translate(shard.x, shard.y);
    ctx.rotate(shard.angle + Math.PI / 2);

    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 18);
    g.addColorStop(0, 'rgba(103, 232, 249, 0.85)');
    g.addColorStop(1, 'rgba(103, 232, 249, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.moveTo(18, 0);
    ctx.lineTo(2, -5.5);
    ctx.lineTo(-14, 0);
    ctx.lineTo(2, 5.5);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#06b6d4';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();
}

export function renderStyledProjectile(ctx, proj, nowMs = performance.now()) {
    ctx.save();
    ctx.translate(proj.x, proj.y);
    ctx.rotate(proj.angle);

    switch (proj.id) {
        case 'knife':
        case 'retro_blaster': {
            const grad = ctx.createLinearGradient(-20, 0, 20, 0);
            grad.addColorStop(0, 'rgba(6, 182, 212, 0)');
            grad.addColorStop(0.5, '#22d3ee');
            grad.addColorStop(1, '#ffffff');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.moveTo(20, 0);
            ctx.lineTo(-16, -4.8);
            ctx.lineTo(-11, 0);
            ctx.lineTo(-16, 4.8);
            ctx.closePath();
            ctx.fill();
            break;
        }
        case 'magic_wand': {
            // 拖尾星芒流光
            const tail = ctx.createLinearGradient(-24, 0, 6, 0);
            tail.addColorStop(0, 'rgba(192, 132, 252, 0)');
            tail.addColorStop(1, 'rgba(192, 132, 252, 0.85)');
            ctx.strokeStyle = tail;
            ctx.lineWidth = 6;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(-24, 0);
            ctx.lineTo(0, 0);
            ctx.stroke();

            const glow = ctx.createRadialGradient(0, 0, 1, 0, 0, 14);
            glow.addColorStop(0, '#ffffff');
            glow.addColorStop(0.45, '#c084fc');
            glow.addColorStop(1, 'rgba(192, 132, 252, 0)');
            ctx.fillStyle = glow;
            ctx.beginPath();
            ctx.arc(0, 0, 14, 0, Math.PI * 2);
            ctx.fill();
            break;
        }
        case 'boomerang': {
            ctx.rotate(nowMs / 48);
            ctx.strokeStyle = '#fbbf24';
            ctx.lineWidth = 3.6;
            ctx.beginPath();
            ctx.arc(0, 0, 13, 0, Math.PI * 1.45);
            ctx.stroke();
            ctx.strokeStyle = '#fef08a';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.arc(0, 0, 8, Math.PI * 0.5, Math.PI * 1.9);
            ctx.stroke();
            break;
        }
        default: {
            const g = ctx.createRadialGradient(0, 0, 1, 0, 0, 10);
            g.addColorStop(0, '#ffffff');
            g.addColorStop(0.5, '#38bdf8');
            g.addColorStop(1, 'rgba(56, 189, 248, 0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(0, 0, 10, 0, Math.PI * 2);
            ctx.fill();
            break;
        }
    }
    ctx.restore();
}

export function renderStarCrystalOrb(ctx, orb) {
    const a = orb.life < 2 ? Math.max(0, orb.life / 2) : 1;
    const s = orb.size * 1.15;
    const isHigh = orb.value >= 25;
    const coreColor = isHigh ? '#fbbf24' : '#22d3ee';
    const glowColor = isHigh ? 'rgba(251, 191, 36, 0.62)' : 'rgba(34, 211, 238, 0.62)';

    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(orb.x, orb.y);

    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, s * 2.5);
    g.addColorStop(0, glowColor);
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, s * 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = coreColor;
    ctx.beginPath();
    ctx.moveTo(0, -s * 1.38);
    ctx.lineTo(s * 0.92, 0);
    ctx.lineTo(0, s * 1.38);
    ctx.lineTo(-s * 0.92, 0);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.72);
    ctx.lineTo(s * 0.42, 0);
    ctx.lineTo(0, s * 0.72);
    ctx.lineTo(-s * 0.42, 0);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
}

export function drawStageDecorGrid(ctx, stageId, camera, vw, vh) {
    ensurePreload();
    const cx = camera.worldX;
    const cy = camera.worldY;
    const tileImg = loadedImages.get('tileBamboo');

    ctx.save();
    if (tileImg) {
        if (!bambooTilePattern) {
            const tileOff = document.createElement('canvas');
            tileOff.width = 256;
            tileOff.height = 256;
            const tc = tileOff.getContext('2d');
            if (tc) {
                tc.drawImage(tileImg, 0, 0, 256, 256);
                bambooTilePattern = ctx.createPattern(tileOff, 'repeat');
            }
        }
        if (bambooTilePattern) {
            ctx.fillStyle = bambooTilePattern;
            ctx.fillRect(cx - 2, cy - 2, vw + 4, vh + 4);
        }
        ctx.fillStyle =
            stageId === 'crypt'
                ? 'rgba(22, 6, 38, 0.56)'
                : stageId === 'tundra'
                  ? 'rgba(14, 48, 80, 0.46)'
                  : 'rgba(8, 12, 28, 0.36)';
        ctx.fillRect(cx - 2, cy - 2, vw + 4, vh + 4);
    }

    const lanternImg = loadedImages.get('lantern');
    const bambooImg = loadedImages.get('bamboo');
    if (lanternImg || bambooImg) {
        const cell = 320;
        const startX = Math.floor(cx / cell) * cell - cell;
        const startY = Math.floor(cy / cell) * cell - cell;
        for (let gx = startX; gx <= cx + vw + cell; gx += cell) {
            for (let gy = startY; gy <= cy + vh + cell; gy += cell) {
                const h = Math.abs(((gx * 73856093) ^ (gy * 19349663)) % 100);
                if (h < 22 && lanternImg) {
                    const px = gx + 80 + ((h * 7) % 160);
                    const py = gy + 80 + ((h * 11) % 160);
                    const glow = ctx.createRadialGradient(px, py, 6, px, py, 78);
                    glow.addColorStop(
                        0,
                        stageId === 'tundra'
                            ? 'rgba(56, 189, 248, 0.24)'
                            : 'rgba(232, 121, 249, 0.24)'
                    );
                    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
                    ctx.fillStyle = glow;
                    ctx.beginPath();
                    ctx.arc(px, py, 78, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.globalAlpha = 0.85;
                    ctx.drawImage(lanternImg, px - 30, py - 34, 60, 60);
                    ctx.globalAlpha = 1;
                } else if (h >= 72 && h < 92 && bambooImg && stageId !== 'crypt') {
                    const px = gx + 60 + ((h * 9) % 180);
                    const py = gy + 60 + ((h * 13) % 180);
                    ctx.globalAlpha = 0.78;
                    ctx.drawImage(bambooImg, px - 38, py - 42, 76, 76);
                    ctx.globalAlpha = 1;
                }
            }
        }
    }

    ctx.restore();
}
