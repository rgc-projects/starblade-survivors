/**
 * @module vfx
 * @description 世界空间高爽感战斗特效引擎（月牙刀光、冲刺残影、闪电链、吸魂光束、冲击波、十字星芒）。
 * 所有特效均带严格上限与轻量化数组管理，保证千怪同屏下 60fps 零卡顿。
 */

export class WorldVfxLayer {
    constructor() {
        this.slashes = [];
        this.bolts = [];
        this.waves = [];
        this.beams = [];
        this.crosses = [];
        this.trails = [];
    }

    clear() {
        this.slashes.length = 0;
        this.bolts.length = 0;
        this.waves.length = 0;
        this.beams.length = 0;
        this.crosses.length = 0;
        this.trails.length = 0;
    }

    /**
     * 月牙剑气刀光（用于赤霄星鞭挥砍、进化剑幕、星刃冲刺斩）
     */
    emitSlashArc({
        x,
        y,
        angle = 0,
        radius = 92,
        spread = Math.PI * 0.72,
        color = '#22d3ee',
        coreColor = '#ffffff',
        accentColor = '#f43f5e',
        thickness = 16,
        duration = 0.22,
        fullCircle = false
    }) {
        if (this.slashes.length > 32) this.slashes.shift();
        this.slashes.push({
            x,
            y,
            angle,
            radius,
            spread,
            color,
            coreColor,
            accentColor,
            thickness,
            life: duration,
            maxLife: duration,
            fullCircle
        });
    }

    /**
     * 锯齿闪电链（用于九霄天雷）
     */
    emitLightning(x1, y1, x2, y2, color = '#a855f7', duration = 0.2) {
        if (this.bolts.length > 28) this.bolts.shift();
        // 预先生成 4 段锯齿折点，避免每帧乱抖
        const pts = [{ x: x1, y: y1 }];
        const segs = 4;
        for (let i = 1; i < segs; i++) {
            const t = i / segs;
            pts.push({
                x: x1 + (x2 - x1) * t + (Math.random() - 0.5) * 26,
                y: y1 + (y2 - y1) * t + (Math.random() - 0.5) * 26
            });
        }
        pts.push({ x: x2, y: y2 });
        this.bolts.push({ pts, color, life: duration, maxLife: duration });
    }

    /**
     * 环形冲击波（用于极寒新星、爆雷爆炸、冲刺落地）
     */
    emitShockwave(x, y, maxRadius, color = '#38bdf8', duration = 0.34) {
        if (this.waves.length > 24) this.waves.shift();
        this.waves.push({ x, y, maxRadius, color, life: duration, maxLife: duration });
    }

    /**
     * 能量连线光束（用于赤霄吸魂链）
     */
    emitBeam(x1, y1, x2, y2, color = '#f43f5e', duration = 0.14) {
        if (this.beams.length > 16) this.beams.shift();
        this.beams.push({ x1, y1, x2, y2, color, life: duration, maxLife: duration });
    }

    /**
     * 暴击/斩杀漫画十字星芒
     */
    emitCrossFlash(x, y, size = 28, color = '#fef08a', duration = 0.18) {
        if (this.crosses.length > 24) this.crosses.shift();
        this.crosses.push({
            x,
            y,
            size,
            color,
            rot: (Math.random() - 0.5) * 0.5,
            life: duration,
            maxLife: duration
        });
    }

    /**
     * 主角/妖狼疾影残影（带精灵或轮廓引用）
     */
    emitAfterimage({ x, y, facingX = 1, size = 72, color = '#22d3ee', img = null, duration = 0.22 }) {
        if (this.trails.length > 24) this.trails.shift();
        this.trails.push({ x, y, facingX, size, color, img, life: duration, maxLife: duration });
    }

    update(dt) {
        const tickList = (arr) => {
            for (let i = arr.length - 1; i >= 0; i--) {
                arr[i].life -= dt;
                if (arr[i].life <= 0) arr.splice(i, 1);
            }
        };
        tickList(this.slashes);
        tickList(this.bolts);
        tickList(this.waves);
        tickList(this.beams);
        tickList(this.crosses);
        tickList(this.trails);
    }

    /** 在角色之前渲染残影，保证主体始终最清晰 */
    renderTrails(ctx) {
        for (const tr of this.trails) {
            const p = Math.max(0, tr.life / tr.maxLife);
            ctx.save();
            ctx.translate(tr.x, tr.y);
            ctx.scale(tr.facingX < 0 ? -1 : 1, 1);
            ctx.globalAlpha = p * 0.42;

            // 青蓝残影光晕底
            const g = ctx.createRadialGradient(0, 0, 2, 0, 0, tr.size * 0.55);
            g.addColorStop(0, tr.color);
            g.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(0, 0, tr.size * 0.55, 0, Math.PI * 2);
            ctx.fill();

            if (tr.img) {
                const nw = tr.img.naturalWidth || 1;
                const nh = tr.img.naturalHeight || 1;
                const sc = tr.size / Math.max(nw, nh);
                const dw = nw * sc;
                const dh = nh * sc;
                ctx.drawImage(tr.img, -dw / 2, -dh * 0.56, dw, dh);
            } else {
                // Q萌模式下的猫耳残影剪影
                ctx.fillStyle = tr.color;
                ctx.beginPath();
                ctx.arc(0, -6, 13, 0, Math.PI * 2);
                ctx.fill();
                ctx.beginPath();
                ctx.moveTo(-10, -14);
                ctx.lineTo(-14, -25);
                ctx.lineTo(-3, -17);
                ctx.moveTo(10, -14);
                ctx.lineTo(14, -25);
                ctx.lineTo(3, -17);
                ctx.fill();
            }
            ctx.restore();
        }
    }

    /** 在角色和敌人之上渲染凌厉刀光、闪电与光束 */
    renderOverlay(ctx) {
        // 1. 冲击波
        for (const w of this.waves) {
            const progress = 1 - w.life / w.maxLife;
            const eased = 1 - Math.pow(1 - progress, 3);
            const r = Math.max(6, w.maxRadius * eased);
            ctx.save();
            ctx.globalAlpha = (1 - progress) * 0.3;
            ctx.fillStyle = w.color;
            ctx.beginPath();
            ctx.arc(w.x, w.y, r, 0, Math.PI * 2);
            ctx.fill();

            ctx.globalAlpha = (1 - progress) * 0.9;
            ctx.strokeStyle = w.color;
            ctx.lineWidth = 3.5 * (1 - progress * 0.5);
            ctx.beginPath();
            ctx.arc(w.x, w.y, r, 0, Math.PI * 2);
            ctx.stroke();

            ctx.globalAlpha = (1 - progress) * 0.65;
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(w.x, w.y, r * 0.86, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
        }

        // 2. 月牙刀光（外刃霓虹光带 + 内刃亮白月牙）
        for (const s of this.slashes) {
            const progress = 1 - s.life / s.maxLife;
            // 快速绽放后凌厉收尾
            const alpha = progress < 0.25 ? 1 : Math.max(0, 1 - (progress - 0.25) / 0.75);
            const sweepScale = 0.75 + Math.min(1, progress * 3.2) * 0.3;

            ctx.save();
            ctx.translate(s.x, s.y);
            ctx.rotate(s.angle + progress * (s.fullCircle ? 1.8 : 0.35));
            ctx.globalAlpha = alpha;

            const rOuter = s.radius * sweepScale;
            const rInner = Math.max(10, rOuter - s.thickness * (1 - progress * 0.45));

            if (s.fullCircle) {
                // 进化 360° 猩红星刃剑幕
                ctx.strokeStyle = s.accentColor;
                ctx.lineWidth = s.thickness * (1 - progress * 0.5);
                ctx.beginPath();
                ctx.arc(0, 0, rOuter * 0.9, 0, Math.PI * 2);
                ctx.stroke();

                ctx.strokeStyle = s.coreColor;
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.arc(0, 0, rOuter * 0.94, 0, Math.PI * 1.65);
                ctx.stroke();
            } else {
                const startA = -s.spread / 2;
                const endA = s.spread / 2;

                // 绯红外光晕弧
                ctx.fillStyle = s.accentColor;
                ctx.globalAlpha = alpha * 0.48;
                ctx.beginPath();
                ctx.arc(0, 0, rOuter + 6, startA, endA);
                ctx.arc(0, 0, Math.max(6, rInner - 4), endA, startA, true);
                ctx.closePath();
                ctx.fill();

                // 主青蓝锋刃月牙
                ctx.fillStyle = s.color;
                ctx.globalAlpha = alpha * 0.92;
                ctx.beginPath();
                ctx.arc(0, 0, rOuter, startA, endA);
                ctx.arc(0, 0, rInner, endA, startA, true);
                ctx.closePath();
                ctx.fill();

                // 最外缘纯白锋利刃光
                ctx.strokeStyle = s.coreColor;
                ctx.lineWidth = 2.6;
                ctx.globalAlpha = alpha;
                ctx.beginPath();
                ctx.arc(0, 0, rOuter - 1, startA + 0.08, endA - 0.08);
                ctx.stroke();
            }
            ctx.restore();
        }

        // 3. 闪电链
        for (const b of this.bolts) {
            const a = Math.max(0, b.life / b.maxLife);
            ctx.save();
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';

            ctx.globalAlpha = a * 0.55;
            ctx.strokeStyle = b.color;
            ctx.lineWidth = 7;
            ctx.beginPath();
            b.pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
            ctx.stroke();

            ctx.globalAlpha = a;
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2.4;
            ctx.stroke();
            ctx.restore();
        }

        // 4. 吸魂能量束
        for (const beam of this.beams) {
            const a = Math.max(0, beam.life / beam.maxLife);
            ctx.save();
            ctx.globalAlpha = a * 0.5;
            ctx.strokeStyle = beam.color;
            ctx.lineWidth = 7;
            ctx.beginPath();
            ctx.moveTo(beam.x1, beam.y1);
            ctx.lineTo(beam.x2, beam.y2);
            ctx.stroke();

            ctx.globalAlpha = a;
            ctx.strokeStyle = '#fecdd3';
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.restore();
        }

        // 5. 暴击漫画十字星芒
        for (const c of this.crosses) {
            const progress = 1 - c.life / c.maxLife;
            const a = 1 - progress;
            const len = c.size * (0.6 + progress * 0.7);
            const thick = Math.max(1.5, 4.5 * (1 - progress));
            ctx.save();
            ctx.translate(c.x, c.y);
            ctx.rotate(c.rot);
            ctx.globalAlpha = a;
            ctx.fillStyle = c.color;
            ctx.beginPath();
            ctx.moveTo(-len, 0);
            ctx.lineTo(-thick, -thick);
            ctx.lineTo(0, -len);
            ctx.lineTo(thick, -thick);
            ctx.lineTo(len, 0);
            ctx.lineTo(thick, thick);
            ctx.lineTo(0, len);
            ctx.lineTo(-thick, thick);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        }
    }
}
