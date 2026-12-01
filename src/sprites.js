/**
 * @module sprites
 * @description 《星刃猫侠》双画风高阶动态渲染引擎。
 * 默认启用「Q 萌灵动代码版（cute）」：全部主角、11 种机制怪与 5 大 Boss 均由代码实时驱动部位动画
 * （蝙蝠高频扇翼、猫侠波浪围巾与挥刀、天线故障史莱姆果冻跳、武士骷髅机兵、冲刺妖狼、旋转核心巨傀等），
 * 叠加 Squash & Stretch、受击挤压 Hit-Squash 与高速残影，搭配高清赛博夜竹庭院地砖与灯笼氛围道具！
 * 同时保留右上角一键切换「立绘（hd）」模式的能力。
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
let artStyle = 'cute'; // 默认采用灵动 Q 萌代码形象（'cute' | 'hd'）

export function setArtStyle(style) {
    artStyle = style === 'hd' ? 'hd' : 'cute';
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
 * 绘制主角「星刃猫侠」（默认 Q 萌灵动部位动画：波浪红围巾 + 抖动双猫耳 + 挥砍星刃 + 弹跳步态）
 */
export function renderCatHero(ctx, player, nowMs = performance.now()) {
    ensurePreload();
    const t = nowMs / 1000;
    const facing = player.facingX < 0 ? -1 : 1;
    const moving = !!player.isMoving;
    const dashing = (player.dashAnimTimer || 0) > 0;
    const attacking = (player.attackAnimTimer || 0) > 0;
    const r = player.size || 16;

    const stride = t * 14.5;
    const hop = moving ? Math.abs(Math.sin(stride)) : 0;
    const bob = dashing ? -4 : moving ? -hop * 6.5 : Math.sin(t * 4) * 1.6;
    const walkTilt = moving ? Math.sin(stride) * 0.13 + 0.05 : Math.sin(t * 2.5) * 0.025;

    let sx = 1;
    let sy = 1;
    if (dashing) {
        sx = 1.24;
        sy = 0.82;
    } else if (attacking) {
        const ap = (player.attackAnimTimer || 0) / 0.22;
        sx = 1 + ap * 0.18;
        sy = 1 - ap * 0.1;
    } else if (moving) {
        const stretch = (hop - 0.5) * 0.18;
        sx = 1 - stretch;
        sy = 1 + stretch;
    }

    const lungeOffset = attacking ? ((player.attackAnimTimer || 0) / 0.22) * 8 : 0;
    const strobe = player.invincible
        ? Math.floor(nowMs / 55) % 2 === 0
            ? 0.45
            : 1
        : 1;

    ctx.save();
    ctx.globalAlpha = strobe;

    // 1. 脚下双环赛博星阵
    ctx.save();
    ctx.translate(player.x, player.y + r * 0.92);
    ctx.scale(1, 0.44);
    ctx.rotate(t * (dashing ? 5.5 : 1.6));
    ctx.strokeStyle = dashing ? 'rgba(253, 224, 71, 0.85)' : 'rgba(34, 211, 238, 0.52)';
    ctx.lineWidth = dashing ? 2.8 : 2;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.6, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(244, 63, 94, 0.42)';
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, r * 2.0, 0, Math.PI * 2);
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

    // 3. 英雄本体
    const heroImg = artStyle === 'hd' ? loadedImages.get('hero') : null;
    ctx.translate(player.x + facing * lungeOffset, player.y + bob);
    ctx.scale(facing * sx, sy);
    ctx.rotate(walkTilt + (attacking ? 0.14 : 0));

    // 背后氛围霓虹光晕
    const glow = ctx.createRadialGradient(0, 0, 3, 0, 0, r * 2.4);
    glow.addColorStop(0, dashing ? 'rgba(253, 224, 71, 0.45)' : 'rgba(34, 211, 238, 0.36)');
    glow.addColorStop(0.58, 'rgba(244, 63, 94, 0.15)');
    glow.addColorStop(1, 'rgba(34, 211, 238, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, r * 2.4, 0, Math.PI * 2);
    ctx.fill();

    if (heroImg) {
        drawSpriteAspect(ctx, heroImg, r * 4.8, 0.56);
    } else {
        drawCuteCatHero(ctx, r * 1.18, t, moving, attacking, dashing);
    }

    ctx.restore();
}

function drawCuteCatHero(ctx, r, t, moving, attacking, dashing) {
    // 飘扬赤红赛博围巾/披风（双段波浪甩动）
    const wave = Math.sin(t * (moving ? 17 : 6.5)) * (moving ? 5.5 : 2.5);
    const tailLen = dashing ? 2.4 : moving ? 2.05 : 1.65;
    ctx.fillStyle = '#e11d48';
    ctx.beginPath();
    ctx.moveTo(-4, 2);
    ctx.quadraticCurveTo(-r * 1.35, -3 + wave, -r * tailLen, 6 + wave * 1.3);
    ctx.quadraticCurveTo(-r * 1.15, 13 + wave * 0.6, -2, 10);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#fda4af';
    ctx.lineWidth = 1.1;
    ctx.stroke();

    // 摆动猫尾
    const tailSwing = Math.sin(t * 10) * 5;
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-r * 0.4, r * 0.65);
    ctx.quadraticCurveTo(-r * 1.05, r * 0.8 + tailSwing, -r * 1.25, r * 0.15 + tailSwing);
    ctx.stroke();

    // 迈步双小腿（奔跑时前后交替摆动！）
    const legSwing = moving ? Math.sin(t * 16) * 5.5 : 0;
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(-r * 0.42 + legSwing * 0.5, r * 0.72, r * 0.34, r * 0.42, 3);
    ctx.roundRect(r * 0.08 - legSwing * 0.5, r * 0.72, r * 0.34, r * 0.42, 3);
    ctx.fill();

    // 身躯战甲（深靛紫 + 青光边）
    ctx.fillStyle = '#1e1b4b';
    ctx.beginPath();
    ctx.roundRect(-r * 0.64, 1, r * 1.28, r * 0.88, 6);
    ctx.fill();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // 胸口发光菱形核心
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.lineTo(4.2, 8.2);
    ctx.lineTo(0, 12.5);
    ctx.lineTo(-4.2, 8.2);
    ctx.closePath();
    ctx.fill();

    // 猫侠圆润可爱头部（暗银黑猫）
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.arc(0, -r * 0.34, r * 0.75, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // 额头青蓝赛博纹
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.98);
    ctx.lineTo(0, -r * 0.66);
    ctx.stroke();

    // 双尖猫耳（随奔跑灵动微抖）
    const earTwitch = moving ? Math.sin(t * 16) * 1.8 : Math.sin(t * 3) * 0.6;
    for (const sign of [-1, 1]) {
        ctx.fillStyle = '#475569';
        ctx.beginPath();
        ctx.moveTo(sign * r * 0.2, -r * 0.9);
        ctx.lineTo(sign * r * 0.78, -r * 1.54 + earTwitch);
        ctx.lineTo(sign * r * 0.8, -r * 0.62);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = '#fb7185';
        ctx.beginPath();
        ctx.moveTo(sign * r * 0.34, -r * 0.88);
        ctx.lineTo(sign * r * 0.68, -r * 1.28 + earTwitch);
        ctx.lineTo(sign * r * 0.68, -r * 0.72);
        ctx.closePath();
        ctx.fill();
    }

    // 赛博青蓝发光护目镜
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(-r * 0.58, -r * 0.6, r * 1.28, r * 0.45, 4);
    ctx.fill();

    const visorGrad = ctx.createLinearGradient(-r * 0.5, 0, r * 0.6, 0);
    visorGrad.addColorStop(0, '#06b6d4');
    visorGrad.addColorStop(0.5, '#67e8f9');
    visorGrad.addColorStop(1, '#38bdf8');
    ctx.fillStyle = visorGrad;
    ctx.beginPath();
    ctx.roundRect(-r * 0.48, -r * 0.52, r * 1.08, r * 0.29, 3);
    ctx.fill();

    // 护目镜高光反光条
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.beginPath();
    ctx.moveTo(1, -r * 0.5);
    ctx.lineTo(5.5, -r * 0.5);
    ctx.lineTo(2.5, -r * 0.24);
    ctx.lineTo(-2, -r * 0.24);
    ctx.closePath();
    ctx.fill();

    // 围巾领结
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.roundRect(-r * 0.64, r * 0.08, r * 1.28, r * 0.28, 4);
    ctx.fill();

    // 手持发光星刃（挥砍时大角度劈斩！）
    ctx.save();
    ctx.translate(r * 0.56, 5);
    const bladeRot = attacking ? 1.25 : dashing ? 0.6 : -0.3 + Math.sin(t * 6) * 0.08;
    ctx.rotate(bladeRot);
    ctx.strokeStyle = dashing ? '#fde047' : '#22d3ee';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(r * 1.15, -r * 0.65);
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();
}

/**
 * 各类赛博妖灵敌人与 Boss（默认全物种精绘 Q 萌灵动代码版 + 受击压扁 + 双画风支持）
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
    const baseColor = isHit ? '#ffffff' : isSlowed ? '#7dd3fc' : enemy.color;

    ctx.save();
    ctx.translate(enemy.x, enemy.y);

    // 接地暗影
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.beginPath();
    ctx.ellipse(0, r * 0.92, r * 0.92, r * 0.34, 0, 0, Math.PI * 2);
    ctx.fill();

    const seed = (enemy._animSeed ??= Math.random() * Math.PI * 2);
    let sx = 1;
    let sy = 1;
    if (hitSquash > 0) {
        sx *= 1 + hitSquash * 0.28;
        sy *= 1 - hitSquash * 0.22;
    }

    if (img) {
        // 高清立绘模式（保留全部差异化动效）
        const isFlyer = id === 'bat' || id === 'ghost' || id === 'mage' || enemy.boss;
        const bob = isFlyer ? Math.sin(t * 7 + seed) * 5 : -Math.abs(Math.sin(t * 8 + seed)) * 6;
        ctx.save();
        ctx.translate(0, bob);
        if (enemy.isClone) ctx.globalAlpha *= 0.62;
        ctx.scale((enemy.facingX < 0 ? -1 : 1) * sx, sy);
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
        ctx.restore();
    } else {
        // 默认：全 11 种专属 Q 萌灵动代码形象！
        const cuteR = enemy.boss ? r : r * 1.15;
        ctx.save();
        ctx.scale(sx, sy);
        if (enemy.boss) {
            drawBossCuteSprite(ctx, enemy, cuteR, t, baseColor, isHit);
        } else {
            switch (id) {
                case 'bat':
                    drawCyberMoth(ctx, cuteR, t + seed, baseColor);
                    break;
                case 'zombie':
                case 'slime':
                case 'slimeling':
                    drawGlitchSlime(ctx, cuteR, t + seed, baseColor, id === 'zombie');
                    break;
                case 'skeleton':
                    drawMechaSamurai(ctx, cuteR, t + seed, baseColor);
                    break;
                case 'wolf':
                    drawShadowWolf(ctx, cuteR, t + seed, baseColor, enemy.dashActive > 0);
                    break;
                case 'golem':
                    drawCrystalGolem(ctx, cuteR, t + seed, baseColor);
                    break;
                case 'ghost':
                    drawLanternGhost(ctx, cuteR, t + seed, baseColor);
                    break;
                case 'mage':
                    drawCyberCultist(ctx, cuteR, t + seed, baseColor);
                    break;
                case 'bomber':
                    drawPulseBomber(
                        ctx,
                        cuteR,
                        t + seed,
                        baseColor,
                        enemy.fuseArmed,
                        enemy.fuseTimer,
                        enemy.type?.fuseTime || 1.4
                    );
                    break;
                case 'illusionist':
                    drawNeonFox(ctx, cuteR, t + seed, baseColor, enemy.isClone);
                    break;
                default:
                    drawGlitchSlime(ctx, cuteR, t + seed, baseColor, false);
                    break;
            }
        }
        ctx.restore();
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

    // 冰冻/减速霜蓝光环
    if (isSlowed) {
        ctx.strokeStyle = 'rgba(103, 232, 249, 0.85)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.25, 0, Math.PI * 2);
        ctx.stroke();
    }

    // 血条（仅受伤或 Boss 显示）
    const pct = Math.max(0, enemy.hp / enemy.maxHp);
    if (enemy.boss || pct < 1) {
        const w = enemy.boss ? 96 : Math.max(28, r * 2.1);
        const h = enemy.boss ? 6 : 3.8;
        const yOff = -r * (enemy.boss ? 1.55 : 1.45) - 6;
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

function drawCyberMoth(ctx, r, t, color) {
    const flap = Math.sin(t * 20) * r * 0.52;
    const hover = Math.sin(t * 7) * 3.5;
    ctx.translate(0, hover);

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-r * 1.65, -r * 0.68 + flap);
    ctx.lineTo(-r * 1.15, r * 0.48);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(r * 1.65, -r * 0.68 + flap);
    ctx.lineTo(r * 1.15, r * 0.48);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#f0abfc';
    ctx.lineWidth = 1.3;
    ctx.stroke();

    ctx.fillStyle = '#1e1b4b';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.64, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ff2a85';
    ctx.beginPath();
    ctx.arc(-r * 0.24, -1, 2.5, 0, Math.PI * 2);
    ctx.arc(r * 0.24, -1, 2.5, 0, Math.PI * 2);
    ctx.fill();
}

function drawGlitchSlime(ctx, r, t, color, hasAntenna) {
    const hop = Math.abs(Math.sin(t * 7.5));
    const stretch = (hop - 0.5) * 0.26;
    ctx.translate(0, -hop * 6.5);
    ctx.scale(1 - stretch, 1 + stretch);

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(0, 0, r, Math.PI, 0, false);
    ctx.lineTo(r, r * 0.56);
    ctx.quadraticCurveTo(0, r * 0.88, -r, r * 0.56);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.38)';
    ctx.beginPath();
    ctx.ellipse(-r * 0.35, -r * 0.35, r * 0.28, r * 0.15, -0.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = hasAntenna ? '#fef08a' : '#0f172a';
    ctx.beginPath();
    ctx.arc(-r * 0.32, r * 0.05, Math.max(2.2, r * 0.17), 0, Math.PI * 2);
    ctx.arc(r * 0.32, r * 0.05, Math.max(2.2, r * 0.17), 0, Math.PI * 2);
    ctx.fill();

    if (hasAntenna) {
        const sway = Math.sin(t * 12) * 3;
        ctx.strokeStyle = '#bef264';
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.moveTo(0, -r);
        ctx.quadraticCurveTo(sway, -r * 1.25, sway * 1.2, -r * 1.48);
        ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(sway * 1.2, -r * 1.52, 2.8, 0, Math.PI * 2);
        ctx.fill();
    }
}

function drawMechaSamurai(ctx, r, t, color) {
    const step = Math.sin(t * 11);
    ctx.translate(0, -Math.abs(step) * 3.5);
    ctx.rotate(step * 0.1);

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.88, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.arc(0, -r * 0.24, r * 0.94, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-r * 0.65, -r * 0.7);
    ctx.lineTo(0, -r * 1.36);
    ctx.lineTo(r * 0.65, -r * 0.7);
    ctx.stroke();

    ctx.fillStyle = '#06b6d4';
    ctx.fillRect(-r * 0.45, -2, r * 0.32, 3.8);
    ctx.fillRect(r * 0.13, -2, r * 0.32, 3.8);

    ctx.strokeStyle = '#67e8f9';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(r * 0.85, r * 0.45);
    ctx.lineTo(r * 1.35, -r * 0.65 + step * 3);
    ctx.stroke();
}

function drawShadowWolf(ctx, r, t, color, dashing) {
    const run = Math.sin(t * 16);
    ctx.translate(0, -Math.abs(run) * 4);
    ctx.scale(dashing ? 1.25 : 1, dashing ? 0.82 : 1);

    if (dashing) {
        ctx.fillStyle = 'rgba(244, 63, 94, 0.35)';
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.45, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -r * 1.1);
    ctx.lineTo(r * 1.08, 0);
    ctx.lineTo(0, r * 0.95);
    ctx.lineTo(-r * 1.08, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = dashing ? '#fb7185' : '#fed7aa';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.fillStyle = '#431407';
    for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(s * r * 0.75, -r * 0.3);
        ctx.lineTo(s * r * 0.92, -r * 1.38);
        ctx.lineTo(s * r * 0.25, -r * 0.8);
        ctx.closePath();
        ctx.fill();
    }

    ctx.fillStyle = dashing ? '#fef08a' : '#ef4444';
    ctx.beginPath();
    ctx.arc(-r * 0.34, -1, 2.7, 0, Math.PI * 2);
    ctx.arc(r * 0.34, -1, 2.7, 0, Math.PI * 2);
    ctx.fill();
}

function drawCrystalGolem(ctx, r, t, color) {
    const stomp = Math.sin(t * 6);
    ctx.translate(0, -Math.abs(stomp) * 3);
    ctx.rotate(stomp * 0.06);

    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4 + Math.PI / 8;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2.4;
    ctx.stroke();

    ctx.save();
    ctx.rotate(t * 2.2);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(-r * 0.34, -r * 0.34, r * 0.68, r * 0.68);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(-r * 0.16, -r * 0.16, r * 0.32, r * 0.32);
    ctx.restore();
}

function drawLanternGhost(ctx, r, t, color) {
    ctx.translate(0, Math.sin(t * 5.5) * 4.5);
    ctx.globalAlpha *= 0.88;

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(0, -r * 0.2, r * 0.86, Math.PI, 0, false);
    ctx.lineTo(r * 0.86, r * 0.72);
    ctx.lineTo(r * 0.35, r * 0.45);
    ctx.lineTo(0, r * 0.85);
    ctx.lineTo(-r * 0.35, r * 0.45);
    ctx.lineTo(-r * 0.86, r * 0.72);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#0c4a6e';
    ctx.beginPath();
    ctx.arc(-r * 0.28, -r * 0.2, 2.8, 0, Math.PI * 2);
    ctx.arc(r * 0.28, -r * 0.2, 2.8, 0, Math.PI * 2);
    ctx.fill();
}

function drawCyberCultist(ctx, r, t, color) {
    ctx.translate(0, Math.sin(t * 5) * 3.5);

    ctx.strokeStyle = 'rgba(217, 70, 239, 0.6)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.28, t * 2.5, t * 2.5 + Math.PI * 1.45);
    ctx.stroke();

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -r * 1.3);
    ctx.lineTo(r * 0.96, r * 0.8);
    ctx.lineTo(-r * 0.96, r * 0.8);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#f5d0fe';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.32, 0, Math.PI * 2);
    ctx.fill();
}

function drawPulseBomber(ctx, r, t, color, armed, fuseTimer, fuseTime) {
    if (armed) {
        const ratio = Math.min(1, fuseTimer / fuseTime);
        ctx.fillStyle = `rgba(239, 68, 68, ${0.14 + ratio * 0.28})`;
        ctx.beginPath();
        ctx.arc(0, 0, 120 * ratio, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(248, 113, 113, 0.9)';
        ctx.lineWidth = 1.8;
        ctx.stroke();
    }

    const pulse = 1 + Math.sin(t * (armed ? 24 : 9)) * (armed ? 0.16 : 0.06);
    ctx.scale(pulse, pulse);

    const blink = armed && Math.floor(t * 14) % 2 === 0;
    ctx.fillStyle = blink ? '#ffffff' : color;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#fed7aa';
    ctx.lineWidth = 2.2;
    for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2 + t * 3.2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r * 0.7, Math.sin(a) * r * 0.7);
        ctx.lineTo(Math.cos(a) * r * 1.32, Math.sin(a) * r * 1.32);
        ctx.stroke();
    }

    ctx.fillStyle = '#1c1917';
    ctx.font = `bold ${Math.round(r)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('!', 0, 1);
}

function drawNeonFox(ctx, r, t, color, isClone) {
    if (isClone) ctx.globalAlpha *= 0.65;
    ctx.translate(0, -Math.abs(Math.sin(t * 9)) * 4);

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.9, 0, Math.PI * 2);
    ctx.fill();

    for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(s * r * 0.75, -r * 0.2);
        ctx.lineTo(s * r * 0.98, -r * 1.34);
        ctx.lineTo(s * r * 0.16, -r * 0.76);
        ctx.closePath();
        ctx.fill();
    }

    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-r * 0.48, -2);
    ctx.lineTo(-r * 0.12, 1);
    ctx.moveTo(r * 0.48, -2);
    ctx.lineTo(r * 0.12, 1);
    ctx.stroke();
}

function drawBossCuteSprite(ctx, enemy, r, t, baseColor, isHit) {
    const isIce = !!enemy.type?.iceQueen;
    const accent = isIce ? '#67e8f9' : '#f43f5e';
    const subAccent = isIce ? '#e0f2fe' : '#c084fc';

    ctx.save();
    ctx.rotate(t * 1.0);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.setLineDash([14, 10]);
    ctx.beginPath();
    ctx.arc(0, 0, r + 10, 0, Math.PI * 2);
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
        const px = Math.cos(a) * (r + 17);
        const py = Math.sin(a) * (r + 17);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.restore();

    const grad = ctx.createRadialGradient(0, -r * 0.2, r * 0.1, 0, 0, r);
    grad.addColorStop(0, isHit ? '#ffffff' : subAccent);
    grad.addColorStop(0.5, baseColor);
    grad.addColorStop(1, '#09090b');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = isIce ? '#bae6fd' : '#fbbf24';
    ctx.beginPath();
    ctx.moveTo(-r * 0.62, -r * 0.72);
    ctx.lineTo(-r * 0.85, -r * 1.32);
    ctx.lineTo(-r * 0.25, -r * 0.95);
    ctx.lineTo(0, -r * 1.42);
    ctx.lineTo(r * 0.25, -r * 0.95);
    ctx.lineTo(r * 0.85, -r * 1.32);
    ctx.lineTo(r * 0.62, -r * 0.72);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = isIce ? '#ffffff' : '#fde047';
    ctx.beginPath();
    ctx.ellipse(-r * 0.32, -r * 0.08, r * 0.16, r * 0.1, 0.2, 0, Math.PI * 2);
    ctx.ellipse(r * 0.32, -r * 0.08, r * 0.16, r * 0.1, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(0, -r * 0.36, r * 0.13, 0, Math.PI * 2);
    ctx.fill();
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
