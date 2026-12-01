import test from 'node:test';
import assert from 'node:assert/strict';
import { AdManager } from '../src/ad-manager.js';
import { getStage } from '../src/stages.js';
import { t, setLocale } from '../src/i18n.js';
import { WorldVfxLayer } from '../src/vfx.js';
import { getArtStyle, setArtStyle } from '../src/sprites.js';

test('customization: AdManager defaults to web-mock and resolves rewarded video', async () => {
    const ad = new AdManager();
    assert.equal(ad.getPlatformName(), 'web-mock');

    let beforeCalled = false;
    let afterRewarded = false;
    ad.setHooks({
        onBeforeShow: () => {
            beforeCalled = true;
        },
        onAfterClose: (_scene, rewarded) => {
            afterRewarded = rewarded;
        }
    });

    const ok = await ad.showRewardedVideo('revive');
    assert.equal(ok, true);
    assert.equal(beforeCalled, true);
    assert.equal(afterRewarded, true);
});

test('customization: cyber-oriental Chinese theme and stage names are active', () => {
    setLocale('zh');
    assert.equal(t('title'), '星刃猫侠');
    assert.equal(getStage('forest').name, '霓虹竹林');
    assert.equal(getStage('crypt').name, '幽冥机库');
    assert.equal(getStage('tundra').name, '极光雪原');
});

test('customization: WorldVfxLayer emits and decays slash arcs, lightning, and trails', () => {
    const vfx = new WorldVfxLayer();
    vfx.emitSlashArc({ x: 100, y: 100, radius: 90, duration: 0.2 });
    vfx.emitLightning(0, 0, 100, 100, '#a855f7', 0.2);
    vfx.emitAfterimage({ x: 50, y: 50, duration: 0.2 });

    assert.equal(vfx.slashes.length, 1);
    assert.equal(vfx.bolts.length, 1);
    assert.equal(vfx.trails.length, 1);

    vfx.update(0.25);
    assert.equal(vfx.slashes.length, 0);
    assert.equal(vfx.bolts.length, 0);
    assert.equal(vfx.trails.length, 0);
});

test('customization: art style defaults to cute and toggles cleanly', () => {
    assert.equal(getArtStyle(), 'cute');
    setArtStyle('hd');
    assert.equal(getArtStyle(), 'hd');
    setArtStyle('cute');
    assert.equal(getArtStyle(), 'cute');
});
