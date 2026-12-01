/**
 * @module sprites
 * @description 《星刃猫侠》高清精灵贴图 + 赛博国风动态特效渲染引擎。
 * 优先渲染由 AI 生成的高清透明 PNG 精灵（带预加载、受击纯白闪光剪影、
 * 奔跑挤压弹性、朝向翻转、无缝竹庭地砖与氛围灯笼/翠竹道具）；
 * 在资源尚未加载或无 DOM 的单元测试环境下自动平滑回退到矢量绘制。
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
                if (key === 'tileBamboo') {
                    bambooTilePattern = null; // rebuild pattern lazily
                }
            }
        };
        if (img.complete && img.naturalWidth > 0) {
            assign();
        } else {
            img.addEventListener('load', assign, { once: true });
        }
    }
}

/**
 * 等比例居中绘制精灵贴图（避免宽扁型妖狼/机械蝠被拉伸变形）
 */
function drawSpriteAspect(ctx, img, maxSide, yAnchorRatio = 0.54) {
    const nw = img.naturalWidth || img.width || 1;
    const nh = img.naturalHeight || img.height || 1;
    const scale = maxSide / Math.max(nw, nh);
    const dw = nw * scale;
    const dh = nh * scale;
    ctx.drawImage(img, -dw / 2, -dh * yAnchorRatio, dw, dh);
}

/**
 * 为受击闪白生成离屏纯白剪影缓存（保持原图宽高比）
 */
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
 * 绘制主角「星刃猫侠」（高清透明 PNG 精灵 + 奔跑弹性摇摆 + 双环星阵 + 剑气护盾）
 */
export function renderCatHero(ctx, player, nowMs = performance.now()) {
    ensurePreload();
    const t = nowMs / 1000;
    const facing = player.facingX < 0 ? -1 : 1;
    const moving = player.isMoving ? 1 : 0;
    const bob = moving ? Math.abs(Math.sin(t * 13)) * -5.5 : Math.sin(t * 3.8) * 1.8;
    const tilt = moving ? Math.sin(t * 13) * 0.065 : 0;
    const r = player.size || 16;

    const strobe = player.invincible
        ? Math.floor(nowMs / 60) % 2 === 0
            ? 0.42
            : 1
        : 1;

    ctx.save();
    ctx.globalAlpha = strobe;

    // 1. 脚下赛博星阵光环
    ctx.save();
    ctx.translate(player.x, player.y + r * 0.95);
    ctx.scale(1, 0.42);
    ctx.rotate(t * 1.5);
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.52)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.7, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(244, 63, 94, 0.42)';
    ctx.setLineDash([7, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, r * 2.15, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // 2. 圣域剑气护盾（原 Garlic 光环）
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

        ctx.rotate(t * 1.8);
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.6)';
        ctx.lineWidth = 2;
        ctx.setLineDash([12, 8]);
        ctx.beginPath();
        ctx.arc(0, 0, range, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
    }

    // 3. 英雄精灵渲染
    const heroImg = loadedImages.get('hero');
    ctx.translate(player.x, player.y + bob);
    ctx.scale(facing, 1);
    ctx.rotate(tilt);

    // 背后霓虹氛围光晕
    const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, r * 2.6);
    glow.addColorStop(0, 'rgba(34, 211, 238, 0.32)');
    glow.addColorStop(0.55, 'rgba(244, 63, 94, 0.14)');
    glow.addColorStop(1, 'rgba(34, 211, 238, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, r * 2.6, 0, Math.PI * 2);
    ctx.fill();

    if (heroImg) {
        const drawSize = r * 4.8; // ~76px 高清大立绘比例，视觉存在感极强
        drawSpriteAspect(ctx, heroImg, drawSize, 0.56);
    } else {
        // 贴图加载前的轻量矢量兜底
        ctx.fillStyle = '#334155';
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#22d3ee';
        ctx.fillRect(-r * 0.5, -4, r, 5);
    }

    ctx.restore();
}

/**
 * 各类赛博妖灵敌人与 Boss 的高清透明 PNG 精灵渲染
 */
export function renderStyledEnemy(ctx, enemy, nowMs = performance.now()) {
    ensurePreload();
    const t = nowMs / 1000;
    const r = enemy.size || 14;
    const id = enemy.id || enemy.type?.id || 'bat';
    const isHit = enemy.flashTimer > 0;
    const isSlowed = enemy.slowTimer > 0;
    const spriteKey = enemy.boss ? 'boss' : loadedImages.has(id) ? id : 'zombie';
    const img = loadedImages.get(spriteKey);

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
        ctx.rotate(t * 0.9);
        ctx.strokeStyle = accent;
        ctx.lineWidth = 3;
        ctx.setLineDash([14, 10]);
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.35, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();

        ctx.save();
        ctx.rotate(-t * 1.2);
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

    // 底部接地柔和暗影
    ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
    ctx.beginPath();
    ctx.ellipse(0, r * 0.95, r * 0.95, r * 0.34, 0, 0, Math.PI * 2);
    ctx.fill();

    // 精灵动态呼吸/弹跳动画
    const seed = (enemy.x * 0.03 + enemy.y * 0.03) % 6.28;
    const isFlyer = id === 'bat' || id === 'ghost' || id === 'mage' || enemy.boss;
    const bob = isFlyer ? Math.sin(t * 6 + seed) * 3.5 : Math.abs(Math.sin(t * 9 + seed)) * -2.8;
    const squash =
        id === 'zombie' || id === 'slime' || id === 'slimeling'
            ? 1 + Math.sin(t * 8 + seed) * 0.07
            : 1;

    ctx.save();
    ctx.translate(0, bob);
    if (enemy.isClone) ctx.globalAlpha *= 0.62;
    const eFacing = enemy.facingX < 0 ? -1 : 1;
    ctx.scale(eFacing * squash, 2 - squash);

    if (img) {
        const scaleMult = enemy.boss ? 3.5 : id === 'bat' ? 4.4 : id === 'wolf' ? 4.3 : id === 'golem' ? 3.3 : 3.8;
        const drawSize = r * scaleMult;
        drawSpriteAspect(ctx, img, drawSize, 0.56);

        // 受击纯白剪影闪光叠加
        if (isHit) {
            const white = getWhiteSilhouette(spriteKey, img);
            if (white) {
                ctx.globalAlpha = 0.85;
                drawSpriteAspect(ctx, white, drawSize, 0.56);
            }
        }
    } else {
        // 加载前矢量兜底
        ctx.fillStyle = isHit ? '#ffffff' : enemy.color || '#a855f7';
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();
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

    // 护盾六边形能量力场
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

    // 血条（仅受伤或 Boss 显示）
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

/**
 * 炫酷能量飞剑环绕物（替代原 OrbitShard 黄点）
 */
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

/**
 * 升级后的赛博弹道渲染
 */
export function renderStyledProjectile(ctx, proj, nowMs = performance.now()) {
    ctx.save();
    ctx.translate(proj.x, proj.y);
    ctx.rotate(proj.angle);

    switch (proj.id) {
        case 'knife':
        case 'retro_blaster': {
            const grad = ctx.createLinearGradient(-18, 0, 18, 0);
            grad.addColorStop(0, 'rgba(6, 182, 212, 0)');
            grad.addColorStop(0.5, '#22d3ee');
            grad.addColorStop(1, '#ffffff');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.moveTo(18, 0);
            ctx.lineTo(-16, -4.5);
            ctx.lineTo(-11, 0);
            ctx.lineTo(-16, 4.5);
            ctx.closePath();
            ctx.fill();
            break;
        }
        case 'magic_wand': {
            const glow = ctx.createRadialGradient(0, 0, 1, 0, 0, 15);
            glow.addColorStop(0, '#ffffff');
            glow.addColorStop(0.45, '#c084fc');
            glow.addColorStop(1, 'rgba(192, 132, 252, 0)');
            ctx.fillStyle = glow;
            ctx.beginPath();
            ctx.arc(0, 0, 15, 0, Math.PI * 2);
            ctx.fill();
            break;
        }
        case 'boomerang': {
            ctx.rotate(nowMs / 50);
            ctx.strokeStyle = '#fbbf24';
            ctx.lineWidth = 3.5;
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

/**
 * 菱形发光星晶经验宝石
 */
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

/**
 * 高清无缝赛博竹庭石板地砖 + 霓虹石灯笼/翠竹氛围道具（按视口裁剪绘制）
 */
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
        // 压暗一层微调色调，确保高亮精灵角色和弹幕始终清晰醒目
        ctx.fillStyle =
            stageId === 'crypt'
                ? 'rgba(22, 6, 38, 0.56)'
                : stageId === 'tundra'
                  ? 'rgba(14, 48, 80, 0.46)'
                  : 'rgba(8, 12, 28, 0.36)';
        ctx.fillRect(cx - 2, cy - 2, vw + 4, vh + 4);
    }

    // 稀疏点缀赛博石灯笼 & 发光翠竹丛（每 320px 区块确定性放置 1 个装饰物）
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
                    const px = gx + 80 + (h * 7) % 160;
                    const py = gy + 80 + (h * 11) % 160;
                    // 灯笼柔光地晕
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
                    const px = gx + 60 + (h * 9) % 180;
                    const py = gy + 60 + (h * 13) % 180;
                    ctx.globalAlpha = 0.78;
                    ctx.drawImage(bambooImg, px - 38, py - 42, 76, 76);
                    ctx.globalAlpha = 1;
                }
            }
        }
    }

    ctx.restore();
}
